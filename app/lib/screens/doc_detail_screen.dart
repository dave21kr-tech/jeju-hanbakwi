import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/page_loader.dart';
import '../models/wiki.dart';
import '../theme.dart';
import '../wiki.dart';
import '../widgets/category_style.dart';
import '../widgets/doc_body.dart';
import '../widgets/doc_card.dart';
import '../widgets/doc_image.dart';
import '../widgets/state_views.dart';

/// 문서 화면을 여는 곳은 여기 하나입니다. 카드 · 홈 버튼 · 앞뒤 문서가 모두 이 함수를 부릅니다.
/// [replace] 가 true 면 지금 문서 화면을 바꿔 끼웁니다(앞뒤 문서로 넘길 때 뒤로 가기가 쌓이지 않게).
void openDoc(BuildContext context, String slug, {bool replace = false}) {
  final route = MaterialPageRoute<void>(builder: (_) => DocDetailScreen(slug: slug));
  if (replace) {
    Navigator.of(context).pushReplacement(route);
  } else {
    Navigator.of(context).push(route);
  }
}

/// 문서 화면 (웹 /wiki/[slug] 와 같은 순서):
/// 앞뒤 문서 띠 → 큰 그림 + 사진 출처 → 지역·실내외 · 이름 · 분류·태그 · 한 줄 소개 · 인포박스
/// → 목차 + 단락 + 각주 + 분류 상자 → 근처 관광지
class DocDetailScreen extends StatefulWidget {
  const DocDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  State<DocDetailScreen> createState() => _DocDetailScreenState();
}

class _DocDetailScreenState extends State<DocDetailScreen> {
  PageLoader<WikiDoc>? _loader;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loader == null) {
      final api = AppScope.of(context).api;
      _loader = PageLoader(() => api.getWikiDoc(widget.slug))..load();
    }
  }

  @override
  void dispose() {
    _loader?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final loader = _loader!;
    return ListenableBuilder(
      listenable: loader,
      builder: (context, _) {
        final doc = loader.data;
        return Scaffold(
          appBar: AppBar(title: Text(doc?.summary.title ?? '제주 명소')),
          body: switch (loader.status) {
            LoadStatus.loading => const LoadingView(),
            LoadStatus.error => ErrorView(message: loader.error ?? '문서를 불러오지 못했어요.', onRetry: loader.load),
            LoadStatus.notFound => const EmptyView(message: '문서를 찾을 수 없어요.\n주소가 바뀌었거나 지워진 문서예요.', icon: Icons.menu_book),
            LoadStatus.ready => _DocView(doc: doc!),
          },
        );
      },
    );
  }
}

class _DocView extends StatelessWidget {
  const _DocView({required this.doc});
  final WikiDoc doc;

  /// 첫 화면(탭 틀)으로 돌아가 명소 목록을 이 조건으로 보여 줍니다. (웹에서 태그·분류 링크를 누른 것과 같음)
  void _goList(BuildContext context, DocFilter filter) {
    final shell = AppScope.of(context).shell;
    Navigator.of(context).popUntil((route) => route.isFirst);
    shell.goWiki(filter);
  }

