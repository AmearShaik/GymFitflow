import { TenantRequestContext } from '@/common/types/auth-context.types';
import {
  NotificationsService,
  PAYMENT_REMINDER_MILESTONES_DAYS,
} from './notifications.service';

describe('NotificationsService', () => {
  const service = new NotificationsService();
  const tenantCtx: TenantRequestContext = {
    tenantId: 'tenant-vajra-1',
    branchId: 'branch-1',
    isPlatformContext: false,
    roles: ['GYM_OWNER'],
    permissions: ['members.read'],
    scopedBranchIds: null,
  };

  it('generates exact 7d, 3d, 2d, and 1d payment alert milestones for registered Indian mobile', () => {
    const result = service.buildDueReminderSchedule(tenantCtx, {
      memberName: 'Aarav Mehta',
      registeredPhone: '9845010142',
      planName: 'All-Access Elite',
      amountInr: 3499,
      dueDateIso: '2027-01-14',
    });

    expect(result.tenantId).toBe('tenant-vajra-1');
    expect(result.milestonesDays).toEqual([7, 3, 2, 1]);
    expect(result.schedule).toHaveLength(PAYMENT_REMINDER_MILESTONES_DAYS.length);
    expect(result.schedule.map((s) => s.daysBefore)).toEqual([7, 3, 2, 1]);
    expect(result.schedule[0].recipientPhone).toBe('+91 98450 10142');
    expect(result.schedule[3].channels).toContain('SMS');
    expect(result.schedule[3].messagePreview).toContain('₹3499');
  });

  it('preserves tenant isolation and marks dev dispatch clearly as simulated', () => {
    const res = service.dispatchSimulatedReminder(tenantCtx, {
      memberName: 'Priya Iyer',
      registeredPhone: '+91 98450 10198',
      planName: 'Hybrid Coaching + PT',
      amountInr: 6499,
      daysBefore: 2,
    });

    expect(res.tenantId).toBe('tenant-vajra-1');
    expect(res.deliveryMode).toBe('SIMULATED_DEV');
    expect(res.daysBeforeDue).toBe(2);
    expect(res.recipientPhone).toBe('+91 98450 10198');
  });
});
