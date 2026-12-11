import { Injectable } from '@nestjs/common';
import {
  AttendanceStatus,
  InvoiceStatus,
  MembershipStatus,
  PaymentStatus,
} from '@prisma/client';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOwnerOverview(ctx: TenantRequestContext) {
    const tenantId = ctx.tenantId!;
    const branchFilter = ctx.scopedBranchIds
      ? { in: ctx.scopedBranchIds }
      : undefined;

    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [
      memberStatusCounts,
      branches,
      checkedInByBranch,
      monthlyPayments,
      pendingInvoices,
      recentCheckIns,
    ] = await Promise.all([
      this.prisma.member.groupBy({
        by: ['status'],
        where: {
          tenantId,
          deletedAt: null,
          ...(branchFilter ? { homeBranchId: branchFilter } : {}),
        },
        _count: { _all: true },
      }),
      this.prisma.branch.findMany({
        where: {
          tenantId,
          deletedAt: null,
          ...(branchFilter ? { id: branchFilter } : {}),
        },
        select: { id: true, code: true, name: true, maxCapacity: true },
      }),
      this.prisma.attendanceLog.groupBy({
        by: ['branchId'],
        where: {
          tenantId,
          status: AttendanceStatus.CHECKED_IN,
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
        _count: { _all: true },
      }),
      this.prisma.payment.aggregate({
        where: {
          tenantId,
          status: PaymentStatus.PAID,
          paidAt: { gte: monthStart },
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      this.prisma.invoice.findMany({
        where: {
          tenantId,
          status: { in: [InvoiceStatus.PENDING, InvoiceStatus.PARTIALLY_PAID] },
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
        select: { totalAmount: true, paidAmount: true },
      }),
      this.prisma.attendanceLog.findMany({
        where: {
          tenantId,
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
        orderBy: { checkInAt: 'desc' },
        take: 10,
        include: {
          member: { select: { id: true, memberCode: true, fullName: true } },
          branch: { select: { id: true, name: true } },
        },
      }),
    ]);

    const statusSummary: Record<string, number> = {
      ACTIVE: 0,
      EXPIRING: 0,
      EXPIRED: 0,
      FROZEN: 0,
      SUSPENDED: 0,
    };
    for (const row of memberStatusCounts) {
      statusSummary[row.status] = row._count._all;
    }

    const occMap = new Map(checkedInByBranch.map((c) => [c.branchId, c._count._all]));
    const branchOccupancy = branches.map((b) => ({
      branchId: b.id,
      code: b.code,
      name: b.name,
      maxCapacity: b.maxCapacity,
      currentOccupancy: occMap.get(b.id) ?? 0,
    }));

    const pendingReceivables = pendingInvoices.reduce(
      (sum, inv) => sum + (Number(inv.totalAmount) - Number(inv.paidAmount)),
      0,
    );

    return {
      members: {
        total: Object.values(statusSummary).reduce((a, b) => a + b, 0),
        active: statusSummary[MembershipStatus.ACTIVE],
        expiring: statusSummary[MembershipStatus.EXPIRING],
        expired: statusSummary[MembershipStatus.EXPIRED],
        frozen: statusSummary[MembershipStatus.FROZEN],
      },
      revenue: {
        monthlyCollected: Number(monthlyPayments._sum.amount ?? 0),
        monthlyTransactions: monthlyPayments._count._all,
        pendingReceivables: Number(pendingReceivables.toFixed(2)),
        pendingInvoiceCount: pendingInvoices.length,
      },
      branchOccupancy,
      recentCheckIns,
    };
  }

  async getReceptionOverview(ctx: TenantRequestContext) {
    const tenantId = ctx.tenantId!;
    const branchFilter = ctx.branchId
      ? ctx.branchId
      : ctx.scopedBranchIds
        ? { in: ctx.scopedBranchIds }
        : undefined;

    const now = new Date();
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    const [
      todayCheckIns,
      currentlyCheckedIn,
      expiringMembers,
      pendingInvoices,
    ] = await Promise.all([
      this.prisma.attendanceLog.count({
        where: {
          tenantId,
          checkInAt: { gte: todayStart },
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
      }),
      this.prisma.attendanceLog.count({
        where: {
          tenantId,
          status: AttendanceStatus.CHECKED_IN,
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
      }),
      this.prisma.member.findMany({
        where: {
          tenantId,
          deletedAt: null,
          status: MembershipStatus.EXPIRING,
          ...(branchFilter ? { homeBranchId: branchFilter } : {}),
        },
        take: 10,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          memberCode: true,
          fullName: true,
          phone: true,
          status: true,
        },
      }),
      this.prisma.invoice.findMany({
        where: {
          tenantId,
          status: { in: [InvoiceStatus.PENDING, InvoiceStatus.PARTIALLY_PAID] },
          ...(branchFilter ? { branchId: branchFilter } : {}),
        },
        take: 10,
        orderBy: { dueDate: 'asc' },
        include: {
          member: { select: { id: true, memberCode: true, fullName: true } },
        },
      }),
    ]);

    return {
      todayCheckIns,
      currentlyCheckedIn,
      expiringMembers,
      pendingInvoices,
    };
  }
}
