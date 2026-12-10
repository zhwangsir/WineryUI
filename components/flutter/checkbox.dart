import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 直角方框勾选：16px；勾选 = 墨黑填充 + 纸色对勾。原生 input 的 :checked 对应 checked 状态。
class WuiCheckbox extends StatefulWidget {
  const WuiCheckbox({super.key, this.label, this.checked = false, this.onChanged, this.disabled = false});

  final String? label;
  final bool checked;
  final ValueChanged<bool>? onChanged;
  final bool disabled;

  @override
  State<WuiCheckbox> createState() => _WuiCheckboxState();
}

class _WuiCheckboxState extends State<WuiCheckbox> {
  late bool _checked = widget.checked;
  final FocusNode _focusNode = FocusNode();

  @override
  void didUpdateWidget(covariant WuiCheckbox oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.checked != widget.checked) _checked = widget.checked;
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
    final duration = wineryDuration(context, WineryMotion.status);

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
            checked: _checked,
            child: GestureDetector(
              onTap: enabled ? () => widget.onChanged!(!_checked) : null,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AnimatedContainer(
                    duration: duration,
                    width: 16,
                    height: 16,
                    decoration: BoxDecoration(
                      color: _checked ? WineryColors.ink : Colors.transparent,
                      border: Border.all(color: WineryColors.ink, width: 1),
                      borderRadius: WineryShape.zero,
                    ),
                    child: _checked
                        ? const CustomPaint(painter: _CheckPainter(), size: Size(16, 16))
                        : null,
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

/// 纸色对勾：双 border 旋转 45° 的经典画法。
class _CheckPainter extends CustomPainter {
  const _CheckPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = WineryColors.paper
      ..strokeWidth = 2
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.square;
    final path = Path()
      ..moveTo(size.width * 0.22, size.height * 0.52)
      ..lineTo(size.width * 0.42, size.height * 0.72)
      ..lineTo(size.width * 0.78, size.height * 0.3);
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
