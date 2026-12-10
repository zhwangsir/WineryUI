import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝线卡片：顶部 1px 线（hover /10 → /40）；图片 hover 1 → 1.02 慢速放大 600ms。
class WuiHairlineCard extends StatefulWidget {
  const WuiHairlineCard({
    super.key,
    required this.title,
    this.child,
    this.meta,
    this.imageUrl,
    this.imageAlt = '',
  });

  final String title;
  final Widget? child;
  final String? meta;
  final String? imageUrl;
  final String imageAlt;

  @override
  State<WuiHairlineCard> createState() => _WuiHairlineCardState();
}

class _WuiHairlineCardState extends State<WuiHairlineCard> {
  bool _hover = false;

  @override
  Widget build(BuildContext context) {
    final surfaceDuration = wineryDuration(context, WineryMotion.surface);
    final mediaDuration = wineryDuration(context, WineryMotion.media);

    return MouseRegion(
      onEnter: (_) => setState(() => _hover = true),
      onExit: (_) => setState(() => _hover = false),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AnimatedContainer(
            duration: surfaceDuration,
            height: 1,
            color: _hover ? WineryColors.hairlineHover : WineryColors.hairline,
          ),
          if (widget.imageUrl != null)
            ClipRect(
              child: AnimatedScale(
                duration: mediaDuration,
                scale: _hover ? 1.02 : 1.0,
                alignment: Alignment.center,
                child: Image.network(widget.imageUrl!, semanticLabel: widget.imageAlt),
              ),
            ),
          Padding(
            padding: const EdgeInsets.all(WinerySpacing.cardPadding),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  widget.title,
                  style: TextStyle(
                    fontSize: WineryFontSize.subheading,
                    fontWeight: WineryFontWeight.subheading,
                    color: WineryColors.ink,
                    fontFamily: WineryTypography.serif,
                  ),
                ),
                if (widget.child != null) ...[
                  SizedBox(height: WinerySpacing.elementGap),
                  widget.child!,
                ],
                if (widget.meta != null) ...[
                  SizedBox(height: WinerySpacing.baseUnit * 1.5),
                  Text(
                    widget.meta!,
                    style: TextStyle(fontSize: WineryTypography.labelSize, color: WineryColors.graphite),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
