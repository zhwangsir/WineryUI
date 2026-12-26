import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝圆环单选：16px 圆；选中 = 墨黑填充 + 纸色圆点。
/// 可独立使用（onChanged），或放进 WuiRadioGroup（组值经 InheritedWidget 下发）。
class WuiRadio extends StatefulWidget {
  const WuiRadio({super.key, required this.value, this.label, this.checked = false, this.onChanged});

  final String value;
  final String? label;
  final bool checked;
  final ValueChanged<String>? onChanged;

  @override
  State<WuiRadio> createState() => _WuiRadioState();
}

class _WuiRadioState extends State<WuiRadio> {
  late bool _checked = widget.checked;

  @override
  void didUpdateWidget(covariant WuiRadio oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.checked != widget.checked) _checked = widget.checked;
  }

  @override
  Widget build(BuildContext context) {
    final scope = _RadioGroupScope.maybeOf(context);
    final bool selected = scope != null ? scope.value == widget.value : _checked;

    void select() {
      if (scope != null) {
        scope.onChanged?.call(widget.value);
      } else if (widget.onChanged != null) {
        setState(() => _checked = !selected);
        widget.onChanged!(widget.value);
      }
    }

    return GestureDetector(
      onTap: widget.onChanged == null && scope?.onChanged == null ? null : select,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: WineryMotion.feedback,
            width: 16,
            height: 16,
            decoration: BoxDecoration(
              color: selected ? WineryColors.ink : Colors.transparent,
              border: Border.all(color: WineryColors.ink, width: 1),
              shape: BoxShape.circle,
            ),
            child: selected
                ? Center(
                    child: Container(
                      width: 6,
                      height: 6,
                      decoration: const BoxDecoration(
                        color: WineryColors.paper,
                        shape: BoxShape.circle,
                      ),
                    ),
                  )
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

/// 单选组：value 经 InheritedWidget 下发，children 应全部为 WuiRadio。
class WuiRadioGroup extends StatefulWidget {
  const WuiRadioGroup({super.key, required this.children, this.value, this.initialValue, this.vertical = false, this.onChanged});

  final List<Widget> children;
  final String? value;
  final String? initialValue;
  final bool vertical;
  final ValueChanged<String>? onChanged;

  @override
  State<WuiRadioGroup> createState() => _WuiRadioGroupState();
}

class _WuiRadioGroupState extends State<WuiRadioGroup> {
  late String? _value = widget.value ?? widget.initialValue;

  @override
  void didUpdateWidget(covariant WuiRadioGroup oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value) _value = widget.value;
  }

  @override
  Widget build(BuildContext context) {
    final children = widget.vertical
        ? Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: widget.children)
        : Row(mainAxisSize: MainAxisSize.min, children: widget.children);
    return _RadioGroupScope(
      value: _value,
      onChanged: (v) {
        setState(() => _value = v);
        widget.onChanged?.call(v);
      },
      child: children,
    );
  }
}

class _RadioGroupScope extends InheritedWidget {
  const _RadioGroupScope({required this.value, required this.onChanged, required super.child});

  final String? value;
  final ValueChanged<String>? onChanged;

  static _RadioGroupScope? maybeOf(BuildContext context) =>
      context.getInheritedWidgetOfExactType<_RadioGroupScope>();

  @override
  bool updateShouldNotify(covariant _RadioGroupScope oldWidget) =>
      oldWidget.value != value;
}
