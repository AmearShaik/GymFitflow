import { BadRequestException } from '@nestjs/common';
import { InvoiceStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { BillingService } from './billing.service';

describe('BillingService', () => {
  let service: BillingService;
  let audit: { log: jest.Mock };
  let prisma: {
    payment: { findUnique: jest.Mock; findFirst: jest.Mock; create: jest.Mock; update: jest.Mock };
    invoice: { findFirst: jest.Mock; update: jest.Mock };
    $transaction: jest.Mock;
  };

  const ctx: TenantRequestContext = {
    tenantId: 'tenant-1',
    branchId: null,
    isPlatformContext: false,
    roles: ['GYM_OWNER'],
    permissions: ['payments.read', 'payments.create', 'payments.refund'],
    scopedBranchIds: null,
  };

  beforeEach(() => {
    audit = { log: jest.fn().mockResolvedValue(undefined) };
    prisma = {
      payment: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      invoice: {
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(async (fn) =>
        fn({
          payment: prisma.payment,
          invoice: prisma.invoice,
        }),
      ),
    };
    service = new BillingService(prisma as never, audit as never);
  });

  it('returns existing payment when idempotency key already processed', async () => {
    const existingPayment = { id: 'pay-1', amount: '119.00', status: PaymentStatus.PAID };
    prisma.payment.findUnique.mockResolvedValue(existingPayment);

    const res = await service.recordPayment(
      ctx,
      {
        invoiceId: 'inv-1',
        amount: 119,
        method: PaymentMethod.CARD,
      },
      'actor-1',
      'idem-123',
    );

    expect(res).toEqual(existingPayment);
    expect(prisma.invoice.findFirst).not.toHaveBeenCalled();
  });

  it('rejects payment exceeding remaining invoice balance', async () => {
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.invoice.findFirst.mockResolvedValue({
      id: 'inv-1',
      branchId: 'branch-1',
      memberId: 'mem-1',
      totalAmount: '100.00',
      paidAmount: '40.00',
      status: InvoiceStatus.PARTIALLY_PAID,
    });

    await expect(
      service.recordPayment(
        ctx,
        { invoiceId: 'inv-1', amount: 80, method: PaymentMethod.CASH },
        'actor-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('settles invoice as PAID when payment covers full balance', async () => {
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.invoice.findFirst.mockResolvedValue({
      id: 'inv-1',
      branchId: 'branch-1',
      memberId: 'mem-1',
      totalAmount: '119.00',
      paidAmount: '0.00',
      status: InvoiceStatus.PENDING,
    });
    prisma.payment.create.mockResolvedValue({
      id: 'pay-2',
      amount: '119.00',
      status: PaymentStatus.PAID,
    });
    prisma.invoice.update.mockResolvedValue({});

    const result = await service.recordPayment(
      ctx,
      { invoiceId: 'inv-1', amount: 119, method: PaymentMethod.UPI },
      'actor-1',
    );

    expect(result.id).toBe('pay-2');
    expect(prisma.invoice.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'inv-1' },
        data: expect.objectContaining({
          paidAmount: '119.00',
          status: InvoiceStatus.PAID,
        }),
      }),
    );
  });
});
