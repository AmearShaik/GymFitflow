import 'package:flutter/material.dart';
import '../data/member_repository.dart';
import '../theme/fitflow_theme.dart';
import '../widgets/fitflow_widgets.dart';

class FitnessProgressScreen extends StatelessWidget {
  const FitnessProgressScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final bars = [0.6, 0.85, 0.45, 0.95, 0.75, 0.9, 0.65];
    final labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Fitness Progress', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 14),
        Row(
          children: [
            Expanded(
              child: FitFlowCard(
                onTap: () => Navigator.pushNamed(context, '/measurements'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Weight', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
                    SizedBox(height: 6),
                    Text('78.4 kg', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                    Text('-1.8 kg (30d)', style: TextStyle(color: FitFlowColors.success, fontSize: 11)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: FitFlowCard(
                onTap: () => Navigator.pushNamed(context, '/progress-photos'),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Body Fat', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
                    SizedBox(height: 6),
                    Text('14.2%', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                    Text('Tap for check-in photos', style: TextStyle(color: FitFlowColors.accentLime, fontSize: 11)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        FitFlowCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Weekly Training Volume', style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 16),
              SizedBox(
                height: 130,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: List.generate(bars.length, (i) {
                    return Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 5),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            Expanded(
                              child: Align(
                                alignment: Alignment.bottomCenter,
                                child: FractionallySizedBox(
                                  heightFactor: bars[i],
                                  child: Container(
                                    decoration: BoxDecoration(
                                      color: FitFlowColors.accentLime,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(labels[i], style: const TextStyle(fontSize: 11, color: FitFlowColors.textSecondary)),
                          ],
                        ),
                      ),
                    );
                  }),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        FitFlowCard(
          onTap: () => Navigator.pushNamed(context, '/measurements'),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Body Measurements Log', style: TextStyle(fontWeight: FontWeight.w600)),
              Icon(Icons.chevron_right_rounded, color: FitFlowColors.textSecondary),
            ],
          ),
        ),
      ],
    );
  }
}

class BodyMeasurementsScreen extends StatelessWidget {
  const BodyMeasurementsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final rows = [
      ('Chest', '104.0 cm'),
      ('Waist', '80.5 cm'),
      ('Arms (Flexed)', '38.2 cm'),
      ('Thighs', '59.0 cm'),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Body Measurements')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: rows.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) => FitFlowCard(
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(rows[idx].$1, style: const TextStyle(fontWeight: FontWeight.w600)),
              Text(rows[idx].$2, style: const TextStyle(color: FitFlowColors.accentLime, fontWeight: FontWeight.w800)),
            ],
          ),
        ),
      ),
    );
  }
}

class ProgressPhotosScreen extends StatelessWidget {
  const ProgressPhotosScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Progress Photographs (Demo)')),
      body: GridView.count(
        padding: const EdgeInsets.all(16),
        crossAxisCount: 2,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
        children: const [
          FitFlowCard(child: Center(child: Text('Week 1 • Front\n(Mock Placeholder)', textAlign: TextAlign.center))),
          FitFlowCard(child: Center(child: Text('Week 4 • Front\n(Mock Placeholder)', textAlign: TextAlign.center))),
          FitFlowCard(child: Center(child: Text('Week 8 • Side\n(Mock Placeholder)', textAlign: TextAlign.center))),
          FitFlowCard(child: Center(child: Icon(Icons.add_a_photo_outlined, color: FitFlowColors.accentLime, size: 32))),
        ],
      ),
    );
  }
}

class ClassScheduleScreen extends StatelessWidget {
  const ClassScheduleScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Class Schedule')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: MemberMockRepository.classes.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) {
          final c = MemberMockRepository.classes[idx];
          return FitFlowCard(
            onTap: () => Navigator.pushNamed(context, '/class-booking'),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(c.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${c.timeLabel} • ${c.studio}',
                        style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                  ],
                ),
                FitFlowBadge(label: c.booked ? 'Booked' : 'Reserve'),
              ],
            ),
          );
        },
      ),
    );
  }
}

class ClassBookingScreen extends StatefulWidget {
  const ClassBookingScreen({super.key});

  @override
  State<ClassBookingScreen> createState() => _ClassBookingScreenState();
}

class _ClassBookingScreenState extends State<ClassBookingScreen> {
  bool booked = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Class Booking')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const FitFlowCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  FitFlowBadge(label: 'HIIT • 45 min'),
                  SizedBox(height: 10),
                  Text('Metcon Ignition HIIT', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                  Text('Coach Aria Patel • Turf Arena A', style: TextStyle(color: FitFlowColors.textSecondary)),
                ],
              ),
            ),
            const Spacer(),
            ElevatedButton(
              onPressed: () => setState(() => booked = !booked),
              child: Text(booked ? 'Reservation Confirmed (Demo)' : 'Confirm Spot (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

class PtBookingScreen extends StatefulWidget {
  const PtBookingScreen({super.key});

  @override
  State<PtBookingScreen> createState() => _PtBookingScreenState();
}

class _PtBookingScreenState extends State<PtBookingScreen> {
  String selectedSlot = 'Tomorrow • 10:00 AM';

  @override
  Widget build(BuildContext context) {
    final slots = ['Tomorrow • 10:00 AM', 'Thu • 04:30 PM', 'Sat • 09:00 AM'];
    return Scaffold(
      appBar: AppBar(title: const Text('Personal Training Booking')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Coach Maya Vance', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
            const Text('Strength & Hypertrophy', style: TextStyle(color: FitFlowColors.textSecondary)),
            const SizedBox(height: 16),
            ...slots.map(
              (s) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: FitFlowCard(
                  onTap: () => setState(() => selectedSlot = s),
                  borderColor: selectedSlot == s ? FitFlowColors.accentLime : FitFlowColors.border,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(s, style: const TextStyle(fontWeight: FontWeight.w600)),
                      if (selectedSlot == s)
                        const Icon(Icons.check_circle, color: FitFlowColors.accentLime),
                    ],
                  ),
                ),
              ),
            ),
            const Spacer(),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('PT session requested for $selectedSlot (Demo)')),
                );
              },
              child: const Text('Request PT Session (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

