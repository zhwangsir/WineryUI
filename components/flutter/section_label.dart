import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 栏目标签：前置 24px 墨黑横线（距 12px）+ 12px 全大写石墨色文字。
class WuiSectionLabel extends StatelessWidget {
  const WuiSectionLabel({super.key, required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(width: 24, height: 1, color: WineryColors.ink),
        const SizedBox(width: 12),
        Text(
          text.toUpperCase(),
          style: const TextStyle(
            fontSize: WineryTypography.labelSize,
            letterSpacing: WineryTypography.labelTracking,
            fontWeight: FontWeight.w500,
            color: WineryColors.graphite,
          ),
        ),
      ],
    );
  }
}
