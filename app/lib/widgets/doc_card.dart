import 'package:flutter/material.dart';

import '../models/wiki.dart';
import '../screens/doc_detail_screen.dart';
import '../theme.dart';
import 'category_style.dart';
import 'doc_image.dart';

/// 문서 카드: 그림 → 지역·실내외 + 분류 → 제목 → 한 줄 소개. 홈·목록·근처 문서·주제 문서에서 함께 씁니다.
class DocCard extends StatelessWidget {
  const DocCard({super.key, required this.doc});
  final WikiDocSummary doc;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: () => openDoc(context, doc.slug),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(aspectRatio: 4 / 3, child: DocImage(doc: doc)),
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          '${doc.area} · ${doc.indoor ? '실내' : '실외'}',
                          style: const TextStyle(fontSize: 12, color: AppColors.muted),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      CategoryBadge(category: doc.category),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    doc.title,
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    doc.oneLiner,
                    style: const TextStyle(fontSize: 13, color: AppColors.muted),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 카드 격자. 휴대폰 폭은 2칸, 넓은 화면은 3~4칸. 바깥 스크롤 안에 넣어 쓰므로 스스로 스크롤하지 않습니다.
class DocGrid extends StatelessWidget {
  const DocGrid({super.key, required this.docs});
  final List<WikiDocSummary> docs;

  /// 카드 아래 글자 부분 높이(분류 줄 + 제목 + 두 줄 소개). 글자가 잘리지 않을 만큼 잡았습니다.
  static const _textHeight = 118.0;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final width = constraints.maxWidth;
        final columns = width >= 900 ? 4 : (width >= 600 ? 3 : 2);
        const gap = 12.0;
        final cardWidth = (width - gap * (columns - 1)) / columns;
        return GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          padding: EdgeInsets.zero,
          itemCount: docs.length,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: columns,
            mainAxisSpacing: gap,
            crossAxisSpacing: gap,
            mainAxisExtent: cardWidth * 3 / 4 + _textHeight,
          ),
          itemBuilder: (context, i) => DocCard(doc: docs[i]),
        );
      },
    );
  }
}
