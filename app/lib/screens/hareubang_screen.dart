import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../hareubang.dart';
import '../theme.dart';
import '../widgets/state_views.dart';
import '../widgets/web_page_view.dart';

/// 돌하르방 힐링 첫 화면: 맵 고르기. 서버에 묻지 않고 hareubang.dart 의 맵 목록을 그대로 보여 줍니다.
/// 맵을 누르면 웹에서 만든 3D 화면을 앱 안 웹뷰로 엽니다(3D 를 앱에서 다시 만들지 않으려고).
class HareubangScreen extends StatelessWidget {
  const HareubangScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text(HareubangText.title)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
        child: CenteredBody(
          maxWidth: 800,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text.rich(
                TextSpan(
                  children: [
                    TextSpan(text: '🗿 ${HareubangText.title} '),
                    TextSpan(
                      text: '· ${HareubangText.titleEn}',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.muted),
                    ),
                  ],
                ),
                style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 8),
              const Text(HareubangText.intro),
              const SizedBox(height: 4),
              const Text(HareubangText.introEn, style: TextStyle(fontSize: 13, color: AppColors.muted)),
              const SizedBox(height: 20),
              const Text(HareubangText.chooseMap, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
              const SizedBox(height: 12),
              for (final map in hareubangMaps) ...[_MapCard(map: map), const SizedBox(height: 12)],
              const Text(
                '${HareubangText.togetherNote} ${HareubangText.earphoneTip}',
                style: TextStyle(fontSize: 13, color: AppColors.muted),
              ),
              const SizedBox(height: 8),
              const Text(HareubangText.needWeb, style: TextStyle(fontSize: 12, color: AppColors.muted)),
            ],
          ),
        ),
      ),
    );
  }
}

class _MapCard extends StatelessWidget {
  const _MapCard({required this.map});
  final HareubangMap map;

  @override
  Widget build(BuildContext context) {
    final webUrl = AppScope.of(context).webUrl;
    return Card(
      child: InkWell(
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => Scaffold(
              appBar: AppBar(title: Text('${map.name} · ${HareubangText.title}')),
              body: WebPageView(url: hareubangUrl(webUrl, map.id)),
            ),
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // 카드 윗부분 그림 대신 맵의 하늘색 → 땅색 띠를 칠합니다(웹과 같은 색).
            Container(
              height: 140,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [map.sky, map.ground],
                ),
              ),
              alignment: Alignment.center,
              child: Text(map.emoji, style: const TextStyle(fontSize: 56)),
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text.rich(
                    TextSpan(
                      children: [
                        TextSpan(text: '${map.name} '),
                        TextSpan(
                          text: '· ${map.nameEn}',
                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.muted),
                        ),
                      ],
                    ),
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 4),
                  Text(map.description, style: const TextStyle(fontSize: 14)),
                  const SizedBox(height: 2),
                  Text(map.descriptionEn, style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
