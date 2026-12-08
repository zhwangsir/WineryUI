import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 引文：衬线斜体、左 2px 墨黑竖线、前置引号陈玫色 1.5 倍字号；可带 cite。
class WuiPullQuote extends StatelessWidget {
  const WuiPullQuote({super.key, required this.quote, this.cite});

  final String quote;
  final String? cite;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        border: Border(left: BorderSide(color: WineryColors.ink, width: 2)),
      ),
      padding: const EdgeInsets.only(left: 24, top: 8, bottom: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            '\u201C',
            style: TextStyle(
              fontSize: 28 * WineryTypography.quoteScale,
              height: 0.8,
              color: WineryColors.mauve,
              fontFamily: WineryTypography.serif,
            ),
          ),
          Text(
            quote,
            style: TextStyle(
              fontSize: 28,
              height: 1.4,
              fontStyle: FontStyle.italic,
              color: WineryColors.ink,
              fontFamily: WineryTypography.serif,
            ),
          ),
          if (cite != null) ...[
            const SizedBox(height: 12),
            Text(
              '\u2014 $cite',
              style: const TextStyle(fontSize: 12, color: WineryColors.graphite),
            ),
          ],
        ],
      ),
    );
  }
}
