import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { IDEMPOTENCY_HEADER } from '@/common/constants/app.constants';
import {
  CurrentUser,
  RequirePermissions,
  TenantContext,
} from '@/common/decorators/auth.decorators';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { BillingService } from './billing.service';
import {
  CreateInvoiceDto,
  ListInvoicesQueryDto,
  ListPaymentsQueryDto,
  RecordPaymentDto,
  RefundPaymentDto,
} from './dto/billing.dto';

@ApiTags('Billing & Payments')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('invoices')
  @RequirePermissions('payments.read')
  @ApiOperation({ summary: 'List member invoices for the active tenant' })
  listInvoices(
    @TenantContext() ctx: TenantRequestContext,
    @Query() query: ListInvoicesQueryDto,
  ) {
    return this.billingService.listInvoices(ctx, query);
  }

  @Get('invoices/:id')
  @RequirePermissions('payments.read')
  @ApiOperation({ summary: 'Get invoice details and associated payments' })
  getInvoice(
    @TenantContext() ctx: TenantRequestContext,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.billingService.getInvoice(ctx, id);
  }

  @Post('invoices')
  @RequirePermissions('payments.create')
  @ApiOperation({ summary: 'Create a manual member invoice with tenant tax rules' })
  createInvoice(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInvoiceDto,
  ) {
    return this.billingService.createInvoice(ctx, dto, user.id);
  }

  @Get('payments')
  @RequirePermissions('payments.read')
  @ApiOperation({ summary: 'List payment transactions for the active tenant' })
  listPayments(
    @TenantContext() ctx: TenantRequestContext,
    @Query() query: ListPaymentsQueryDto,
  ) {
    return this.billingService.listPayments(ctx, query);
  }

  @Post('payments')
  @RequirePermissions('payments.create')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Optional idempotency key to prevent duplicate payment recording',
  })
  @ApiOperation({ summary: 'Record a payment against an invoice (idempotent)' })
  recordPayment(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RecordPaymentDto,
    @Headers(IDEMPOTENCY_HEADER) idempotencyKey?: string,
  ) {
    return this.billingService.recordPayment(ctx, dto, user.id, idempotencyKey);
  }

  @Post('payments/:id/refund')
  @RequirePermissions('payments.refund')
  @ApiOperation({ summary: 'Refund a settled payment and update invoice balance' })
  refundPayment(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefundPaymentDto,
  ) {
    return this.billingService.refundPayment(ctx, id, dto, user.id);
  }
}
