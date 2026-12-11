import 'dart:async';
import 'package:flutter/material.dart';
import '../data/member_repository.dart';
import '../models/member_models.dart';
import '../theme/fitflow_theme.dart';
import '../widgets/fitflow_widgets.dart';

class WorkoutDashboardScreen extends StatelessWidget {
  const WorkoutDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Workout Dashboard', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 6),
        const Text('Assigned by Coach Maya Vance • Hypertrophy Upper/Lower',
            style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 13)),
        const SizedBox(height: 16),
        FitFlowCard(
          onTap: () => Navigator.pushNamed(context, '/workout-details'),
          borderColor: FitFlowColors.accentLime.withValues(alpha: 0.4),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  FitFlowBadge(label: 'Today • Push & Strength'),
                  SizedBox(height: 8),
                  Text('4 Exercises • Est. 45 min', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                ],
              ),
              Icon(Icons.play_circle_fill_rounded, color: FitFlowColors.accentLime, size: 38),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const SectionHeader(title: 'Exercise Checklist'),
        const SizedBox(height: 8),
        ...MemberMockRepository.todayExercises.map(
          (ex) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: FitFlowCard(
              onTap: () => Navigator.pushNamed(context, '/exercise-details', arguments: ex),
              child: Row(
                children: [
                  Icon(
                    ex.completed ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                    color: ex.completed ? FitFlowColors.accentLime : FitFlowColors.textSecondary,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(ex.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text('${ex.sets} sets × ${ex.reps} • ${ex.load}',
                            style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                      ],
                    ),
                  ),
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

class WorkoutDetailsScreen extends StatelessWidget {
  const WorkoutDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Workout Details')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const FitFlowCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                FitFlowBadge(label: 'Day 3 • Upper Push'),
                SizedBox(height: 10),
                Text('Hypertrophy Upper/Lower Split', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                SizedBox(height: 6),
                Text('Focus on controlled 3-second eccentric tempo and 90-second rest between working sets.',
                    style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 13)),
              ],
            ),
          ),
          const SizedBox(height: 14),
          ...MemberMockRepository.todayExercises.map(
            (ex) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: FitFlowCard(
                onTap: () => Navigator.pushNamed(context, '/exercise-details', arguments: ex),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(ex.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                        Text('${ex.muscleGroup} • ${ex.sets} × ${ex.reps}',
                            style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                      ],
                    ),
                    const Icon(Icons.timer_outlined, color: FitFlowColors.accentLime),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class ExerciseDetailsScreen extends StatelessWidget {
  const ExerciseDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final arg = ModalRoute.of(context)?.settings.arguments;
    final ex = arg is WorkoutExercise ? arg : MemberMockRepository.todayExercises.first;

    return Scaffold(
      appBar: AppBar(title: Text(ex.name)),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            FitFlowCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  FitFlowBadge(label: ex.muscleGroup),
                  const SizedBox(height: 12),
                  Text('${ex.sets} Sets × ${ex.reps}', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                  Text('Target Load: ${ex.load}', style: const TextStyle(color: FitFlowColors.textSecondary)),
                  const SizedBox(height: 14),
                  const Text('Keep your shoulder blades retracted, brace your core, and drive smoothly through full range of motion.',
                      style: TextStyle(color: FitFlowColors.textSecondary, height: 1.5)),
                ],
              ),
            ),
            const Spacer(),
            ElevatedButton.icon(
              onPressed: () => Navigator.pushNamed(context, '/exercise-timer'),
              icon: const Icon(Icons.timer_rounded),
              label: const Text('Open Rest & Set Timer'),
            ),
          ],
        ),
      ),
    );
  }
}

class ExerciseTimerScreen extends StatefulWidget {
  const ExerciseTimerScreen({super.key});

  @override
  State<ExerciseTimerScreen> createState() => _ExerciseTimerScreenState();
}

class _ExerciseTimerScreenState extends State<ExerciseTimerScreen> {
  int seconds = 60;
  Timer? _timer;
  bool running = false;

  void _toggle() {
    if (running) {
      _timer?.cancel();
      setState(() => running = false);
      return;
    }
    setState(() => running = true);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (seconds <= 1) {
        t.cancel();
        setState(() {
          seconds = 0;
          running = false;
        });
      } else {
        setState(() => seconds--);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Exercise Rest Timer')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              height: 200,
              width: 200,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(color: FitFlowColors.accentLime, width: 6),
                color: FitFlowColors.bgCard,
              ),
              alignment: Alignment.center,
              child: Text(
                '${seconds}s',
                style: const TextStyle(fontSize: 48, fontWeight: FontWeight.w900, color: FitFlowColors.accentLime),
              ),
            ),
            const SizedBox(height: 28),
            ElevatedButton(
              onPressed: _toggle,
              child: Text(running ? 'Pause Timer' : 'Start Timer'),
            ),
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: () {
                _timer?.cancel();
                setState(() {
                  running = false;
                  seconds = 60;
                });
              },
              child: const Text('Reset 60s'),
            ),
          ],
        ),
      ),
    );
  }
}

