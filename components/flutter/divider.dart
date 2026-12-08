import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝线分隔：1px ink@10%；[spaced] 附带区块距。
class WuiDivider extends StatelessWidget {
  const WuiDivider({super.key, this.spaced = true});

  final bool spaced;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (spaced) const SizedBox(height: 48),
        const SizedBox(height: 1, width: double.infinity, child: ColoredBox(color: WineryColors.hairline)),
        if (spaced) const SizedBox(height: 48),
      ],
    );
  }
}
