import 'package:flutter/material.dart';
import '../data/trainer_repository.dart';
import '../models/trainer_models.dart';
import '../theme/trainer_theme.dart';
import 'trainer_core_screens.dart';

class WorkoutPlanBuilderScreen extends StatefulWidget {
  const WorkoutPlanBuilderScreen({super.key});

  @override
  State<WorkoutPlanBuilderScreen> createState() => _WorkoutPlanBuilderScreenState();
}

class _WorkoutPlanBuilderScreenState extends State<WorkoutPlanBuilderScreen> {
  final _titleCtrl = TextEditingController(text: 'Upper/Lower Hypertrophy');

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Workout Plan Builder'),
        actions: [
          IconButton(
            onPressed: () => Navigator.pushNamed(context, '/exercises'),
            icon: const Icon(Icons.list_alt_rounded, color: TrainerColors.accentLime),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(controller: _titleCtrl, decoration: const InputDecoration(labelText: 'Plan Name')),
            const SizedBox(height: 12),
            const TextField(decoration: InputDecoration(labelText: 'Weeks (e.g. 8)')),
            const Spacer(),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Saved "${_titleCtrl.text}" (Demo)')),
                );
              },
              child: const Text('Publish Workout Plan (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

class ExerciseLibraryScreen extends StatelessWidget {
  const ExerciseLibraryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Exercise Library')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: TrainerMockRepository.exercises.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) => trainerCard(
          child: Text(TrainerMockRepository.exercises[idx], style: const TextStyle(fontWeight: FontWeight.w600)),
        ),
      ),
    );
  }
}

class DietPlanBuilderScreen extends StatelessWidget {
  const DietPlanBuilderScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Diet Plan Builder')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            const TextField(decoration: InputDecoration(labelText: 'Plan Title (e.g. Lean Bulk 2400)')),
            const SizedBox(height: 12),
            const TextField(decoration: InputDecoration(labelText: 'Daily Calories & Protein')),
            const Spacer(),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Diet plan assigned (Demo)')),
                );
              },
              child: const Text('Assign Diet Plan (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

class PtScheduleScreen extends StatelessWidget {
  const PtScheduleScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('PT Schedule', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 14),
        ...TrainerMockRepository.appointments.map(
          (apt) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: trainerCard(
              onTap: () => Navigator.pushNamed(context, '/session-details', arguments: apt),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(apt.clientName, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${apt.timeWindow} • ${apt.focus}',
                          style: const TextStyle(fontSize: 12, color: TrainerColors.textSecondary)),
                    ],
                  ),
                  Text(apt.status, style: const TextStyle(color: TrainerColors.accentLime, fontWeight: FontWeight.w700, fontSize: 12)),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class SessionDetailsScreen extends StatelessWidget {
  const SessionDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final arg = ModalRoute.of(context)?.settings.arguments;
    final apt = arg is PtAppointment ? arg : TrainerMockRepository.appointments.first;

    return Scaffold(
      appBar: AppBar(title: const Text('Session Details')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            trainerCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${apt.clientName} (${apt.clientCode})', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 6),
                  Text(apt.focus),
                  Text(apt.timeWindow, style: const TextStyle(color: TrainerColors.textSecondary)),
                ],
              ),
            ),
            const Spacer(),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/verify-member'),
              child: const Text('Verify Member & Start Session'),
            ),
          ],
        ),
      ),
    );
  }
}

class MemberVerificationScreen extends StatelessWidget {
  const MemberVerificationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Member Verification (Demo)')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.verified_user_rounded, size: 72, color: TrainerColors.accentLime),
            const SizedBox(height: 16),
            const Text('Alex Rivera • FF-1042', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
            const Text('PT Package Active (Simulated Verification)', style: TextStyle(color: TrainerColors.textSecondary)),
            const SizedBox(height: 28),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/start-session'),
              child: const Text('Start PT Session'),
            ),
          ],
        ),
      ),
    );
  }
}

