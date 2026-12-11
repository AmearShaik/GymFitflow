class AssignedClient {
  final String id;
  final String code;
  final String name;
  final String goal;
  final double progressPct;
  final String nextSession;

  const AssignedClient({
    required this.id,
    required this.code,
    required this.name,
    required this.goal,
    required this.progressPct,
    required this.nextSession,
  });
}

class PtAppointment {
  final String id;
  final String clientName;
  final String clientCode;
  final String focus;
  final String timeWindow;
  final String status;

  const PtAppointment({
    required this.id,
    required this.clientName,
    required this.clientCode,
    required this.focus,
    required this.timeWindow,
    required this.status,
  });
}

class PayoutRecord {
  final String month;
  final int sessions;
  final double amount;
  final String status;

  const PayoutRecord({
    required this.month,
    required this.sessions,
    required this.amount,
    required this.status,
  });
}

