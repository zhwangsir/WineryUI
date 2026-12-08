import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝线输入框：label 12px 大写石墨色；无框仅底部 1px 线，聚焦加深 200ms；hint/error 态。
class WuiTextField extends StatelessWidget {
  const WuiTextField({
    super.key,
    this.label,
    this.hint,
    this.error,
    this.controller,
    this.obscure = false,
    this.maxLines = 1,
  });

  final String? label;
  final String? hint;
  final String? error;
  final TextEditingController? controller;
  final bool obscure;
  final int maxLines;

  OutlineInputBorder _underline(Color color) => OutlineInputBorder(
        borderRadius: WineryShape.zero,
        borderSide: BorderSide(color: color, width: 1),
      );

  @override
  Widget build(BuildContext context) {
    final hasError = error != null;
    return TextField(
      controller: controller,
      obscureText: obscure,
      maxLines: maxLines,
      style: const TextStyle(fontSize: 16, height: 1.6, color: WineryColors.ink),
      decoration: InputDecoration(
        labelText: label?.toUpperCase(),
        labelStyle: const TextStyle(
          fontSize: WineryTypography.labelSize,
          letterSpacing: WineryTypography.labelTracking,
          fontWeight: FontWeight.w500,
          color: WineryColors.graphite,
        ),
        floatingLabelStyle: const TextStyle(
          fontSize: WineryTypography.labelSize,
          letterSpacing: WineryTypography.labelTracking,
          fontWeight: FontWeight.w500,
          color: WineryColors.ink,
        ),
        hintText: hint,
        hintStyle: const TextStyle(color: WineryColors.graphite),
        enabledBorder: _underline(WineryColors.hairline),
        focusedBorder: _underline(WineryColors.ink),
        errorBorder: _underline(WineryColors.error),
        focusedErrorBorder: _underline(WineryColors.error),
        disabledBorder: _underline(WineryColors.hairline),
        border: _underline(WineryColors.hairline),
        errorText: error,
        contentPadding: const EdgeInsets.symmetric(vertical: 12),
        isDense: true,
      ),
    );
  }
}

/// 与 WuiTextField 同配方的多行版。
class WuiTextarea extends StatelessWidget {
  const WuiTextarea({super.key, this.label, this.hint, this.error, this.controller, this.minLines = 3});

  final String? label;
  final String? hint;
  final String? error;
  final TextEditingController? controller;
  final int minLines;

  @override
  Widget build(BuildContext context) {
    return WuiTextField(
      label: label,
      hint: hint,
      error: error,
      controller: controller,
      maxLines: null, // 无限行，由 minLines 语义交给 KeyboardType 场景
    );
  }
}
