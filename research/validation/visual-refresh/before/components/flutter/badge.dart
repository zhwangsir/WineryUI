import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 描边直角标签：1px border + 大写 0.2em；accent 变体陈玫色（面积纪律同引文：≤一屏 2%）。
class WuiBadge extends StatelessWidget {
  const WuiBadge({super.key, required this.label, this.accent = false});

  final String label;
  final bool accent;

  @override
  Widget build(BuildContext context) {
    final color = accent ? WineryColors.mauve : WineryColors.ink;
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: WinerySpacing.elementGap,
        vertical: WinerySpacing.elementGap * 0.5,
      ),
      decoration: BoxDecoration(
        border: Border.all(color: color, width: 1),
        borderRadius: WineryShape.zero,
      ),
      child: Text(
        label.toUpperCase(),
        style: TextStyle(
          fontSize: WineryTypography.labelSize,
          letterSpacing: WineryTypography.labelTracking,
          fontWeight: WineryFontWeight.label,
          color: color,
        ),
      ),
    );
  }
}
