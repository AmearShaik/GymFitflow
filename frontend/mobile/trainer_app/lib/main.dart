import 'package:flutter/material.dart';
import 'screens/trainer_core_screens.dart';
import 'screens/trainer_ops_screens.dart';
import 'theme/trainer_theme.dart';

void main() {
  runApp(const FitFlowTrainerApp());
}

class FitFlowTrainerApp extends StatelessWidget {
  const FitFlowTrainerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FitFlow Trainer',
      debugShowCheckedModeBanner: false,
      theme: TrainerTheme.darkTheme,
      initialRoute: '/login',
      routes: {
        '/login': (_) => const TrainerLoginScreen(),
        '/dashboard': (_) => const TrainerShell(),
        '/member-profile': (_) => const TrainerMemberProfileScreen(),
        '/workout-builder': (_) => const WorkoutPlanBuilderScreen(),
        '/exercises': (_) => const ExerciseLibraryScreen(),
        '/diet-builder': (_) => const DietPlanBuilderScreen(),
        '/schedule': (_) => const PtScheduleScreen(),
        '/session-details': (_) => const SessionDetailsScreen(),
        '/verify-member': (_) => const MemberVerificationScreen(),
        '/start-session': (_) => const StartSessionScreen(),
        '/complete-session': (_) => const CompleteSessionScreen(),
        '/progress-tracking': (_) => const TrainerProgressTrackingScreen(),
        '/commissions': (_) => const TrainerCommissionsScreen(),
        '/payouts': (_) => const PayoutHistoryScreen(),
        '/notifications': (_) => const TrainerNotificationsScreen(),
        '/settings': (_) => const TrainerSettingsScreen(),
      },
    );
  }
}

class TrainerShell extends StatefulWidget {
  const TrainerShell({super.key});

  @override
  State<TrainerShell> createState() => _TrainerShellState();
}

class _TrainerShellState extends State<TrainerShell> {
  int _index = 0;

  final List<Widget> _tabs = const [
    TrainerDashboardScreen(),
    TrainerMemberListScreen(),
    PtScheduleScreen(),
    TrainerProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(child: _tabs[_index]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        backgroundColor: TrainerColors.bgSecondary,
        indicatorColor: TrainerColors.accentLime.withValues(alpha: 0.2),
        onDestinationSelected: (val) => setState(() => _index = val),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_rounded), label: 'Dashboard'),
          NavigationDestination(icon: Icon(Icons.people_alt_rounded), label: 'Clients'),
          NavigationDestination(icon: Icon(Icons.calendar_month_rounded), label: 'Schedule'),
          NavigationDestination(icon: Icon(Icons.person_rounded), label: 'Profile'),
        ],
      ),
    );
  }
}

