import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InvoiceStatus, PaymentStatus, Prisma } from '@prisma/client';
import { randomInt } from 'crypto';
import { AuditService } from '@/audit/audit.service';
import { buildPaginationMeta } from '@/common/dto/pagination.dto';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import {
  CreateInvoiceDto,
  ListInvoicesQueryDto,
  ListPaymentsQueryDto,
  RecordPaymentDto,
  RefundPaymentDto,
} from './dto/billing.dto';

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listInvoices(ctx: TenantRequestContext, query: ListInvoicesQueryDto) {
    const tenantId = ctx.tenantId!;

    if (
      query.branchId &&
      ctx.scopedBranchIds &&
      !ctx.scopedBranchIds.includes(query.branchId)
    ) {
      throw new ForbiddenException('You do not have access to the requested branch');
    }

    const where: Prisma.InvoiceWhereInput = {
      tenantId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.memberId ? { memberId: query.memberId } : {}),
      ...(query.branchId
        ? { branchId: query.branchId }
        : ctx.scopedBranchIds
          ? { branchId: { in: ctx.scopedBranchIds } }
          : {}),
    };

    if (query.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { member: { fullName: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          member: { select: { id: true, memberCode: true, fullName: true } },
          branch: { select: { id: true, code: true, name: true } },
        },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getInvoice(ctx: TenantRequestContext, invoiceId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, tenantId: ctx.tenantId! },
      include: {
        member: { select: { id: true, memberCode: true, fullName: true, email: true } },
        branch: { select: { id: true, code: true, name: true } },
        payments: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }
    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(invoice.branchId)) {
      throw new ForbiddenException('You do not have access to this branch invoice');
    }
    return invoice;
  }

  async createInvoice(ctx: TenantRequestContext, dto: CreateInvoiceDto, actorId: string) {
    const tenantId = ctx.tenantId!;

    const member = await this.prisma.member.findFirst({
      where: { id: dto.memberId, tenantId, deletedAt: null },
    });
    if (!member) {
      throw new NotFoundException('Member not found');
    }

    const branchId = dto.branchId ?? ctx.branchId ?? member.homeBranchId;
    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(branchId)) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    const [branch, settings] = await Promise.all([
      this.prisma.branch.findFirst({
        where: { id: branchId, tenantId, deletedAt: null },
      }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
    ]);
    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    const taxPct = Number(settings?.taxPercentage ?? 0);
    const subtotal = Number(dto.subtotal.toFixed(2));
    const taxAmount = Number(((subtotal * taxPct) / 100).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount).toFixed(2));

    const invoice = await this.prisma.invoice.create({
      data: {
        tenantId,
        branchId,
        memberId: member.id,
        invoiceNumber: `INV-${new Date().getUTCFullYear()}-${randomInt(100000, 999999)}`,
        description: dto.description.trim(),
        subtotal: subtotal.toFixed(2),
        taxAmount: taxAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        paidAmount: '0.00',
        status: InvoiceStatus.PENDING,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : new Date(),
      },
      include: {
        member: { select: { id: true, memberCode: true, fullName: true } },
        branch: { select: { id: true, code: true, name: true } },
      },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'billing.invoice_created',
      entityType: 'Invoice',
      entityId: invoice.id,
      metadata: { totalAmount, memberId: member.id },
    });

    return invoice;
  }

  async listPayments(ctx: TenantRequestContext, query: ListPaymentsQueryDto) {
    const tenantId = ctx.tenantId!;

    if (
      query.branchId &&
      ctx.scopedBranchIds &&
      !ctx.scopedBranchIds.includes(query.branchId)
    ) {
      throw new ForbiddenException('You do not have access to the requested branch');
    }

    const where: Prisma.PaymentWhereInput = {
      tenantId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.memberId ? { memberId: query.memberId } : {}),
      ...(query.branchId
        ? { branchId: query.branchId }
        : ctx.scopedBranchIds
          ? { branchId: { in: ctx.scopedBranchIds } }
          : {}),
    };

    if (query.search) {
      where.OR = [
        { referenceNumber: { contains: query.search, mode: 'insensitive' } },
        { invoice: { invoiceNumber: { contains: query.search, mode: 'insensitive' } } },
        { member: { fullName: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          member: { select: { id: true, memberCode: true, fullName: true } },
          invoice: { select: { id: true, invoiceNumber: true, description: true } },
          branch: { select: { id: true, code: true, name: true } },
        },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async recordPayment(
    ctx: TenantRequestContext,
    dto: RecordPaymentDto,
    actorId: string,
    headerIdempotencyKey?: string,
  ) {
    const tenantId = ctx.tenantId!;
    const idempotencyKey = headerIdempotencyKey?.trim() || dto.idempotencyKey?.trim() || null;

    if (idempotencyKey) {
      const existing = await this.prisma.payment.findUnique({
        where: { tenantId_idempotencyKey: { tenantId, idempotencyKey } },
        include: { invoice: true },
      });
      if (existing) {
        return existing;
      }
    }

    const invoice = await this.prisma.invoice.findFirst({
      where: { id: dto.invoiceId, tenantId },
    });
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(invoice.branchId)) {
      throw new ForbiddenException('You do not have access to this branch invoice');
    }

    if (
      invoice.status === InvoiceStatus.PAID ||
      invoice.status === InvoiceStatus.VOID ||
      invoice.status === InvoiceStatus.REFUNDED
    ) {
      throw new BadRequestException(
        `Cannot record payment for invoice with status ${invoice.status}`,
      );
    }

    const remaining = Number(
      (Number(invoice.totalAmount) - Number(invoice.paidAmount)).toFixed(2),
    );
    if (dto.amount > remaining + 0.001) {
      throw new BadRequestException(
        `Payment amount (${dto.amount}) exceeds remaining invoice balance (${remaining})`,
      );
    }

    const newPaidAmount = Number((Number(invoice.paidAmount) + dto.amount).toFixed(2));
    const isFullyPaid = newPaidAmount >= Number(invoice.totalAmount) - 0.001;
    const now = new Date();

    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          tenantId,
          branchId: invoice.branchId,
          invoiceId: invoice.id,
          memberId: invoice.memberId,
          recordedByUserId: actorId,
          amount: dto.amount.toFixed(2),
          method: dto.method,
          status: PaymentStatus.PAID,
          referenceNumber: dto.referenceNumber?.trim() ?? null,
          idempotencyKey,
          paidAt: now,
          notes: dto.notes?.trim() ?? null,
        },
        include: {
          invoice: true,
          member: { select: { id: true, memberCode: true, fullName: true } },
        },
      });

      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          paidAmount: newPaidAmount.toFixed(2),
          status: isFullyPaid ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
          paidAt: isFullyPaid ? now : null,
        },
      });

      return created;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'billing.payment_recorded',
      entityType: 'Payment',
      entityId: payment.id,
      metadata: {
        invoiceId: invoice.id,
        amount: dto.amount,
        method: dto.method,
      },
    });

    return payment;
  }

  async refundPayment(
    ctx: TenantRequestContext,
    paymentId: string,
    dto: RefundPaymentDto,
    actorId: string,
  ) {
    const tenantId = ctx.tenantId!;

    const payment = await this.prisma.payment.findFirst({
      where: { id: paymentId, tenantId },
      include: { invoice: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(payment.branchId)) {
      throw new ForbiddenException('You do not have access to this branch payment');
    }

    if (payment.status !== PaymentStatus.PAID) {
      throw new BadRequestException(
        `Only PAID payments can be refunded (current status: ${payment.status})`,
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const refundedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.REFUNDED,
          refundedAt: new Date(),
          notes: dto.reason?.trim() ?? payment.notes,
        },
      });

      const newPaidAmount = Math.max(
        0,
        Number((Number(payment.invoice.paidAmount) - Number(payment.amount)).toFixed(2)),
      );
      const newStatus =
        newPaidAmount === 0 ? InvoiceStatus.REFUNDED : InvoiceStatus.PARTIALLY_PAID;

      await tx.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          paidAmount: newPaidAmount.toFixed(2),
          status: newStatus,
        },
      });

      return refundedPayment;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'billing.payment_refunded',
      entityType: 'Payment',
      entityId: payment.id,
      metadata: {
        invoiceId: payment.invoiceId,
        amount: Number(payment.amount),
        reason: dto.reason ?? null,
      },
    });

    return updated;
  }
}
