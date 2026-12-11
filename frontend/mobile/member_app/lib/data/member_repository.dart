import '../models/member_models.dart';

class MemberMockRepository {
  static const MemberProfile profile = MemberProfile(
    id: 'mem-101',
    memberCode: 'FF-1042',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    gymName: 'Apex Iron Athletics',
    branchName: 'Downtown Flagship',
    planName: 'All-Access Elite',
    validUntil: 'Jan 14, 2027',
    streakDays: 14,
    totalVisits: 128,
    weightKg: 78.4,
    bodyFatPct: 14.2,
  );

  static const List<String> availableGyms = [
    'Apex Iron Athletics — Downtown Flagship',
    'Apex Iron Athletics — North Domain Club',
    'Apex Iron Athletics — HSR Layout Studio',
  ];

  static const List<WorkoutExercise> todayExercises = [
    WorkoutExercise(
      id: 'ex-1',
      name: 'Incline Dumbbell Press',
      muscleGroup: 'Upper Chest',
      sets: 4,
      reps: '10 reps',
      load: '30 kg',
      completed: true,
    ),
    WorkoutExercise(
      id: 'ex-2',
      name: 'Overhead Barbell Press',
      muscleGroup: 'Shoulders',
      sets: 3,
      reps: '8 reps',
      load: '50 kg',
      completed: true,
    ),
    WorkoutExercise(
      id: 'ex-3',
      name: 'Weighted Dips',
      muscleGroup: 'Chest & Triceps',
      sets: 3,
      reps: '12 reps',
      load: '+10 kg',
      completed: false,
    ),
    WorkoutExercise(
      id: 'ex-4',
      name: 'Cable Lateral Raise',
      muscleGroup: 'Lateral Delts',
      sets: 3,
      reps: '15 reps',
      load: '12 kg',
      completed: false,
    ),
  ];

  static const List<MealEntry> initialMeals = [
    MealEntry(
      id: 'm-1',
      title: 'Oats, Egg Whites & Blueberries',
      timeLabel: 'Breakfast • 07:30 AM',
      calories: 560,
      proteinGrams: 42,
    ),
    MealEntry(
      id: 'm-2',
      title: 'Grilled Chicken, Jasmine Rice & Greens',
      timeLabel: 'Lunch • 12:45 PM',
      calories: 720,
      proteinGrams: 58,
    ),
    MealEntry(
      id: 'm-3',
      title: 'Whey Isolate & Banana Shake',
      timeLabel: 'Post-Workout • 04:15 PM',
      calories: 310,
      proteinGrams: 32,
    ),
  ];

  static const List<GymClassItem> classes = [
    GymClassItem(
      id: 'cls-1',
      title: 'Metcon Ignition HIIT',
      coach: 'Coach Aria Patel',
      timeLabel: 'Today • 05:30 PM',
      studio: 'Turf Arena A',
      spotsLeft: 3,
      booked: true,
    ),
    GymClassItem(
      id: 'cls-2',
      title: 'Barbell Foundations',
      coach: 'Coach Maya Vance',
      timeLabel: 'Today • 06:30 PM',
      studio: 'Strength Floor',
      spotsLeft: 2,
    ),
    GymClassItem(
      id: 'cls-3',
      title: 'Athletic Mobility Flow',
      coach: 'Coach Devon Tate',
      timeLabel: 'Tomorrow • 07:30 AM',
      studio: 'Mind & Body Loft',
      spotsLeft: 8,
    ),
  ];

  static const List<MemberInvoice> invoices = [
    MemberInvoice(
      invoiceNumber: 'INV-2026-8841',
      description: 'All-Access Elite — Monthly Renewal (Demo)',
      date: 'Dec 11, 2026',
      amount: 3499.0,
      status: 'Paid',
    ),
    MemberInvoice(
      invoiceNumber: 'INV-2026-8120',
      description: 'All-Access Elite — Monthly Renewal (Demo)',
      date: 'Nov 11, 2026',
      amount: 3499.0,
      status: 'Paid',
    ),
  ];

  static const List<String> attendanceLogs = [
    'Today • 07:42 AM — Downtown Flagship (QR Pass)',
    'Dec 09 • 06:15 PM — Downtown Flagship (QR Pass)',
    'Dec 07 • 08:05 AM — North Domain Club (QR Pass)',
    'Dec 05 • 05:50 PM — Downtown Flagship (Reception)',
  ];
}

