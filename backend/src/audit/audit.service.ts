import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildPaginationMeta, PaginationQueryDto } from '@/common/dto/pagination.dto';
import { PrismaService } from '@/database/prisma.service';

export interface AuditLogInput {
  tenantId?: string | null;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  requestId?: string | null;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async log(input: AuditLogInput): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          tenantId: input.tenantId ?? null,
          actorId: input.actorId ?? null,
          action: input.action,
          entityType: input.entityType,
          entityId: input.entityId ?? null,
          metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
          ipAddress: input.ipAddress ?? null,
          requestId: input.requestId ?? null,
        },
      });
    } catch (err) {
      this.logger.warn(
        `Failed to write audit log (${input.action}): ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }

  async listLogs(tenantId: string | null, query: PaginationQueryDto) {
    const where: Prisma.AuditLogWhereInput = {};
    if (tenantId) {
      where.tenantId = tenantId;
    }
    if (query.search) {
      where.OR = [
        { action: { contains: query.search, mode: 'insensitive' } },
        { entityType: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          actor: { select: { id: true, fullName: true, email: true } },
          tenant: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }
}
