import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// Underline 文字链接：12px 大写；下划线 hover 从 scaleX 0 → 1 展开 500ms emphasized。
class WuiTextLink extends StatefulWidget {
  const WuiTextLink({super.key, required this.label, this.onTap, this.accent = false, this.disabled = false});

  final String label;
  final VoidCallback? onTap;
  final bool accent;
  final bool disabled;

  @override
  State<WuiTextLink> createState() => _WuiTextLinkState();
}

class _WuiTextLinkState extends State<WuiTextLink> with SingleTickerProviderStateMixin {
  late final AnimationController _controller =
      AnimationController(duration: WineryMotion.underline, vsync: this);
  final FocusNode _focusNode = FocusNode();

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final color = widget.accent ? WineryColors.mauve : WineryColors.ink;
    final hasFocus = _focusNode.hasFocus;
    final enabled = !widget.disabled && widget.onTap != null;
    final reducedMotion = MediaQuery.disableAnimationsOf(context);

    return Opacity(
      opacity: widget.disabled ? 0.5 : 1.0,
      child: Focus(
        focusNode: _focusNode,
        child: Container(
          decoration: BoxDecoration(
            border: hasFocus ? Border.all(color: WineryColors.ink, width: 2) : null,
          ),
          padding: hasFocus ? const EdgeInsets.all(2) : EdgeInsets.zero,
          child: MouseRegion(
            onEnter: (_) { if (enabled && !reducedMotion) _controller.forward(); },
            onExit: (_) { if (enabled && !reducedMotion) _controller.reverse(); },
            child: GestureDetector(
              onTap: enabled ? widget.onTap : null,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    widget.label.toUpperCase(),
                    style: TextStyle(
                      fontSize: WineryTypography.labelSize,
                      letterSpacing: WineryTypography.labelTracking,
                      fontWeight: WineryFontWeight.label,
                      color: color,
                    ),
                  ),
                  SizedBox(height: WinerySpacing.elementGap * 0.5),
                  // 下划线展开：ScaleTransition 水平缩放 0 → 1
                  SizedBox(
                    height: 1,
                    child: reducedMotion
                        ? Container(color: color)
                        : ScaleTransition(
                            scale: _controller,
                            alignment: Alignment.centerLeft,
                            child: Container(color: color),
                          ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
