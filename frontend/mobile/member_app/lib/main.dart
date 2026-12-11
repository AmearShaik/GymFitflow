import 'package:flutter/material.dart';
import 'screens/account_billing_screens.dart';
import 'screens/auth_flow_screens.dart';
import 'screens/home_access_screens.dart';
import 'screens/progress_booking_screens.dart';
import 'screens/workout_diet_screens.dart';
import 'theme/fitflow_theme.dart';

void main() {
  runApp(const FitFlowMemberApp());
}

class FitFlowMemberApp extends StatelessWidget {
  const FitFlowMemberApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'FitFlow Member',
      debugShowCheckedModeBanner: false,
      theme: FitFlowTheme.darkTheme,
      initialRoute: '/splash',
      routes: {
        '/splash': (_) => const SplashScreen(),
        '/onboarding': (_) => const OnboardingScreen(),
        '/login': (_) => const LoginScreen(),
        '/otp': (_) => const OtpScreen(),
        '/gym-select': (_) => const GymSelectionScreen(),
        '/home': (_) => const MemberShell(),
        '/profile': (_) => const ProfileScreen(),
        '/membership-details': (_) => const MembershipDetailsScreen(),
        '/card': (_) => const DigitalMembershipCardScreen(),
        '/qr': (_) => const DynamicQrScreen(),
        '/attendance': (_) => const AttendanceHistoryScreen(),
        '/occupancy': (_) => const LiveOccupancyScreen(),
        '/workout-details': (_) => const WorkoutDetailsScreen(),
        '/exercise-details': (_) => const ExerciseDetailsScreen(),
        '/exercise-timer': (_) => const ExerciseTimerScreen(),
        '/diet': (_) => const DietDashboardScreen(),
        '/food-log': (_) => const FoodLoggingScreen(),
        '/water': (_) => const WaterTrackingScreen(),
        '/measurements': (_) => const BodyMeasurementsScreen(),
        '/progress-photos': (_) => const ProgressPhotosScreen(),
        '/classes': (_) => const ClassScheduleScreen(),
        '/class-booking': (_) => const ClassBookingScreen(),
        '/pt-booking': (_) => const PtBookingScreen(),
        '/payments': (_) => const PaymentHistoryScreen(),
        '/invoice-preview': (_) => const InvoicePreviewScreen(),
        '/notifications': (_) => const NotificationsScreen(),
        '/support': (_) => const SupportScreen(),
        '/settings': (_) => const SettingsScreen(),
      },
    );
  }
}

class MemberShell extends StatefulWidget {
  const MemberShell({super.key});

  @override
  State<MemberShell> createState() => _MemberShellState();
}

class _MemberShellState extends State<MemberShell> {
  int _index = 0;

  final List<Widget> _tabs = const [
    MemberHomeScreen(),
    WorkoutDashboardScreen(),
    DietDashboardScreen(),
    FitnessProgressScreen(),
    ProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(child: _tabs[_index]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        backgroundColor: FitFlowColors.bgSecondary,
        indicatorColor: FitFlowColors.accentLime.withValues(alpha: 0.2),
        onDestinationSelected: (val) => setState(() => _index = val),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.fitness_center_rounded), label: 'Workout'),
          NavigationDestination(icon: Icon(Icons.restaurant_rounded), label: 'Diet'),
          NavigationDestination(icon: Icon(Icons.insights_rounded), label: 'Progress'),
          NavigationDestination(icon: Icon(Icons.person_rounded), label: 'Profile'),
        ],
      ),
    );
  }
}

