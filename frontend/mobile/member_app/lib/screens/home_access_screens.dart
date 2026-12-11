import 'package:flutter/material.dart';
import '../data/member_repository.dart';
import '../theme/fitflow_theme.dart';
import '../widgets/fitflow_widgets.dart';

class MemberHomeScreen extends StatelessWidget {
  const MemberHomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const profile = MemberMockRepository.profile;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Header greeting & member photo avatar
        Row(
          children: [
            const CircleAvatar(
              radius: 24,
              backgroundColor: FitFlowColors.accentLime,
              child: Text(
                'AR',
                style: TextStyle(color: FitFlowColors.bgPrimary, fontWeight: FontWeight.w800),
              ),
            ),
            const SizedBox(width: 12),
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Good morning,', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
                  Text(profile.name, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                ],
              ),
            ),
            IconButton(
              onPressed: () => Navigator.pushNamed(context, '/notifications'),
              icon: const Icon(Icons.notifications_outlined),
            ),
            IconButton(
              onPressed: () => Navigator.pushNamed(context, '/qr'),
              icon: const Icon(Icons.qr_code_2_rounded, color: FitFlowColors.accentLime),
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Membership status + QR access shortcut
        FitFlowCard(
          onTap: () => Navigator.pushNamed(context, '/card'),
          borderColor: FitFlowColors.accentLime.withValues(alpha: 0.45),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  FitFlowBadge(label: profile.planName),
                  Text('${profile.streakDays}d streak',
                      style: const TextStyle(color: FitFlowColors.success, fontWeight: FontWeight.w700, fontSize: 12)),
                ],
              ),
              const SizedBox(height: 12),
              Text(profile.branchName, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
              const SizedBox(height: 4),
              Text('Active thru ${profile.validUntil} • Tap for Digital Card',
                  style: const TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Today's workout + completion bar
        FitFlowCard(
          onTap: () => Navigator.pushNamed(context, '/workout-details'),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text("Today's Workout", style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                  FitFlowBadge(label: '50% Done', color: FitFlowColors.info),
                ],
              ),
              const SizedBox(height: 6),
              const Text('Push & Strength • 4 exercises', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
              const SizedBox(height: 10),
              ClipRRect(
                borderRadius: BorderRadius.circular(999),
                child: const LinearProgressIndicator(
                  value: 0.5,
                  minHeight: 8,
                  backgroundColor: FitFlowColors.bgSecondary,
                  color: FitFlowColors.accentLime,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Calories & Water
        Row(
          children: [
            Expanded(
              child: FitFlowCard(
                onTap: () => Navigator.pushNamed(context, '/diet'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(Icons.local_fire_department_rounded, color: FitFlowColors.accentLime),
                    SizedBox(height: 8),
                    Text('1,590 kcal', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                    Text('of 2,400 daily goal', style: TextStyle(fontSize: 11, color: FitFlowColors.textSecondary)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: FitFlowCard(
                onTap: () => Navigator.pushNamed(context, '/water'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(Icons.water_drop_rounded, color: FitFlowColors.info),
                    SizedBox(height: 8),
                    Text('2.25 L', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                    Text('of 3.0 L hydration', style: TextStyle(fontSize: 11, color: FitFlowColors.textSecondary)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),

        // Live Occupancy & Progress chart card
        FitFlowCard(
          onTap: () => Navigator.pushNamed(context, '/occupancy'),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Live Gym Occupancy', style: TextStyle(fontWeight: FontWeight.w700)),
                  SizedBox(height: 4),
                  Text('Downtown Flagship • 84 / 180 members',
                      style: TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                ],
              ),
              Text('47%', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: FitFlowColors.accentLime)),
            ],
          ),
        ),
        const SizedBox(height: 14),

        SectionHeader(
          title: 'Upcoming Classes',
          actionLabel: 'Schedule',
          onAction: () => Navigator.pushNamed(context, '/classes'),
        ),
        const SizedBox(height: 8),
        ...MemberMockRepository.classes.take(2).map(
              (c) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: FitFlowCard(
                  onTap: () => Navigator.pushNamed(context, '/class-booking'),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(c.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                          Text('${c.timeLabel} • ${c.coach}',
                              style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                        ],
                      ),
                      FitFlowBadge(label: c.booked ? 'Booked' : '${c.spotsLeft} left'),
                    ],
                  ),
                ),
              ),
            ),
      ],
    );
  }
}

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const profile = MemberMockRepository.profile;
    final links = [
      ('Membership Details', '/membership-details', Icons.card_membership_rounded),
      ('Digital Card', '/card', Icons.badge_rounded),
      ('Attendance History', '/attendance', Icons.history_rounded),
      ('Payment History', '/payments', Icons.receipt_long_rounded),
      ('PT Booking', '/pt-booking', Icons.person_search_rounded),
      ('Support', '/support', Icons.support_agent_rounded),
      ('Settings', '/settings', Icons.settings_rounded),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        FitFlowCard(
          child: Row(
            children: [
              const CircleAvatar(
                radius: 28,
                backgroundColor: FitFlowColors.accentLime,
                child: Text('AR', style: TextStyle(color: FitFlowColors.bgPrimary, fontWeight: FontWeight.w800)),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(profile.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                    Text('${profile.memberCode} • ${profile.email}',
                        style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        ...links.map(
          (item) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: FitFlowCard(
              onTap: () => Navigator.pushNamed(context, item.$2),
              child: Row(
                children: [
                  Icon(item.$3, color: FitFlowColors.accentLime),
                  const SizedBox(width: 12),
                  Expanded(child: Text(item.$1, style: const TextStyle(fontWeight: FontWeight.w600))),
                  const Icon(Icons.chevron_right_rounded, color: FitFlowColors.textSecondary),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class MembershipDetailsScreen extends StatelessWidget {
  const MembershipDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const p = MemberMockRepository.profile;
    return Scaffold(
      appBar: AppBar(title: const Text('Membership Details')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: FitFlowCard(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              FitFlowBadge(label: p.planName),
              const SizedBox(height: 12),
              Text(p.gymName, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
              Text('Home Club: ${p.branchName}', style: const TextStyle(color: FitFlowColors.textSecondary)),
              const Divider(height: 28, color: FitFlowColors.border),
              Text('Valid Until: ${p.validUntil}'),
              Text('Total Check-Ins: ${p.totalVisits}'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => Navigator.pushNamed(context, '/card'),
                child: const Text('Open Digital Card'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class DigitalMembershipCardScreen extends StatelessWidget {
  const DigitalMembershipCardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const p = MemberMockRepository.profile;
    return Scaffold(
      appBar: AppBar(title: const Text('Digital Membership Card')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(22),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [FitFlowColors.accentLime, FitFlowColors.accentSecondary],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('FITFLOW PASS', style: TextStyle(color: FitFlowColors.bgPrimary, fontWeight: FontWeight.w800)),
                      Text('ACTIVE', style: TextStyle(color: FitFlowColors.bgPrimary, fontWeight: FontWeight.w800)),
                    ],
                  ),
                  const SizedBox(height: 26),
                  Text(p.name, style: const TextStyle(color: FitFlowColors.bgPrimary, fontSize: 22, fontWeight: FontWeight.w900)),
                  Text('${p.memberCode} • ${p.planName}',
                      style: const TextStyle(color: FitFlowColors.bgPrimary, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 20),
                  Text('${p.branchName} • Thru ${p.validUntil}',
                      style: const TextStyle(color: FitFlowColors.bgPrimary, fontSize: 12, fontWeight: FontWeight.w700)),
                ],
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton.icon(
              onPressed: () => Navigator.pushNamed(context, '/qr'),
              icon: const Icon(Icons.qr_code_2_rounded),
              label: const Text('Show Dynamic QR Code'),
            ),
          ],
        ),
      ),
    );
  }
}

class DynamicQrScreen extends StatelessWidget {
  const DynamicQrScreen({super.key});

  @override
  Widget build(BuildContext context) {
    const p = MemberMockRepository.profile;
    return Scaffold(
      appBar: AppBar(title: const Text('Dynamic QR Entry (Demo)')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const FitFlowBadge(label: 'Simulated Gate Pass'),
              const SizedBox(height: 18),
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(24),
                ),
                child: const Icon(Icons.qr_code_2_rounded, size: 200, color: FitFlowColors.bgPrimary),
              ),
              const SizedBox(height: 18),
              Text('${p.name} • ${p.memberCode}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              const Text(
                'Scan at reception desk or turnstile gate (mockup preview).',
                textAlign: TextAlign.center,
                style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 13),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class AttendanceHistoryScreen extends StatelessWidget {
  const AttendanceHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Attendance History')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: MemberMockRepository.attendanceLogs.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) => FitFlowCard(
          child: Row(
            children: [
              const Icon(Icons.check_circle_rounded, color: FitFlowColors.success),
              const SizedBox(width: 12),
              Expanded(child: Text(MemberMockRepository.attendanceLogs[idx])),
            ],
          ),
        ),
      ),
    );
  }
}

class LiveOccupancyScreen extends StatelessWidget {
  const LiveOccupancyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final clubs = [
      ('Downtown Flagship', 84, 180),
      ('North Domain Club', 52, 140),
      ('HSR Layout Studio', 31, 95),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Live Gym Occupancy')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: clubs.length,
        separatorBuilder: (_, __) => const SizedBox(height: 12),
        itemBuilder: (context, idx) {
          final c = clubs[idx];
          final ratio = c.$2 / c.$3;
          return FitFlowCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(c.$1, style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${(ratio * 100).round()}%',
                        style: const TextStyle(color: FitFlowColors.accentLime, fontWeight: FontWeight.w800)),
                  ],
                ),
                const SizedBox(height: 8),
                LinearProgressIndicator(
                  value: ratio,
                  minHeight: 8,
                  backgroundColor: FitFlowColors.bgSecondary,
                  color: FitFlowColors.accentLime,
                ),
                const SizedBox(height: 6),
                Text('${c.$2} of ${c.$3} members checked in (Simulated)',
                    style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
              ],
            ),
          );
        },
      ),
    );
  }
}

