class MemberProfile {
  final String id;
  final String memberCode;
  final String name;
  final String email;
  final String gymName;
  final String branchName;
  final String planName;
  final String validUntil;
  final int streakDays;
  final int totalVisits;
  final double weightKg;
  final double bodyFatPct;

  const MemberProfile({
    required this.id,
    required this.memberCode,
    required this.name,
    required this.email,
    required this.gymName,
    required this.branchName,
    required this.planName,
    required this.validUntil,
    required this.streakDays,
    required this.totalVisits,
    required this.weightKg,
    required this.bodyFatPct,
  });
}

class WorkoutExercise {
  final String id;
  final String name;
  final String muscleGroup;
  final int sets;
  final String reps;
  final String load;
  final bool completed;

  const WorkoutExercise({
    required this.id,
    required this.name,
    required this.muscleGroup,
    required this.sets,
    required this.reps,
    required this.load,
    this.completed = false,
  });
}

class MealEntry {
  final String id;
  final String title;
  final String timeLabel;
  final int calories;
  final int proteinGrams;

  const MealEntry({
    required this.id,
    required this.title,
    required this.timeLabel,
    required this.calories,
    required this.proteinGrams,
  });
}

class GymClassItem {
  final String id;
  final String title;
  final String coach;
  final String timeLabel;
  final String studio;
  final int spotsLeft;
  final bool booked;

  const GymClassItem({
    required this.id,
    required this.title,
    required this.coach,
    required this.timeLabel,
    required this.studio,
    required this.spotsLeft,
    this.booked = false,
  });
}

class MemberInvoice {
  final String invoiceNumber;
  final String description;
  final String date;
  final double amount;
  final String status;

  const MemberInvoice({
    required this.invoiceNumber,
    required this.description,
    required this.date,
    required this.amount,
    required this.status,
  });
}

