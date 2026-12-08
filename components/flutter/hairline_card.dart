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
    return MouseRegion(
      onEnter: (_) => setState(() => _hover = true),
      onExit: (_) => setState(() => _hover = false),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AnimatedContainer(
            duration: WineryMotion.surface,
            height: 1,
            color: _hover ? WineryColors.hairlineHover : WineryColors.hairline,
          ),
          if (widget.imageUrl != null)
            ClipRect(
              child: AnimatedScale(
                duration: WineryMotion.media,
                scale: _hover ? 1.02 : 1.0,
                alignment: Alignment.center,
                child: Image.network(widget.imageUrl!, semanticLabel: widget.imageAlt),
              ),
            ),
          Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  widget.title,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w600,
                    color: WineryColors.ink,
                    fontFamily: WineryTypography.serif,
                  ),
                ),
                if (widget.child != null) ...[
                  const SizedBox(height: 8),
                  widget.child!,
                ],
                if (widget.meta != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    widget.meta!,
                    style: const TextStyle(fontSize: 12, color: WineryColors.graphite),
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
