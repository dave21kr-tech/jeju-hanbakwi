import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../models/wiki.dart';
import 'state_views.dart';

/// 공유 문서 목록(WikiStore)을 기다렸다가 [builder] 로 그립니다.
/// 불러오는 중 · 오류(다시 시도) 상태를 여러 화면에서 똑같이 보여 주려고 한 곳에 모았습니다.
class WikiDocsBuilder extends StatelessWidget {
  const WikiDocsBuilder({super.key, required this.builder});
  final Widget Function(BuildContext context, List<WikiDocSummary> docs) builder;

  @override
  Widget build(BuildContext context) {
    final wiki = AppScope.of(context).wiki;
    return ListenableBuilder(
      listenable: wiki,
      builder: (context, _) {
        final docs = wiki.docs;
        if (docs != null) return builder(context, docs);
        if (wiki.error != null) return ErrorView(message: wiki.error!, onRetry: wiki.reload);
        return const LoadingView(message: '문서를 불러오는 중…');
      },
    );
  }
}
