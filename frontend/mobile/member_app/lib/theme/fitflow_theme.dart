import 'package:flutter/material.dart';

class FitFlowColors {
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
  static const Color error = Color(0xFFF06464);
  static const Color info = Color(0xFF65A8FF);
}

class FitFlowTheme {
  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: FitFlowColors.bgPrimary,
      colorScheme: const ColorScheme.dark(
        primary: FitFlowColors.accentLime,
        onPrimary: FitFlowColors.bgPrimary,
        secondary: FitFlowColors.accentSecondary,
        surface: FitFlowColors.bgCard,
        onSurface: FitFlowColors.textMain,
        error: FitFlowColors.error,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: FitFlowColors.bgPrimary,
        foregroundColor: FitFlowColors.textMain,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: FitFlowColors.bgCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: FitFlowColors.border),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: FitFlowColors.accentLime,
          foregroundColor: FitFlowColors.bgPrimary,
          minimumSize: const Size(double.infinity, 50),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: FitFlowColors.bgSecondary,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: FitFlowColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: FitFlowColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: FitFlowColors.accentLime, width: 1.5),
        ),
      ),
    );
  }
}

