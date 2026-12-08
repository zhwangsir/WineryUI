import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 直角方框勾选：16px；勾选 = 墨黑填充 + 纸色对勾。原生 input 的 :checked 对应 checked 状态。
class WuiCheckbox extends StatefulWidget {
  const WuiCheckbox({super.key, this.label, this.checked = false, this.onChanged});

  final String? label;
  final bool checked;
  final ValueChanged<bool>? onChanged;

  @override
  State<WuiCheckbox> createState() => _WuiCheckboxState();
}

class _WuiCheckboxState extends State<WuiCheckbox> {
  late bool _checked = widget.checked;

  @override
  void didUpdateWidget(covariant WuiCheckbox oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.checked != widget.checked) _checked = widget.checked;
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: widget.onChanged == null ? null : () => widget.onChanged!(!_checked),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: WineryMotion.status,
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
            const SizedBox(width: 8),
            Text(widget.label!, style: const TextStyle(fontSize: 14, color: WineryColors.ink)),
          ],
        ],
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
