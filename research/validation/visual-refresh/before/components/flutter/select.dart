import 'package:flutter/material.dart';
import 'winery_theme.dart';

class WuiSelectOption {
  const WuiSelectOption(this.value, this.label);
  final String value;
  final String label;
}

/// 发丝下拉：触发器 = 底部 1px 线 + caret；菜单为内联展开（移植简化，无 Overlay）。
class WuiSelect extends StatefulWidget {
  const WuiSelect({super.key, required this.options, this.label, this.placeholder, this.value, this.initialValue, this.onChanged});

  final List<WuiSelectOption> options;
  final String? label;
  final String? placeholder;
  final String? value;
  final String? initialValue;
  final ValueChanged<String>? onChanged;

  @override
  State<WuiSelect> createState() => _WuiSelectState();
}

class _WuiSelectState extends State<WuiSelect> {
  late String? _value = widget.value ?? widget.initialValue;
  bool _open = false;

  @override
  void didUpdateWidget(covariant WuiSelect oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value) _value = widget.value;
  }

  @override
  Widget build(BuildContext context) {
    WuiSelectOption? current;
    for (final o in widget.options) {
      if (o.value == _value) {
        current = o;
        break;
      }
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.label != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Text(
              widget.label!,
              style: TextStyle(
                fontSize: WineryTypography.labelSize,
                letterSpacing: WineryTypography.labelTracking,
                fontWeight: FontWeight.w500,
                color: WineryColors.graphite,
              ),
            ),
          ),
        GestureDetector(
          onTap: () => setState(() => _open = !_open),
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 8),
            decoration: const BoxDecoration(
              border: Border(bottom: BorderSide(color: WineryColors.hairlineHover, width: 1)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    current?.label ?? widget.placeholder ?? '',
                    style: TextStyle(fontSize: 14, color: current == null ? WineryColors.graphite : WineryColors.ink),
                  ),
                ),
                const CustomPaint(painter: _CaretPainter(), size: Size(9, 5)),
              ],
            ),
          ),
        ),
        if (_open)
          Container(
            decoration: BoxDecoration(border: Border.all(color: WineryColors.hairlineHover, width: 1)),
            child: Column(
              children: widget.options.map((o) {
                final bool on = o.value == _value;
                return GestureDetector(
                  onTap: () {
                    setState(() {
                      _value = o.value;
                      _open = false;
                    });
                    widget.onChanged?.call(o.value);
                  },
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                    decoration: BoxDecoration(color: on ? WineryColors.hairline : Colors.transparent),
                    child: Text(o.label, style: TextStyle(fontSize: 14, color: on ? WineryColors.ink : WineryColors.graphite)),
                  ),
                );
              }).toList(),
            ),
          ),
      ],
    );
  }
}

class _CaretPainter extends CustomPainter {
  const _CaretPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final path = Path()
      ..moveTo(0, 0)
      ..lineTo(size.width, 0)
      ..lineTo(size.width / 2, size.height)
      ..close();
    canvas.drawPath(path, Paint()..color = WineryColors.ink);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
