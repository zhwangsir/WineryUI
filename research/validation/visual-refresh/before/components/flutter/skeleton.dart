import 'package:flutter/material.dart';
import 'winery_theme.dart';

enum WuiSkeletonVariant { text, title, circle }

/// 版面占位块：hairline 色 + 透明度脉动（800ms 反向循环，对齐 CSS 版节奏）。
class WuiSkeleton extends StatefulWidget {
  const WuiSkeleton({super.key, this.variant = WuiSkeletonVariant.text, this.width, this.height});

  final WuiSkeletonVariant variant;
  final double? width;
  final double? height;

  @override
  State<WuiSkeleton> createState() => _WuiSkeletonState();
}

class _WuiSkeletonState extends State<WuiSkeleton> with SingleTickerProviderStateMixin {
  late final AnimationController _controller =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 800))..repeat(reverse: true);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    late final Widget box;
    switch (widget.variant) {
      case WuiSkeletonVariant.circle:
        box = Container(
          width: widget.width ?? 40,
          height: widget.height ?? 40,
          decoration: const BoxDecoration(color: WineryColors.hairline, shape: BoxShape.circle),
        );
        break;
      case WuiSkeletonVariant.title:
        box = Container(
          width: widget.width ?? 240,
          height: widget.height ?? 28,
          color: WineryColors.hairline,
        );
        break;
      case WuiSkeletonVariant.text:
        box = Container(
          width: widget.width ?? double.infinity,
          height: widget.height ?? 14,
          color: WineryColors.hairline,
        );
        break;
    }
    return FadeTransition(
      opacity: Tween(begin: 0.55, end: 1.0).animate(_controller),
      child: box,
    );
  }
}