class StartSessionScreen extends StatelessWidget {
  const StartSessionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live PT Session')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('Session In Progress', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            const Text('Alex Rivera • Upper Push Hypertrophy', style: TextStyle(color: TrainerColors.textSecondary)),
            const SizedBox(height: 28),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/complete-session'),
              child: const Text('Complete Session'),
            ),
          ],
        ),
      ),
    );
  }
}

class CompleteSessionScreen extends StatelessWidget {
  const CompleteSessionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Complete Session')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const TextField(maxLines: 3, decoration: InputDecoration(labelText: 'Session Coaching Notes')),
            const Spacer(),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('PT session logged as completed (Demo)')),
                );
                Navigator.popUntil(context, ModalRoute.withName('/dashboard'));
              },
              child: const Text('Submit & Log Session (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

class TrainerProgressTrackingScreen extends StatelessWidget {
  const TrainerProgressTrackingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Client Progress Tracking')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            const TextField(decoration: InputDecoration(labelText: 'Current Weight (kg)')),
            const SizedBox(height: 12),
            const TextField(decoration: InputDecoration(labelText: 'Body Fat (%)')),
            const Spacer(),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Client assessment saved (Demo)')),
                );
              },
              child: const Text('Save Progress Entry'),
            ),
          ],
        ),
      ),
    );
  }
}

class TrainerCommissionsScreen extends StatelessWidget {
  const TrainerCommissionsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trainer Commissions')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            trainerCard(
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('December Estimate (Demo)', style: TextStyle(color: TrainerColors.textSecondary, fontSize: 12)),
                      Text('₹42,000', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: TrainerColors.accentLime)),
                    ],
                  ),
                  Text('35% Tier'),
                ],
              ),
            ),
            const SizedBox(height: 14),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/payouts'),
              child: const Text('View Payout History'),
            ),
          ],
        ),
      ),
    );
  }
}

class PayoutHistoryScreen extends StatelessWidget {
  const PayoutHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payout History')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: TrainerMockRepository.payouts.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) {
          final p = TrainerMockRepository.payouts[idx];
          return trainerCard(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(p.month, style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${p.sessions} PT sessions • ${p.status}',
                        style: const TextStyle(fontSize: 12, color: TrainerColors.textSecondary)),
                  ],
                ),
                Text('₹${p.amount.toStringAsFixed(0)}',
                    style: const TextStyle(fontWeight: FontWeight.w800, color: TrainerColors.accentLime)),
              ],
            ),
          );
        },
      ),
    );
  }
}

class TrainerNotificationsScreen extends StatelessWidget {
  const TrainerNotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Coach Notifications')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          trainerCard(
            child: const Text('Alex Rivera checked into Downtown Flagship (10:00 AM PT upcoming).'),
          ),
        ],
      ),
    );
  }
}

class TrainerProfileScreen extends StatelessWidget {
  const TrainerProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        trainerCard(
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Coach Maya Vance', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
              Text('CSCS • Strength & Hypertrophy', style: TextStyle(color: TrainerColors.textSecondary)),
            ],
          ),
        ),
        const SizedBox(height: 12),
        trainerCard(
          onTap: () => Navigator.pushNamed(context, '/commissions'),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Commissions & Payouts', style: TextStyle(fontWeight: FontWeight.w600)),
              Icon(Icons.chevron_right_rounded),
            ],
          ),
        ),
        const SizedBox(height: 10),
        trainerCard(
          onTap: () => Navigator.pushNamed(context, '/settings'),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Coach Settings', style: TextStyle(fontWeight: FontWeight.w600)),
              Icon(Icons.chevron_right_rounded),
            ],
          ),
        ),
      ],
    );
  }
}

class TrainerSettingsScreen extends StatefulWidget {
  const TrainerSettingsScreen({super.key});

  @override
  State<TrainerSettingsScreen> createState() => _TrainerSettingsScreenState();
}

class _TrainerSettingsScreenState extends State<TrainerSettingsScreen> {
  bool sessionAlerts = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trainer Settings')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: trainerCard(
          child: SwitchListTile(
            value: sessionAlerts,
            onChanged: (v) => setState(() => sessionAlerts = v),
            title: const Text('PT Appointment Alerts'),
            activeThumbColor: TrainerColors.accentLime,
          ),
        ),
      ),
    );
  }
}

