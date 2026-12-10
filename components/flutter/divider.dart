import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝线分隔：1px ink@10%；[spaced] 附带区块距。
class WuiDivider extends StatelessWidget {
  const WuiDivider({super.key, this.spaced = true});

  final bool spaced;

  @override
  Widget build(BuildContext context) {
    final halfSectionGap = WinerySpacing.sectionGap * 0.5;
    return Semantics(
      label: 'separator',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (spaced) SizedBox(height: halfSectionGap),
          const SizedBox(height: 1, width: double.infinity, child: ColoredBox(color: WineryColors.hairline)),
          if (spaced) SizedBox(height: halfSectionGap),
        ],
      ),
    );
  }
}
