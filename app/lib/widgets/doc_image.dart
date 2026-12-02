import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app_scope.dart';
import '../models/wiki.dart';
import '../theme.dart';
import '../wiki.dart';
import 'category_style.dart';

/// 문서 대표 그림. 사진이 있으면 사진을, 없거나 불러오지 못하면 분류 색의 그라데이션 + 아이콘을 보여 줍니다.
class DocImage extends StatelessWidget {
  const DocImage({super.key, required this.doc, this.iconSize = 40});
  final WikiDocSummary doc;
  final double iconSize;

  @override
  Widget build(BuildContext context) {
    final fallback = _FallbackArt(category: doc.category, iconSize: iconSize, title: doc.title);
    final url = photoUrl(doc.imageUrl, AppScope.of(context).webUrl);
    if (url == null) return fallback;
    return Image.network(
      url,
      fit: BoxFit.cover,
      width: double.infinity,
      height: double.infinity,
      semanticLabel: doc.title,
      // 크롬(Flutter 웹)에서는 사진이 다른 주소(웹 3000번)에 있어 CORS 에 막힙니다.
      // 이럴 때 <img> 태그로 그리게 하면 브라우저가 그냥 보여 줍니다. 안드로이드에는 영향이 없습니다.
      webHtmlElementStrategy: WebHtmlElementStrategy.fallback,
      // 사진을 받아 오는 동안에도 대체 그림을 깔아 두면 깜빡임이 적습니다.
      loadingBuilder: (context, child, progress) => progress == null ? child : fallback,
      errorBuilder: (context, error, stack) => fallback,
    );
  }
}

class _FallbackArt extends StatelessWidget {
  const _FallbackArt({required this.category, required this.iconSize, required this.title});
  final String category;
  final double iconSize;
  final String title;

  @override
  Widget build(BuildContext context) {
    final colors = categoryColors(category);
    return Semantics(
      label: '$title (사진 없음)',
      child: Container(
        width: double.infinity,
        height: double.infinity,
        decoration: BoxDecoration(
          gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [colors.from, colors.to]),
        ),
        child: Center(child: Icon(categoryIcon(category), size: iconSize, color: colors.fg)),
      ),
    );
  }
}

/// 사진 출처: "사진: 저작자 · 라이선스 (원본)". CC BY 계열 사진은 출처를 보여 주는 것이 사용 조건입니다.
/// 출처가 없으면(대체 그림일 때) 아무것도 그리지 않습니다.
class PhotoCredit extends StatelessWidget {
  const PhotoCredit({super.key, required this.credit, this.sourceUrl});
  final String? credit;
  final String? sourceUrl;

  @override
  Widget build(BuildContext context) {
    if (credit == null || credit!.isEmpty) return const SizedBox.shrink();
    const style = TextStyle(fontSize: 12, color: AppColors.muted);
    final source = sourceUrl;
    return Wrap(
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        Text('사진: $credit', style: style),
        if (source != null && source.isNotEmpty)
          InkWell(
            onTap: () => launchUrl(Uri.parse(source), mode: LaunchMode.externalApplication),
            child: const Text(' (원본)', style: TextStyle(fontSize: 12, color: AppColors.muted, decoration: TextDecoration.underline)),
          ),
      ],
    );
  }
}
