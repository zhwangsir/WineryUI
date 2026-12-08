import 'package:flutter/material.dart';
import 'winery_theme.dart';

/// 发丝描边直角对话框：墨色 40% 遮罩 + 居中对话框（open 受控；点遮罩或 × 关闭）。
class WuiModal extends StatelessWidget {
  const WuiModal({super.key, required this.open, required this.title, this.onDismiss, this.body, this.footer});

  final bool open;
  final String title;
  final VoidCallback? onDismiss;
  final Widget? body;
  final Widget? footer;

  @override
  Widget build(BuildContext context) {
    if (!open) return const SizedBox.shrink();
    return Container(
      color: const Color(0x661C1C1C),
      child: Center(
        child: Container(
          width: 384,
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(
            color: WineryColors.paper,
            border: Border.all(color: WineryColors.hairlineHover, width: 1),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(title, style: TextStyle(fontSize: 28, fontFamily: WineryTypography.serif, fontWeight: FontWeight.w500, color: WineryColors.ink)),
                  GestureDetector(
                    onTap: onDismiss,
                    child: const Text('×', style: TextStyle(fontSize: 16, color: WineryColors.graphite)),
                  ),
                ],
              ),
              if (body != null)
                Padding(
                  padding: const EdgeInsets.only(top: 24),
                  child: DefaultTextStyle(
                    style: const TextStyle(fontSize: 14, color: WineryColors.graphite),
                    child: body!,
                  ),
                ),
              if (footer != null)
                Padding(
                  padding: const EdgeInsets.only(top: 24),
                  child: Row(mainAxisAlignment: MainAxisAlignment.end, children: [footer!]),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
