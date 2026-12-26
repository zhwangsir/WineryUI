import 'package:flutter/material.dart';
import 'winery_theme.dart';

enum WuiAlertVariant { info, success, warning, danger }

/// 提示条：发丝边框 + 2px 色条。色条取 WinerySemantic（editorial.json 语义色镜像）。
class WuiAlert extends StatelessWidget {
  const WuiAlert({super.key, this.title, this.description, this.variant = WuiAlertVariant.info});

  final String? title;
  final String? description;
  final WuiAlertVariant variant;

  @override
  Widget build(BuildContext context) {
    final Color accent = switch (variant) {
      WuiAlertVariant.info => WineryColors.mauve,
      WuiAlertVariant.success => WinerySemantic.success,
      WuiAlertVariant.warning => WinerySemantic.warning,
      WuiAlertVariant.danger => WinerySemantic.danger,
    };
    return Container(
      decoration: BoxDecoration(
        color: WineryColors.paper,
        border: Border(
          top: BorderSide(color: WineryColors.hairline, width: 1),
          bottom: BorderSide(color: WineryColors.hairline, width: 1),
          right: BorderSide(color: WineryColors.hairline, width: 1),
          left: BorderSide(color: accent, width: 2),
        ),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (title != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Text(
                title!,
                style: TextStyle(
                  fontSize: WineryTypography.labelSize,
                  letterSpacing: WineryTypography.labelTracking,
                  fontWeight: FontWeight.w500,
                  color: WineryColors.ink,
                  fontFamily: WineryTypography.sans,
                ),
              ),
            ),
          if (description != null)
            Text(description!, style: const TextStyle(fontSize: 14, height: 1.65, color: WineryColors.graphite)),
        ],
      ),
    );
  }
}
