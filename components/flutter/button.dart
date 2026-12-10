import 'package:flutter/material.dart';
import 'winery_theme.dart';

enum WuiButtonVariant { solid, outline }

/// Contrast Lockup：墨黑填充纸色文字 / 反之为 outline；hover 互换（solid↔outline）。
/// 无障碍：Semantics button 角色 + enabled 状态 + label。
class WuiButton extends StatefulWidget {
  const WuiButton({
    super.key,
    required this.label,
    this.variant = WuiButtonVariant.solid,
    this.onPressed,
    this.disabled = false,
  });

  final String label;
  final WuiButtonVariant variant;
  final VoidCallback? onPressed;
  final bool disabled;

  @override
  State<WuiButton> createState() => _WuiButtonState();
}

class _WuiButtonState extends State<WuiButton> {
  bool _hover = false;

  @override
  Widget build(BuildContext context) {
    final solid = widget.variant == WuiButtonVariant.solid;
    // hover 反色：solid 悬停变 outline，outline 悬停变 solid
    final inverted = _hover && !widget.disabled;
    final filled = solid != inverted; // xor：异或即反色
    final enabled = !widget.disabled && widget.onPressed != null;
    final duration = wineryDuration(context, WineryMotion.feedback);

    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.label,
      child: MouseRegion(
        cursor: enabled ? SystemMouseCursors.click : SystemMouseCursors.basic,
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: GestureDetector(
          onTap: enabled ? widget.onPressed : null,
          child: AnimatedContainer(
            duration: duration,
            padding: EdgeInsets.symmetric(
              horizontal: WinerySpacing.baseUnit * 4,
              vertical: WinerySpacing.baseUnit * 2,
            ),
            decoration: BoxDecoration(
              color: filled ? WineryColors.ink : WineryColors.paper,
              border: Border.all(color: WineryColors.ink, width: 1),
              borderRadius: WineryShape.zero,
            ),
            child: Text(
              widget.label.toUpperCase(),
              style: TextStyle(
                fontSize: WineryTypography.labelSize,
                letterSpacing: WineryTypography.labelTracking,
                fontWeight: WineryFontWeight.label,
                color: filled ? WineryColors.paper : WineryColors.ink,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
