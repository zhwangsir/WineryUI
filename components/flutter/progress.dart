import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝轨道 + 墨黑填充。label / showValue 可选。
class WuiProgress extends StatelessWidget {
  const WuiProgress({super.key, required this.value, this.max = 100, this.label, this.showValue = false});

  final double value;
  final double max;
  final String? label;
  final bool showValue;

  @override
  Widget build(BuildContext context) {
    final double pct = (value / max).clamp(0.0, 1.0);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (label != null || showValue)
          Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                if (label != null)
                  Text(
                    label!,
                    style: TextStyle(
                      fontSize: WineryTypography.labelSize,
                      letterSpacing: WineryTypography.labelTracking,
                      fontWeight: FontWeight.w500,
                      color: WineryColors.graphite,
                    ),
                  ),
                if (showValue)
                  Text((pct * 100).round().toString() + '%', style: const TextStyle(fontSize: 12, color: WineryColors.ink)),
              ],
            ),
          ),
        Container(
          height: 4,
          color: WineryColors.hairline,
          child: Align(
            alignment: Alignment.centerLeft,
            child: FractionallySizedBox(
              widthFactor: pct,
              child: Container(height: 4, color: WineryColors.ink),
            ),
          ),
        ),
      ],
    );
  }
}