  @override
  Widget build(BuildContext context) {
    final s = doc.summary;
    // 앞뒤 문서 · 근처 관광지는 공유 목록으로 계산합니다. 목록을 아직 못 받았으면 그 부분만 빠집니다.
    final wiki = AppScope.of(context).wiki;
    return ListenableBuilder(
      listenable: wiki,
      builder: (context, _) {
        final docs = wiki.docs ?? const <WikiDocSummary>[];
        final neighbors = getNeighbors(docs, s.slug);
        final nearby = nearbyDocs(docs, s, 4);
        return SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
          child: CenteredBody(
            maxWidth: 800,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (docs.isNotEmpty) _PrevNextBar(current: s, prev: neighbors.prev, next: neighbors.next),
                const SizedBox(height: 12),
                ClipRRect(
                  borderRadius: BorderRadius.circular(AppRadius.card),
                  child: AspectRatio(aspectRatio: 4 / 3, child: DocImage(doc: s, iconSize: 72)),
                ),
                const SizedBox(height: 6),
                PhotoCredit(credit: s.imageCredit, sourceUrl: s.imageSourceUrl),
                const SizedBox(height: 16),
                Text(
                  '● ${s.area} · ${s.indoor ? '실내' : '실외'}',
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.secondary),
                ),
                const SizedBox(height: 4),
                Text(s.title, style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w800)),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    CategoryBadge(category: s.category),
                    for (final tag in s.tags) _TagPill(tag: tag, onTap: () => _goList(context, DocFilter(q: tag))),
                  ],
                ),
                const SizedBox(height: 10),
                Text(s.oneLiner, style: const TextStyle(fontSize: 17, color: AppColors.muted)),
                const SizedBox(height: 16),
                Infobox(rows: doc.infobox),
                const SizedBox(height: 16),
                DocBody(
                  sections: doc.sections,
                  sources: doc.sources,
                  updatedAt: s.updatedAt,
                  // 나무위키 맨 아래의 분류 상자
                  footer: _CategoryBox(
                    category: s.category,
                    area: s.area,
                    onCategory: () => _goList(context, DocFilter(category: s.category)),
                    onArea: () => _goList(context, DocFilter(area: s.area)),
                  ),
                ),
                if (nearby.isNotEmpty) ...[
                  const SizedBox(height: 24),
                  const Text('근처 관광지', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 12),
                  DocGrid(docs: nearby),
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}

/// 문서 위쪽의 앞·뒤 문서 이동 띠: ‹ 이전 문서 | 지금 문서 | 다음 문서 ›
class _PrevNextBar extends StatelessWidget {
  const _PrevNextBar({required this.current, required this.prev, required this.next});
  final WikiDocSummary current;
  final WikiDocSummary? prev;
  final WikiDocSummary? next;

  @override
  Widget build(BuildContext context) {
    const linkStyle = TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w600);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
      decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Row(
        children: [
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: prev == null
                  ? null
                  : TextButton.icon(
                      onPressed: () => openDoc(context, prev!.slug, replace: true),
                      icon: const Icon(Icons.chevron_left, color: Colors.white, size: 18),
                      label: Text(prev!.title, style: linkStyle, overflow: TextOverflow.ellipsis),
                    ),
            ),
          ),
          Expanded(
            child: Text(
              current.title,
              textAlign: TextAlign.center,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w800),
            ),
          ),
          Expanded(
            child: Align(
              alignment: Alignment.centerRight,
              child: next == null
                  ? null
                  : TextButton(
                      onPressed: () => openDoc(context, next!.slug, replace: true),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Flexible(child: Text(next!.title, style: linkStyle, overflow: TextOverflow.ellipsis)),
                          const Icon(Icons.chevron_right, color: Colors.white, size: 18),
                        ],
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TagPill extends StatelessWidget {
  const _TagPill({required this.tag, required this.onTap});
  final String tag;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppRadius.pill),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(
          color: CategoryColors.tagBackground,
          borderRadius: BorderRadius.circular(AppRadius.pill),
        ),
        child: Text('#$tag', style: const TextStyle(fontSize: 12, color: AppColors.secondary)),
      ),
    );
  }
}

/// "분류: 해변 | 동부" 상자. 누르면 그 조건의 명소 목록으로 갑니다.
class _CategoryBox extends StatelessWidget {
  const _CategoryBox({required this.category, required this.area, required this.onCategory, required this.onArea});
  final String category;
  final String area;
  final VoidCallback onCategory;
  final VoidCallback onArea;

  @override
  Widget build(BuildContext context) {
    const link = TextStyle(fontSize: 14, color: AppColors.secondary, decoration: TextDecoration.underline);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: AppColors.sand,
        border: Border.all(color: AppColors.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Row(
        children: [
          const Text('분류: ', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
          InkWell(onTap: onCategory, child: Text(category, style: link)),
          const Text('  |  ', style: TextStyle(color: AppColors.muted)),
          InkWell(onTap: onArea, child: Text(area, style: link)),
        ],
      ),
    );
  }
}
