import 'package:flutter/material.dart';
import '../data/member_repository.dart';
import '../services/fitflow_api_client.dart';
import '../theme/fitflow_theme.dart';
import '../widgets/fitflow_widgets.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 1300), () {
      if (mounted) {
        Navigator.pushReplacementNamed(context, '/onboarding');
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              height: 76,
              width: 76,
              decoration: BoxDecoration(
                color: FitFlowColors.accentLime,
                borderRadius: BorderRadius.circular(22),
              ),
              child: const Icon(Icons.bolt_rounded, size: 42, color: FitFlowColors.bgPrimary),
            ),
            const SizedBox(height: 18),
            const Text(
              'FitFlow',
              style: TextStyle(fontSize: 30, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 6),
            const Text(
              'Your Gym. Your Fitness. Your Flow.',
              style: TextStyle(color: FitFlowColors.textSecondary, fontSize: 13),
            ),
          ],
        ),
      ),
    );
  }
}

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  int page = 0;

  final slides = const [
    (
      title: 'Instant QR Gym Entry',
      desc: 'Walk in seamlessly with your dynamic digital membership card and live club occupancy.',
      icon: Icons.qr_code_2_rounded,
    ),
    (
      title: 'Workouts & Macro Nutrition',
      desc: 'Follow coach-assigned training splits, rest timers, food logging, and hydration targets.',
      icon: Icons.fitness_center_rounded,
    ),
    (
      title: 'Track Every Milestone',
      desc: 'Visualize attendance streaks, body measurements, classes, and PT sessions in one app.',
      icon: Icons.show_chart_rounded,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final current = slides[page];
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: () => Navigator.pushReplacementNamed(context, '/login'),
                  child: const Text('Skip', style: TextStyle(color: FitFlowColors.textSecondary)),
                ),
              ),
              Column(
                children: [
                  Container(
                    height: 120,
                    width: 120,
                    decoration: BoxDecoration(
                      color: FitFlowColors.accentLime.withValues(alpha: 0.14),
                      borderRadius: BorderRadius.circular(32),
                      border: Border.all(color: FitFlowColors.accentLime.withValues(alpha: 0.35)),
                    ),
                    child: Icon(current.icon, size: 56, color: FitFlowColors.accentLime),
                  ),
                  const SizedBox(height: 28),
                  Text(
                    current.title,
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    current.desc,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: FitFlowColors.textSecondary, height: 1.5),
                  ),
                ],
              ),
              Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(
                      slides.length,
                      (i) => Container(
                        margin: const EdgeInsets.symmetric(horizontal: 4),
                        height: 8,
                        width: page == i ? 24 : 8,
                        decoration: BoxDecoration(
                          color: page == i ? FitFlowColors.accentLime : FitFlowColors.border,
                          borderRadius: BorderRadius.circular(999),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: () {
                      if (page < slides.length - 1) {
                        setState(() => page++);
                      } else {
                        Navigator.pushReplacementNamed(context, '/login');
                      }
                    },
                    child: Text(page < slides.length - 1 ? 'Continue' : 'Get Started'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailCtrl = TextEditingController(text: 'alex.rivera@example.com');
  final _passwordCtrl = TextEditingController(text: 'FitFlow@Dev2026!');
  bool _loading = false;

  Future<void> _signInWithBackend() async {
    setState(() => _loading = true);
    try {
      await FitFlowMemberApiClient.instance.login(
        email: _emailCtrl.text,
        password: _passwordCtrl.text,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Signed in via FitFlow Backend API')),
      );
      Navigator.pushReplacementNamed(context, '/gym-select');
    } on FitFlowApiException catch (e) {
      if (!mounted) return;
      if (e.isNetworkError) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Backend offline — continuing in Demo Mode')),
        );
        Navigator.pushNamed(context, '/otp');
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.message)),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _sendOtp() async {
    setState(() => _loading = true);
    try {
      final res = await FitFlowMemberApiClient.instance.requestOtp(
        target: _emailCtrl.text,
      );
      if (!mounted) return;
      final preview = res['devOtpPreview'] as String?;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            preview != null
                ? 'OTP sent (dev preview: $preview)'
                : 'Verification code sent via FitFlow API',
          ),
        ),
      );
      Navigator.pushNamed(context, '/otp', arguments: {
        'target': _emailCtrl.text.trim(),
        if (preview != null) 'devOtp': preview,
      });
    } on FitFlowApiException catch (e) {
      if (!mounted) return;
      if (e.isNetworkError) {
        Navigator.pushNamed(context, '/otp');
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
            children: [
              const SizedBox(height: 24),
              const FitFlowBadge(label: 'Member Portal • API Connected'),
              const SizedBox(height: 14),
              const Text(
                'Sign in to FitFlow',
                style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 8),
              const Text(
                'Sign in with your member credentials or request an OTP code.',
                style: TextStyle(color: FitFlowColors.textSecondary),
              ),
              const SizedBox(height: 24),
              TextField(
                controller: _emailCtrl,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  labelText: 'Email Address',
                  prefixIcon: Icon(Icons.email_outlined),
                ),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _passwordCtrl,
                obscureText: true,
                decoration: const InputDecoration(
                  labelText: 'Password',
                  prefixIcon: Icon(Icons.lock_outline_rounded),
                ),
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: _loading ? null : _signInWithBackend,
                child: Text(_loading ? 'Connecting...' : 'Sign In'),
              ),
              const SizedBox(height: 10),
              OutlinedButton(
                onPressed: _loading ? null : _sendOtp,
                child: const Text('Send OTP Code'),
              ),
              const Spacer(),
              Center(
                child: TextButton(
                  onPressed: () => Navigator.pushReplacementNamed(context, '/home'),
                  child: const Text(
                    'Jump straight to Member Home (Demo)',
                    style: TextStyle(color: FitFlowColors.accentLime),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class OtpScreen extends StatefulWidget {
  const OtpScreen({super.key});

  @override
  State<OtpScreen> createState() => _OtpScreenState();
}

class _OtpScreenState extends State<OtpScreen> {
  final _otpCtrl = TextEditingController(text: '123456');
  bool _verifying = false;

  Future<void> _verifyOtp(String target) async {
    setState(() => _verifying = true);
    try {
      await FitFlowMemberApiClient.instance.verifyOtp(
        target: target,
        otp: _otpCtrl.text,
      );
      if (!mounted) return;
      Navigator.pushReplacementNamed(context, '/gym-select');
    } on FitFlowApiException catch (e) {
      if (!mounted) return;
      if (e.isNetworkError) {
        Navigator.pushReplacementNamed(context, '/gym-select');
      } else {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _verifying = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final args = ModalRoute.of(context)?.settings.arguments as Map<String, dynamic>?;
    final target = (args?['target'] as String?) ?? 'alex.rivera@example.com';
    final devOtp = args?['devOtp'] as String?;
    if (devOtp != null && _otpCtrl.text == '123456') {
      _otpCtrl.text = devOtp;
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Verify OTP')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Enter 6-digit code',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 8),
            Text(
              'Verification target: $target',
              style: const TextStyle(color: FitFlowColors.textSecondary),
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _otpCtrl,
              keyboardType: TextInputType.number,
              maxLength: 6,
              decoration: const InputDecoration(labelText: 'OTP Code'),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _verifying ? null : () => _verifyOtp(target),
              child: Text(_verifying ? 'Verifying...' : 'Verify & Continue'),
            ),
          ],
        ),
      ),
    );
  }
}

class GymSelectionScreen extends StatefulWidget {
  const GymSelectionScreen({super.key});

  @override
  State<GymSelectionScreen> createState() => _GymSelectionScreenState();
}

class _GymSelectionScreenState extends State<GymSelectionScreen> {
  int selected = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Select Home Branch')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Expanded(
              child: ListView.separated(
                itemCount: MemberMockRepository.availableGyms.length,
                separatorBuilder: (_, __) => const SizedBox(height: 12),
                itemBuilder: (context, idx) {
                  final gym = MemberMockRepository.availableGyms[idx];
                  final isSelected = selected == idx;
                  return FitFlowCard(
                    onTap: () => setState(() => selected = idx),
                    borderColor: isSelected ? FitFlowColors.accentLime : FitFlowColors.border,
                    child: Row(
                      children: [
                        Icon(
                          Icons.location_city_rounded,
                          color: isSelected ? FitFlowColors.accentLime : FitFlowColors.textSecondary,
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(gym, style: const TextStyle(fontWeight: FontWeight.w600)),
                        ),
                        if (isSelected)
                          const Icon(Icons.check_circle, color: FitFlowColors.accentLime),
                      ],
                    ),
                  );
                },
              ),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pushReplacementNamed(context, '/home'),
              child: const Text('Enter Member App'),
            ),
          ],
        ),
      ),
    );
  }
}

