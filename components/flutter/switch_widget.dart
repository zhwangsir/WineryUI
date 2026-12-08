import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 直角轨道开关：40×20 轨道 + 14px 方钮；开 = 轨道墨黑填充、钮纸色右移（translateX 20px）160ms。
class WuiSwitch extends StatefulWidget {
  const WuiSwitch({super.key, this.label, this.value = false, this.onChanged});

  final String? label;
  final bool value;
  final ValueChanged<bool>? onChanged;

  @override
  State<WuiSwitch> createState() => _WuiSwitchState();
}

class _WuiSwitchState extends State<WuiSwitch> {
  late bool _on = widget.value;

  @override
  void didUpdateWidget(covariant WuiSwitch oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value) _on = widget.value;
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: widget.onChanged == null ? null : () => widget.onChanged!(!_on),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: WineryMotion.feedback,
            width: 40,
            height: 20,
            color: _on ? WineryColors.ink : WineryColors.paper,
            decoration: BoxDecoration(
              color: _on ? WineryColors.ink : Colors.transparent,
              border: Border.all(color: WineryColors.ink, width: 1),
              borderRadius: WineryShape.zero,
            ),
            child: AnimatedAlign(
              duration: WineryMotion.feedback,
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
            const SizedBox(width: 8),
            Text(widget.label!, style: const TextStyle(fontSize: 14, color: WineryColors.ink)),
          ],
        ],
      ),
    );
  }
}
