import 'package:flutter/material.dart';

/// WineryUI editorial tokens — Flutter mirror of tokens/themes/editorial.json.
/// 单一真相源仍是 JSON（tokens/）；本文件是派生镜像，改 token 后同步改这里。
/// 本机无 Flutter SDK：源码级移植，编译验证待有 SDK 的环境补做。

class WineryColors {
  static const Color paper = Color(0xFFF9F8F6);
  static const Color ink = Color(0xFF1C1C1C);
  static const Color graphite = Color(0xFF6B7280);
  static const Color mauve = Color(0xFF816D70);
  /// ink @ 10% — 发丝线默认
  static const Color hairline = Color(0x1A1C1C);
  /// ink @ 40% — 发丝线 hover 加深
  static const Color hairlineHover = Color(0x661C1C);
  static const Color error = Color(0xFFB3261E);
}

class WineryMotion {
  static const Duration feedback = Duration(milliseconds: 160);
  static const Duration navigation = Duration(milliseconds: 200);
  static const Duration surface = Duration(milliseconds: 280);
  static const Duration status = Duration(milliseconds: 160);
  static const Duration underline = Duration(milliseconds: 500);
  static const Duration media = Duration(milliseconds: 600);
}

class WineryTypography {
  /// 12px 全大写 label，0.2em 字距（Flutter letterSpacing 为逻辑像素：12 * 0.2 = 2.4）
  static const double labelSize = 12;
  static const double labelTracking = 2.4;
  static const double quoteScale = 1.5;
  /// 编辑杂志风：衬线标题 + 无衬线正文。真机字体族按平台注册（Georgia / Songti SC / Noto Serif SC）。
  static const String serif = 'serif';
  static const String sans = 'sans-serif';
  static TextTheme textTheme() => const TextTheme(
        bodyMedium: TextStyle(fontSize: 16, height: 1.6, fontFamily: WineryTypography.sans),
        labelSmall: TextStyle(
            fontSize: labelSize,
            letterSpacing: labelTracking,
            fontWeight: FontWeight.w500,
            fontFamily: WineryTypography.sans),
      );
}

/// 直角纪律：圆角一律 0。
class WineryShape {
  static const BorderRadius zero = BorderRadius.zero;
}

/// 语义状态色 — editorial.json semantic color 的 Flutter 镜像（dist/wineryui.css 同源）。
class WinerySemantic {
  static const Color danger = Color(0xFFA03C32);
  static const Color success = Color(0xFF3F6F45);
  static const Color warning = Color(0xFF8A6D1A);
}
