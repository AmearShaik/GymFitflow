import 'package:flutter/material.dart';
import '../data/trainer_repository.dart';
import '../models/trainer_models.dart';
import '../services/fitflow_api_client.dart';
import '../theme/trainer_theme.dart';

Widget trainerCard({required Widget child, VoidCallback? onTap}) {
  final box = Container(
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(
      color: TrainerColors.bgCard,
      borderRadius: BorderRadius.circular(20),
      border: Border.all(color: TrainerColors.border),
    ),
    child: child,
  );
  if (onTap == null) return box;
  return InkWell(onTap: onTap, borderRadius: BorderRadius.circular(20), child: box);
}

class TrainerLoginScreen extends StatefulWidget {
  const TrainerLoginScreen({super.key});

  @override
  State<TrainerLoginScreen> createState() => _TrainerLoginScreenState();
}

class _TrainerLoginScreenState extends State<TrainerLoginScreen> {
  final _emailCtrl = TextEditingController(text: 'marcus@apexiron.example');
  final _passwordCtrl = TextEditingController(text: 'FitFlow@Dev2026!');
  bool _loading = false;

  Future<void> _signIn() async {
    setState(() => _loading = true);
    try {
      await FitFlowTrainerApiClient.instance.login(
        email: _emailCtrl.text,
        password: _passwordCtrl.text,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Signed in via FitFlow Backend API')),
      );
      Navigator.pushReplacementNamed(context, '/dashboard');
    } on FitFlowTrainerApiException catch (e) {
      if (!mounted) return;
      if (e.isNetworkError) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Backend offline — continuing in Demo Mode')),
        );
        Navigator.pushReplacementNamed(context, '/dashboard');
      } else {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: TrainerColors.accentLime.withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: const Text('FitFlow Coach App • API Connected',
                    style: TextStyle(color: TrainerColors.accentLime, fontWeight: FontWeight.w700, fontSize: 12)),
              ),
              const SizedBox(height: 14),
              const Text('Trainer Sign In', style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
              const SizedBox(height: 20),
              TextField(
                controller: _emailCtrl,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(labelText: 'Coach Email'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _passwordCtrl,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Password'),
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: _loading ? null : _signIn,
                child: Text(_loading ? 'Signing in...' : 'Enter Trainer Console'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class TrainerDashboardScreen extends StatelessWidget {
  const TrainerDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Coach Workspace', style: TextStyle(color: TrainerColors.textSecondary, fontSize: 12)),
                Text('Coach Maya Vance', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
              ],
            ),
            IconButton(
              onPressed: () => Navigator.pushNamed(context, '/notifications'),
              icon: const Icon(Icons.notifications_outlined),
            ),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          children: [
            Expanded(
              child: trainerCard(
                onTap: () => Navigator.pushNamed(context, '/schedule'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text("Today's Sessions", style: TextStyle(color: TrainerColors.textSecondary, fontSize: 12)),
                    SizedBox(height: 6),
                    Text('6 PT Blocks', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: TrainerColors.accentLime)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: trainerCard(
                onTap: () => Navigator.pushNamed(context, '/commissions'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Est. Commission', style: TextStyle(color: TrainerColors.textSecondary, fontSize: 12)),
                    SizedBox(height: 6),
                    Text('₹42,000', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        const Text('Upcoming Appointments', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        const SizedBox(height: 8),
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
                      Text('${apt.focus} • ${apt.timeWindow}',
                          style: const TextStyle(fontSize: 12, color: TrainerColors.textSecondary)),
                    ],
                  ),
                  const Icon(Icons.play_arrow_rounded, color: TrainerColors.accentLime),
                ],
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        const Text('Assigned Member Progress', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
        const SizedBox(height: 8),
        ...TrainerMockRepository.clients.map(
          (c) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: trainerCard(
              onTap: () => Navigator.pushNamed(context, '/member-profile', arguments: c),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(c.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${(c.progressPct * 100).round()}%',
                          style: const TextStyle(color: TrainerColors.accentLime, fontWeight: FontWeight.w700)),
                    ],
                  ),
                  const SizedBox(height: 6),
                  LinearProgressIndicator(
                    value: c.progressPct,
                    minHeight: 7,
                    backgroundColor: TrainerColors.bgSecondary,
                    color: TrainerColors.accentLime,
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class TrainerMemberListScreen extends StatelessWidget {
  const TrainerMemberListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Assigned Members', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 14),
        ...TrainerMockRepository.clients.map(
          (c) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: trainerCard(
              onTap: () => Navigator.pushNamed(context, '/member-profile', arguments: c),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('${c.name} (${c.code})', style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${c.goal} • ${c.nextSession}',
                          style: const TextStyle(fontSize: 12, color: TrainerColors.textSecondary)),
                    ],
                  ),
                  const Icon(Icons.chevron_right_rounded, color: TrainerColors.textSecondary),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class TrainerMemberProfileScreen extends StatelessWidget {
  const TrainerMemberProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final arg = ModalRoute.of(context)?.settings.arguments;
    final client = arg is AssignedClient ? arg : TrainerMockRepository.clients.first;

    return Scaffold(
      appBar: AppBar(title: Text(client.name)),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            trainerCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${client.name} • ${client.code}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 4),
                  Text('Goal: ${client.goal}', style: const TextStyle(color: TrainerColors.textSecondary)),
                ],
              ),
            ),
            const SizedBox(height: 14),
            ElevatedButton(
              onPressed: () => Navigator.pushNamed(context, '/workout-builder'),
              child: const Text('Assign Workout Plan'),
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              onPressed: () => Navigator.pushNamed(context, '/diet-builder'),
              child: const Text('Assign Diet Plan'),
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              onPressed: () => Navigator.pushNamed(context, '/progress-tracking'),
              child: const Text('Log Progress Check-In'),
            ),
          ],
        ),
      ),
    );
  }
}

