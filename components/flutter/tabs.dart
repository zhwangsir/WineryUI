import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// label 令牌页签 + 激活态墨黑下划线 2px；panels 可选。
class WuiTabs extends StatefulWidget {
  const WuiTabs({super.key, required this.labels, this.initialIndex = 0, this.onChanged, this.panels});

  final List<String> labels;
  final int initialIndex;
  final ValueChanged<int>? onChanged;
  final List<Widget>? panels;

  @override
  State<WuiTabs> createState() => _WuiTabsState();
}

class _WuiTabsState extends State<WuiTabs> {
  late int _active = widget.initialIndex;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          decoration: const BoxDecoration(
            border: Border(bottom: BorderSide(color: WineryColors.hairline, width: 1)),
          ),
          child: Row(
            children: List.generate(widget.labels.length, (idx) {
              final bool on = idx == _active;
              return GestureDetector(
                onTap: () {
                  setState(() => _active = idx);
                  widget.onChanged?.call(idx);
                },
                child: Container(
                  margin: const EdgeInsets.only(right: 32),
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  decoration: BoxDecoration(
                    border: Border(bottom: BorderSide(color: on ? WineryColors.ink : Colors.transparent, width: 2)),
                  ),
                  child: Text(
                    widget.labels[idx].toUpperCase(),
                    style: TextStyle(
                      fontSize: WineryTypography.labelSize,
                      letterSpacing: WineryTypography.labelTracking,
                      fontWeight: FontWeight.w500,
                      color: on ? WineryColors.ink : WineryColors.graphite,
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
        if (widget.panels != null)
          Padding(
            padding: const EdgeInsets.only(top: 24),
            child: widget.panels![_active],
          ),
      ],
    );
  }
}