class DietDashboardScreen extends StatefulWidget {
  const DietDashboardScreen({super.key});

  @override
  State<DietDashboardScreen> createState() => _DietDashboardScreenState();
}

class _DietDashboardScreenState extends State<DietDashboardScreen> {
  final List<MealEntry> meals = List.of(MemberMockRepository.initialMeals);

  @override
  Widget build(BuildContext context) {
    final totalCal = meals.fold<int>(0, (sum, m) => sum + m.calories);
    final totalPro = meals.fold<int>(0, (sum, m) => sum + m.proteinGrams);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Diet & Nutrition'),
        actions: [
          IconButton(
            onPressed: () => Navigator.pushNamed(context, '/water'),
            icon: const Icon(Icons.water_drop_outlined, color: FitFlowColors.info),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          FitFlowCard(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                Column(
                  children: [
                    const Text('Calories', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
                    Text('$totalCal / 2400', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                  ],
                ),
                Column(
                  children: [
                    const Text('Protein', style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 12)),
                    Text('${totalPro}g / 185g',
                        style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: FitFlowColors.accentLime)),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          SectionHeader(
            title: "Today's Meals",
            actionLabel: '+ Log Food',
            onAction: () async {
              final added = await Navigator.pushNamed(context, '/food-log');
              if (added is MealEntry) {
                setState(() => meals.add(added));
              }
            },
          ),
          const SizedBox(height: 8),
          ...meals.map(
            (m) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: FitFlowCard(
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(m.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                          Text(m.timeLabel, style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                        ],
                      ),
                    ),
                    Text('${m.calories} kcal', style: const TextStyle(fontWeight: FontWeight.w700, color: FitFlowColors.accentLime)),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class FoodLoggingScreen extends StatefulWidget {
  const FoodLoggingScreen({super.key});

  @override
  State<FoodLoggingScreen> createState() => _FoodLoggingScreenState();
}

class _FoodLoggingScreenState extends State<FoodLoggingScreen> {
  final _nameCtrl = TextEditingController();
  final _calCtrl = TextEditingController(text: '450');
  final _proCtrl = TextEditingController(text: '35');

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Log Meal (Demo)')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Meal / Food Name')),
            const SizedBox(height: 14),
            TextField(controller: _calCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Calories (kcal)')),
            const SizedBox(height: 14),
            TextField(controller: _proCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Protein (g)')),
            const SizedBox(height: 22),
            ElevatedButton(
              onPressed: () {
                final entry = MealEntry(
                  id: DateTime.now().millisecondsSinceEpoch.toString(),
                  title: _nameCtrl.text.trim().isEmpty ? 'Custom Snack' : _nameCtrl.text.trim(),
                  timeLabel: 'Logged Today',
                  calories: int.tryParse(_calCtrl.text) ?? 350,
                  proteinGrams: int.tryParse(_proCtrl.text) ?? 25,
                );
                Navigator.pop(context, entry);
              },
              child: const Text('Save Meal Entry'),
            ),
          ],
        ),
      ),
    );
  }
}

class WaterTrackingScreen extends StatefulWidget {
  const WaterTrackingScreen({super.key});

  @override
  State<WaterTrackingScreen> createState() => _WaterTrackingScreenState();
}

class _WaterTrackingScreenState extends State<WaterTrackingScreen> {
  int ml = 2250;
  final int goalMl = 3000;

  @override
  Widget build(BuildContext context) {
    final pct = (ml / goalMl).clamp(0.0, 1.0);
    return Scaffold(
      appBar: AppBar(title: const Text('Water Tracking')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.water_drop_rounded, size: 64, color: FitFlowColors.info),
            const SizedBox(height: 16),
            Text('${(ml / 1000).toStringAsFixed(2)} L / 3.00 L',
                style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
            const SizedBox(height: 14),
            LinearProgressIndicator(
              value: pct,
              minHeight: 12,
              backgroundColor: FitFlowColors.bgCard,
              color: FitFlowColors.info,
            ),
            const SizedBox(height: 28),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => setState(() => ml = (ml - 250).clamp(0, 6000)),
                    child: const Text('-250 ml'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () => setState(() => ml = (ml + 250).clamp(0, 6000)),
                    child: const Text('+250 ml'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

