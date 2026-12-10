import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 引文：衬线斜体、左 2px 墨黑竖线、前置引号陈玫色 1.5 倍字号；可带 cite。
class WuiPullQuote extends StatelessWidget {
  const WuiPullQuote({super.key, required this.quote, this.cite});

  final String quote;
  final String? cite;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      header: true,
      child: Container(
        decoration: const BoxDecoration(
          border: Border(left: BorderSide(color: WineryColors.ink, width: 2)),
        ),
        padding: EdgeInsets.only(left: WinerySpacing.cardPadding, top: WinerySpacing.elementGap, bottom: WinerySpacing.elementGap),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              '\u201C',
              style: TextStyle(
                fontSize: WineryFontSize.subheading * WineryTypography.quoteScale,
                height: 0.8,
                color: WineryColors.mauve,
                fontFamily: WineryTypography.serif,
              ),
            ),
            Text(
              quote,
              style: TextStyle(
                fontSize: WineryFontSize.subheading,
                height: 1.4,
                fontStyle: FontStyle.italic,
                color: WineryColors.ink,
                fontFamily: WineryTypography.serif,
              ),
            ),
            if (cite != null) ...[
              SizedBox(height: WinerySpacing.baseUnit * 1.5),
              Text(
                '\u2014 $cite',
                style: TextStyle(fontSize: WineryTypography.labelSize, color: WineryColors.graphite),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
