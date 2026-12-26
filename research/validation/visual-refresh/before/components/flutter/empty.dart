import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 空状态：发丝圆环 + 说明 + 可选动作。
class WuiEmpty extends StatelessWidget {
  const WuiEmpty({super.key, this.description, this.action});

  final String? description;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: WineryColors.hairlineHover, width: 1),
          ),
          child: Center(
            child: Container(width: 16, height: 1, color: WineryColors.graphite),
          ),
        ),
        if (description != null)
          Padding(
            padding: const EdgeInsets.only(top: 24),
            child: Text(description!, style: const TextStyle(fontSize: 14, color: WineryColors.graphite)),
          ),
        if (action != null)
          Padding(
            padding: const EdgeInsets.only(top: 24),
            child: action!,
          ),
      ],
    );
  }
}
