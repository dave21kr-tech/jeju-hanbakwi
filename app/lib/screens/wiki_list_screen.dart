import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../models/wiki.dart';
import '../theme.dart';
import '../wiki.dart';
import '../widgets/category_style.dart';
import '../widgets/doc_card.dart';
import '../widgets/state_views.dart';
import '../widgets/wiki_docs_builder.dart';

/// 명소(관광지 문서 목록): 제목·설명 → 검색 · 지역 · 분류 필터(개수 표시) → 카드 격자
/// 웹은 왼쪽 사이드바에 필터를 두지만, 휴대폰에서는 위쪽에 가로 칩으로 놓습니다.
class WikiListScreen extends StatefulWidget {
  const WikiListScreen({super.key});

  @override
  State<WikiListScreen> createState() => _WikiListScreenState();
}

class _WikiListScreenState extends State<WikiListScreen> {
  final _search = TextEditingController();
  ShellController? _shell;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _shell ??= AppScope.of(context).shell..addListener(_syncSearch);
    _syncSearch();
  }

  // 홈에서 검색해 들어오면 입력칸도 그 검색어로 채웁니다.
  // build 안에서 입력칸 글자를 바꾸면 "그리는 중에 다시 그리기" 오류가 나서 알림을 받아 바꿉니다.
  void _syncSearch() {
    final q = _shell?.wikiFilter.q ?? '';
    if (_search.text != q) _search.text = q;
  }

  @override
  void dispose() {
    _shell?.removeListener(_syncSearch);
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final shell = scope.shell;
    return Scaffold(
      appBar: AppBar(title: const Text('제주 명소')),
      body: WikiDocsBuilder(
        builder: (context, allDocs) => ListenableBuilder(
          listenable: shell,
          builder: (context, _) {
            final filter = shell.wikiFilter;
            final docs = findDocs(allDocs, filter);
            return RefreshIndicator(
              onRefresh: scope.wiki.reload,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
                child: CenteredBody(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        '관광지 ${allDocs.length}곳을 문서 하나씩 정리했어요. 지역과 분류로 좁혀 보세요.',
                        style: const TextStyle(color: AppColors.muted),
                      ),
                      const SizedBox(height: 12),
                      SearchPill(
                        controller: _search,
                        hint: '문서 검색',
                        onSubmitted: (q) => shell.updateWikiFilter(q: q.trim()),
                      ),
                      const SizedBox(height: 12),
                      _FilterGroup(
                        title: '지역',
                        options: areas,
                        counts: countBy(allDocs, (d) => d.area, areas),
                        selected: filter.area,
                        onSelect: (area) => shell.updateWikiFilter(area: area),
                      ),
                      const SizedBox(height: 8),
                      _FilterGroup(
                        title: '분류',
                        options: categories,
                        counts: countBy(allDocs, (d) => d.category, categories),
                        selected: filter.category,
                        onSelect: (category) => shell.updateWikiFilter(category: category),
                        withIcons: true,
                      ),
                      const SizedBox(height: 12),
                      _ResultLine(count: docs.length, filter: filter, onClear: () => shell.goWiki()),
                      const SizedBox(height: 8),
                      _Results(docs: docs, onClear: () => shell.goWiki()),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _ResultLine extends StatelessWidget {
  const _ResultLine({required this.count, required this.filter, required this.onClear});
  final int count;
  final DocFilter filter;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text.rich(
            TextSpan(
              children: [
                const TextSpan(text: '문서 '),
                TextSpan(text: '$count', style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.ink)),
                const TextSpan(text: '편'),
                if (filter.q.isNotEmpty) TextSpan(text: " · 검색어 '${filter.q}'"),
              ],
            ),
            style: const TextStyle(fontSize: 13, color: AppColors.muted),
          ),
        ),
        if (filter.isActive) TextButton(onPressed: onClear, child: const Text('조건 모두 지우기')),
      ],
    );
  }
}

class _Results extends StatelessWidget {
  const _Results({required this.docs, required this.onClear});
  final List<WikiDocSummary> docs;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) {
    if (docs.isEmpty) {
      return Column(
        children: [
          const EmptyView(message: '조건에 맞는 문서가 없어요\n검색어를 줄이거나 다른 분류를 골라 보세요.'),
          TextButton(onPressed: onClear, child: const Text('조건 모두 지우기')),
        ],
      );
    }
    return DocGrid(docs: docs);
  }
}

/// 필터 묶음 하나: "전체" + 선택지 칩을 가로로 밀어 보게 놓고, 칩마다 문서 수를 붙입니다.
class _FilterGroup extends StatelessWidget {
  const _FilterGroup({
    required this.title,
    required this.options,
    required this.counts,
    required this.selected,
    required this.onSelect,
    this.withIcons = false,
  });
  final String title;
  final List<String> options;
  final Map<String, int> counts;
  final String selected;
  final ValueChanged<String> onSelect;
  final bool withIcons;

  @override
  Widget build(BuildContext context) {
    final total = counts.values.fold(0, (a, b) => a + b);
    final items = [('', '전체', total), for (final o in options) (o, o, counts[o] ?? 0)];
    return Row(
      children: [
        SizedBox(
          width: 36,
          child: Text(title, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.muted)),
        ),
        Expanded(
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                for (final (value, label, count) in items)
                  Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: ChoiceChip(
                      selected: selected == value,
                      onSelected: (_) => onSelect(value),
                      avatar: withIcons && value.isNotEmpty
                          ? Icon(categoryIcon(value), size: 16, color: selected == value ? Colors.white : AppColors.ink)
                          : null,
                      label: Text('$label $count'),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
