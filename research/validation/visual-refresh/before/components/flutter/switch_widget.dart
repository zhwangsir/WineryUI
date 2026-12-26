import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 直角轨道开关：40×20 轨道 + 14px 方钮；开 = 轨道墨黑填充、钮纸色右移（translateX 20px）160ms。
class WuiSwitch extends StatefulWidget {
  const WuiSwitch({super.key, this.label, this.value = false, this.onChanged, this.disabled = false});

  final String? label;
  final bool value;
  final ValueChanged<bool>? onChanged;
  final bool disabled;

  @override
  State<WuiSwitch> createState() => _WuiSwitchState();
}

class _WuiSwitchState extends State<WuiSwitch> {
  late bool _on = widget.value;
  final FocusNode _focusNode = FocusNode();

  @override
  void didUpdateWidget(covariant WuiSwitch oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value) _on = widget.value;
  }

  @override
  void dispose() {
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final hasFocus = _focusNode.hasFocus;
    final enabled = !widget.disabled && widget.onChanged != null;
    final duration = wineryDuration(context, WineryMotion.feedback);

    return Opacity(
      opacity: widget.disabled ? 0.5 : 1.0,
      child: Focus(
        focusNode: _focusNode,
        child: Container(
          decoration: BoxDecoration(
            border: hasFocus ? Border.all(color: WineryColors.ink, width: 2) : null,
          ),
          padding: hasFocus ? const EdgeInsets.all(2) : EdgeInsets.zero,
          child: Semantics(
            toggleButton: true,
            checked: _on,
            child: GestureDetector(
              onTap: enabled ? () => widget.onChanged!(!_on) : null,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AnimatedContainer(
                    duration: duration,
                    width: 40,
                    height: 20,
                    decoration: BoxDecoration(
                      color: _on ? WineryColors.ink : Colors.transparent,
                      border: Border.all(color: WineryColors.ink, width: 1),
                      borderRadius: WineryShape.zero,
                    ),
                    child: AnimatedAlign(
                      duration: duration,
                      alignment: _on ? Alignment.centerRight : Alignment.centerLeft,
                      child: Container(
                        width: 14,
                        height: 14,
                        margin: const EdgeInsets.symmetric(horizontal: 2),
                        color: _on ? WineryColors.paper : WineryColors.ink,
                      ),
                    ),
                  ),
                  if (widget.label != null) ...[
                    SizedBox(width: WinerySpacing.elementGap),
                    Text(widget.label!, style: TextStyle(fontSize: WineryTypography.labelSize, color: WineryColors.graphite)),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
