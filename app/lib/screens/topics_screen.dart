import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/page_loader.dart';
import '../models/wiki.dart';
import '../theme.dart';
import '../wiki.dart';
import '../widgets/doc_body.dart';
import '../widgets/doc_card.dart';
import '../widgets/state_views.dart';

/// 주제마다 머리 아이콘. 없는 주제는 두루마리 아이콘으로 대신합니다. (웹 topics/[slug] 와 같은 짝)
const _icons = {'food': Icons.restaurant, 'transport': Icons.directions_bus, 'history': Icons.history_edu};

/// 이야기 탭: 위쪽 탭(음식 · 교통 · 역사)으로 주제 문서를 고릅니다. 웹 머리글의 주제 메뉴 세 개를 모은 것입니다.
class TopicsScreen extends StatelessWidget {
  const TopicsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: topicMenu.length,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('제주 이야기'),
          bottom: TabBar(
            labelColor: AppColors.primary,
            indicatorColor: AppColors.primary,
            unselectedLabelColor: AppColors.muted,
            tabs: [for (final t in topicMenu) Tab(text: t.label)],
          ),
        ),
        body: TabBarView(children: [for (final t in topicMenu) TopicView(slug: t.slug)]),
      ),
    );
  }
}

/// 주제 문서 한 편: 아이콘·제목·한 줄 소개 → 목차 + 단락 + 각주 → 함께 보면 좋은 명소
class TopicView extends StatefulWidget {
  const TopicView({super.key, required this.slug});
  final String slug;

  @override
  State<TopicView> createState() => _TopicViewState();
}

// AutomaticKeepAlive: 탭을 옮겨 다녀도 이미 받은 주제를 다시 받지 않게 둡니다.
class _TopicViewState extends State<TopicView> with AutomaticKeepAliveClientMixin {
  PageLoader<Topic>? _loader;

  @override
  bool get wantKeepAlive => true;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loader == null) {
      final api = AppScope.of(context).api;
      _loader = PageLoader(() => api.getTopic(widget.slug))..load();
    }
  }

  @override
  void dispose() {
    _loader?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final loader = _loader!;
    final wiki = AppScope.of(context).wiki;
    return ListenableBuilder(
      listenable: Listenable.merge([loader, wiki]),
      builder: (context, _) => switch (loader.status) {
        LoadStatus.loading => const LoadingView(),
        LoadStatus.error => ErrorView(message: loader.error ?? '주제를 불러오지 못했어요.', onRetry: loader.load),
        LoadStatus.notFound => const EmptyView(message: '주제를 찾을 수 없어요.', icon: Icons.auto_stories),
        LoadStatus.ready => _TopicBody(topic: loader.data!, related: relatedDocs(loader.data!, wiki.docs ?? const [])),
      },
    );
  }
}

class _TopicBody extends StatelessWidget {
  const _TopicBody({required this.topic, required this.related});
  final Topic topic;
  final List<WikiDocSummary> related;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
      child: CenteredBody(
        maxWidth: 800,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(AppRadius.card)),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(color: AppColors.primary, borderRadius: BorderRadius.circular(12)),
                    child: Icon(_icons[topic.slug] ?? Icons.history_edu, color: Colors.white),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('제주 ${topic.title}', style: const TextStyle(fontSize: 13, color: Colors.white60)),
                        const SizedBox(height: 2),
                        Text(
                          topic.title,
                          style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: Colors.white),
                        ),
                        const SizedBox(height: 4),
                        Text(topic.oneLiner, style: const TextStyle(color: Colors.white70)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            DocBody(sections: topic.sections, sources: topic.sources, updatedAt: topic.updatedAt),
            if (related.isNotEmpty) ...[
              const SizedBox(height: 24),
              const Text('함께 보면 좋은 명소', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              DocGrid(docs: related),
            ],
          ],
        ),
      ),
    );
  }
}
