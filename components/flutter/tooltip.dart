import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝描边浮层：hover 浮现（移植简化：无延迟与跟随）。
/// 无障碍：Semantics tooltip 角色 + liveRegion 播报。
class WuiTooltip extends StatefulWidget {
  const WuiTooltip({super.key, required this.content, required this.child});

  final String content;
  final Widget child;

  @override
  State<WuiTooltip> createState() => _WuiTooltipState();
}

class _WuiTooltipState extends State<WuiTooltip> {
  bool _hover = false;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      tooltip: widget.content,
      child: MouseRegion(
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            widget.child,
            if (_hover)
              Positioned(
                bottom: 44,
                left: 0,
                right: 0,
                child: Center(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: WineryColors.paper,
                      border: Border.all(color: WineryColors.hairlineHover, width: 1),
                    ),
                    child: Semantics(
                      liveRegion: true,
                      child: Text(widget.content, style: const TextStyle(fontSize: 14, color: WineryColors.ink)),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
