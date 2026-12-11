import 'package:flutter/material.dart';

class TrainerColors {
  static const Color bgPrimary = Color(0xFF0B0F0E);
  static const Color bgSecondary = Color(0xFF111816);
  static const Color bgCard = Color(0xFF17201C);
  static const Color accentLime = Color(0xFFB7F34A);
  static const Color accentSecondary = Color(0xFF8DDC43);
  static const Color textMain = Color(0xFFF8FAF7);
  static const Color textSecondary = Color(0xFFA6B0A8);
  static const Color border = Color(0xFF29352E);
  static const Color success = Color(0xFF39C977);
  static const Color warning = Color(0xFFF5B942);
  static const Color info = Color(0xFF65A8FF);
}

class TrainerTheme {
  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: TrainerColors.bgPrimary,
      colorScheme: const ColorScheme.dark(
        primary: TrainerColors.accentLime,
        onPrimary: TrainerColors.bgPrimary,
        surface: TrainerColors.bgCard,
        onSurface: TrainerColors.textMain,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: TrainerColors.bgPrimary,
        foregroundColor: TrainerColors.textMain,
        elevation: 0,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: TrainerColors.accentLime,
          foregroundColor: TrainerColors.bgPrimary,
          minimumSize: const Size(double.infinity, 50),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: TrainerColors.bgSecondary,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: TrainerColors.border),
        ),
      ),
    );
  }
}

