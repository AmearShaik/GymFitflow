import '../models/trainer_models.dart';

class TrainerMockRepository {
  static const List<AssignedClient> clients = [
    AssignedClient(
      id: 'mem-101',
      code: 'FF-1042',
      name: 'Alex Rivera',
      goal: 'Lean Muscle & Conditioning',
      progressPct: 0.78,
      nextSession: 'Today • 10:00 AM',
    ),
    AssignedClient(
      id: 'mem-102',
      code: 'FF-1048',
      name: 'Sofia Chen',
      goal: 'Strength & Mobility',
      progressPct: 0.64,
      nextSession: 'Today • 02:00 PM',
    ),
    AssignedClient(
      id: 'mem-105',
      code: 'FF-1069',
      name: 'Mateo Silva',
      goal: 'Athletic Power',
      progressPct: 0.52,
      nextSession: 'Tomorrow • 11:30 AM',
    ),
  ];

  static const List<PtAppointment> appointments = [
    PtAppointment(
      id: 'pt-1',
      clientName: 'Alex Rivera',
      clientCode: 'FF-1042',
      focus: 'Upper Push Hypertrophy',
      timeWindow: '10:00 AM – 11:00 AM',
      status: 'Upcoming',
    ),
    PtAppointment(
      id: 'pt-2',
      clientName: 'Sofia Chen',
      clientCode: 'FF-1048',
      focus: 'Barbell Squat & Hip Mobility',
      timeWindow: '02:00 PM – 03:00 PM',
      status: 'Scheduled',
    ),
    PtAppointment(
      id: 'pt-3',
      clientName: 'Mateo Silva',
      clientCode: 'FF-1069',
      focus: 'Power & Conditioning Assessment',
      timeWindow: 'Tomorrow • 11:30 AM',
      status: 'Confirmed',
    ),
  ];

  static const List<String> exercises = [
    'Barbell Back Squat • Legs',
    'Incline Dumbbell Press • Chest',
    'Weighted Pull-Ups • Back',
    'Kettlebell Swing • Conditioning',
    'Overhead Barbell Press • Shoulders',
  ];

  static const List<PayoutRecord> payouts = [
    PayoutRecord(month: 'November 2026', sessions: 54, amount: 39800, status: 'Paid (Demo)'),
    PayoutRecord(month: 'October 2026', sessions: 51, amount: 37500, status: 'Paid (Demo)'),
  ];
}

