import 'package:flutter/material.dart';
import '../data/member_repository.dart';
import '../models/member_models.dart';
import '../theme/fitflow_theme.dart';
import '../widgets/fitflow_widgets.dart';

class PaymentHistoryScreen extends StatelessWidget {
  const PaymentHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payment History')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: MemberMockRepository.invoices.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, idx) {
          final inv = MemberMockRepository.invoices[idx];
          return FitFlowCard(
            onTap: () => Navigator.pushNamed(context, '/invoice-preview', arguments: inv),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(inv.invoiceNumber, style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${inv.description} • ${inv.date}',
                        style: const TextStyle(fontSize: 12, color: FitFlowColors.textSecondary)),
                  ],
                ),
                Text('₹${inv.amount.toStringAsFixed(0)}',
                    style: const TextStyle(fontWeight: FontWeight.w800, color: FitFlowColors.accentLime)),
              ],
            ),
          );
        },
      ),
    );
  }
}

class InvoicePreviewScreen extends StatelessWidget {
  const InvoicePreviewScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final arg = ModalRoute.of(context)?.settings.arguments;
    final inv = arg is MemberInvoice ? arg : MemberMockRepository.invoices.first;

    return Scaffold(
      appBar: AppBar(title: Text('Invoice ${inv.invoiceNumber}')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: FitFlowCard(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const FitFlowBadge(label: 'Simulated Invoice Preview'),
              const SizedBox(height: 12),
              Text(inv.description, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
              Text('Date: ${inv.date}', style: const TextStyle(color: FitFlowColors.textSecondary)),
              const Divider(height: 28, color: FitFlowColors.border),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Total', style: TextStyle(fontWeight: FontWeight.w700)),
                  Text('₹${inv.amount.toStringAsFixed(2)}',
                      style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: FitFlowColors.accentLime)),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final items = [
      ('Class Reminder', 'Metcon Ignition HIIT starts at 05:30 PM today.'),
      ('Streak Milestone', 'You reached a 14-day training streak!'),
      ('Membership Active', 'Your All-Access Elite plan is active through Jan 2027.'),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: items.length,
        separatorBuilder: (_, __) => const SizedBox(height: 10),
        itemBuilder: (context, i) => FitFlowCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(items[i].$1, style: const TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 4),
              Text(items[i].$2, style: const TextStyle(color: FitFlowColors.textSecondary, fontSize: 13)),
            ],
          ),
        ),
      ),
    );
  }
}

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Club Support')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const TextField(
              maxLines: 4,
              decoration: InputDecoration(labelText: 'Describe your question for front desk (Demo)'),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Support note recorded (Frontend Demo)')),
                );
              },
              child: const Text('Send Message (Demo)'),
            ),
          ],
        ),
      ),
    );
  }
}

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool pushAlerts = true;
  bool metricUnits = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          FitFlowCard(
            child: SwitchListTile(
              value: pushAlerts,
              onChanged: (v) => setState(() => pushAlerts = v),
              title: const Text('Workout & Class Reminders'),
              activeThumbColor: FitFlowColors.accentLime,
            ),
          ),
          const SizedBox(height: 10),
          FitFlowCard(
            child: SwitchListTile(
              value: metricUnits,
              onChanged: (v) => setState(() => metricUnits = v),
              title: const Text('Use Metric Units (kg / cm)'),
              activeThumbColor: FitFlowColors.accentLime,
            ),
          ),
        ],
      ),
    );
  }
}

