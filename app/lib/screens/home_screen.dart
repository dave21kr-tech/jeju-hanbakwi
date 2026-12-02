import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import '../wiki.dart';
import '../widgets/category_circle.dart';
import '../widgets/doc_card.dart';
import '../widgets/state_views.dart';
import '../widgets/wiki_docs_builder.dart';
import 'doc_detail_screen.dart';
import 'home_shell.dart';

/// 홈 (웹 첫 화면과 같은 순서): 소개 · 검색 · 자주 찾는 태그 · 버튼 → 분류 원 → 최근 수정된 문서 → 둘러보기
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _search = TextEditingController();

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return Scaffold(
      appBar: AppBar(title: const BrandTitle()),
      body: WikiDocsBuilder(
        builder: (context, docs) {
          final recent = recentDocs(docs, 4);
          return RefreshIndicator(
            onRefresh: scope.wiki.reload,
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
              child: CenteredBody(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      '${Brand.name} · 제주에 꼭 가야 하는 이유',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primary),
                    ),
                    const SizedBox(height: 8),
                    const Text(Brand.pitch, style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, height: 1.35)),
                    const SizedBox(height: 10),
                    const Text(Brand.description, style: TextStyle(color: AppColors.muted)),
                    const SizedBox(height: 16),
                    SearchPill(
                      controller: _search,
                      hint: Brand.searchHint,
                      onSubmitted: (q) => shell.goWiki(DocFilter(q: q.trim())),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final tag in quickTags)
                          ActionChip(label: Text('#$tag'), onPressed: () => shell.goWiki(DocFilter(q: tag))),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Wrap(
                      spacing: 12,
                      runSpacing: 8,
                      children: [
                        FilledButton(onPressed: () => shell.goWiki(), child: Text('명소 ${docs.length}곳 모두 보기')),
                        if (recent.isNotEmpty)
                          OutlinedButton(onPressed: () => openDoc(context, recent.first.slug), child: const Text('방금 고친 문서')),
                      ],
                    ),
                    const SizedBox(height: 24),
                    CategoryCircle(onSelect: (category) => shell.goWiki(DocFilter(category: category))),
                    const SizedBox(height: 24),
                    Row(
                      children: [
                        const Expanded(
                          child: Text('최근 수정된 문서', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800)),
                        ),
                        TextButton(onPressed: () => shell.goWiki(), child: const Text('전체 보기')),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (recent.isEmpty)
                      const EmptyView(message: '아직 문서가 없어요\nDB 에 명소 데이터를 넣으면 여기에 보여요.', icon: Icons.menu_book)
                    else
                      DocGrid(docs: recent),
                    const SizedBox(height: 24),
                    const Text('둘러보기', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 12),
                    _GuideCard(
                      icon: Icons.menu_book,
                      title: '명소 전체',
                      text: '제주 명소 문서를 한 번에 봐요.',
                      onTap: () => shell.goWiki(),
                    ),
                    _GuideCard(
                      icon: Icons.account_tree_outlined,
                      title: '분류별',
                      text: categories.join(' · '),
                      onTap: () => shell.goWiki(DocFilter(category: categories.first)),
                    ),
                    _GuideCard(
                      icon: Icons.place_outlined,
                      title: '지역별',
                      text: areas.join(' · '),
                      onTap: () => shell.goWiki(DocFilter(area: areas.first)),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// 둘러보기 안내 카드: 아이콘 상자 + 제목 + 설명
class _GuideCard extends StatelessWidget {
  const _GuideCard({required this.icon, required this.title, required this.text, required this.onTap});
  final IconData icon;
  final String title;
  final String text;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Card(
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(12)),
                  child: Icon(icon, color: AppColors.primary),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
                      const SizedBox(height: 2),
                      Text(text, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
