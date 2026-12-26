import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 吐司：发丝描边 + 左侧 2px 语义色（type: success / warning / danger / null=墨黑）。
class WuiMessage extends StatelessWidget {
  const WuiMessage({super.key, this.type, required this.message});

  final String? type;
  final String message;

  Color get _accent {
    switch (type) {
      case 'success':
        return WinerySemantic.success;
      case 'warning':
        return WinerySemantic.warning;
      case 'danger':
        return WinerySemantic.danger;
      default:
        return WineryColors.ink;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
      decoration: BoxDecoration(
        color: WineryColors.paper,
        border: Border(
          left: BorderSide(color: _accent, width: 2),
          top: const BorderSide(color: WineryColors.hairlineHover, width: 1),
          right: const BorderSide(color: WineryColors.hairlineHover, width: 1),
          bottom: const BorderSide(color: WineryColors.hairlineHover, width: 1),
        ),
      ),
      child: Text(message, style: const TextStyle(fontSize: 14, color: WineryColors.ink)),
    );
  }
}
