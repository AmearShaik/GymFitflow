import { Injectable } from '@nestjs/common';
import { TenantRequestContext } from '@/common/types/auth-context.types';

export const PAYMENT_REMINDER_MILESTONES_DAYS = [7, 3, 2, 1] as const;

export interface ReminderMilestonePreview {
  daysBefore: (typeof PAYMENT_REMINDER_MILESTONES_DAYS)[number];
  label: string;
  channels: ('WHATSAPP' | 'SMS' | 'PUSH')[];
  scheduledDateIst: string;
  recipientPhone: string;
  messagePreview: string;
  deliveryMode: 'SIMULATED_DEV';
}

@Injectable()
export class NotificationsService {
  /**
   * Computes tenant-isolated pre-expiry / payment-due reminder milestones
   * for 1 week (7d), 3 days, 2 days, and 1 day before the due date.
   */
  buildDueReminderSchedule(
    ctx: TenantRequestContext,
    input: {
      memberName: string;
      registeredPhone: string;
      planName: string;
      amountInr: number;
      dueDateIso: string;
    },
  ): {
    tenantId: string | null;
    milestonesDays: readonly number[];
    schedule: ReminderMilestonePreview[];
  } {
    const dueDate = new Date(input.dueDateIso);
    const validDue = Number.isNaN(dueDate.getTime()) ? new Date() : dueDate;
    const maskedPhone = this.normalizeIndianPhone(input.registeredPhone);

    const labelMap: Record<(typeof PAYMENT_REMINDER_MILESTONES_DAYS)[number], string> = {
      7: '1 Week Before Due (-7d)',
      3: '3 Days Before Due (-3d)',
      2: '2 Days Before Due (-2d)',
      1: '1 Day Before Due (-1d)',
    };

    const schedule: ReminderMilestonePreview[] = PAYMENT_REMINDER_MILESTONES_DAYS.map(
      (daysBefore) => {
        const triggerDate = new Date(validDue.getTime() - daysBefore * 24 * 60 * 60 * 1000);
        const formattedTrigger = triggerDate.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        });

        const urgency =
          daysBefore === 1
            ? 'Final Reminder: expires tomorrow'
            : daysBefore === 7
            ? '1 Week Reminder'
            : `${daysBefore} Days Left`;

        return {
          daysBefore,
          label: labelMap[daysBefore],
          channels: daysBefore === 1 ? ['WHATSAPP', 'SMS', 'PUSH'] : ['WHATSAPP', 'SMS'],
          scheduledDateIst: `${formattedTrigger} • 09:00 AM IST`,
          recipientPhone: maskedPhone,
          messagePreview: `Namaste ${input.memberName}, ${urgency} for your ${input.planName} (₹${input.amountInr}). Pay securely via FitFlow App UPI/Card to keep turnstile QR active.`,
          deliveryMode: 'SIMULATED_DEV',
        };
      },
    );

    return {
      tenantId: ctx.tenantId,
      milestonesDays: PAYMENT_REMINDER_MILESTONES_DAYS,
      schedule,
    };
  }

  dispatchSimulatedReminder(
    ctx: TenantRequestContext,
    payload: {
      memberName: string;
      registeredPhone: string;
      planName: string;
      amountInr: number;
      daysBefore: number;
    },
  ) {
    const recipientPhone = this.normalizeIndianPhone(payload.registeredPhone);
    const days = PAYMENT_REMINDER_MILESTONES_DAYS.includes(
      payload.daysBefore as (typeof PAYMENT_REMINDER_MILESTONES_DAYS)[number],
    )
      ? payload.daysBefore
      : 7;

    return {
      tenantId: ctx.tenantId,
      queued: true,
      deliveryMode: 'SIMULATED_DEV' as const,
      channels: ['WHATSAPP', 'SMS'] as const,
      recipientPhone,
      daysBeforeDue: days,
      dispatchedAt: new Date().toISOString(),
      message: `[Simulated ${days}d Alert] Namaste ${payload.memberName}, your ${payload.planName} payment of ₹${payload.amountInr} is due in ${days} day(s). Pay inside the FitFlow app.`,
    };
  }

  private normalizeIndianPhone(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    if (digits.length === 12 && digits.startsWith('91')) {
      return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
    }
    return raw.trim() || '+91 98450 10142';
  }
}
