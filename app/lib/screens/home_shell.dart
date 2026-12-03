import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import 'chat_screen.dart';
import 'hareubang_screen.dart';
import 'home_screen.dart';
import 'topics_screen.dart';
import 'wiki_list_screen.dart';

/// 탭 5개를 담는 틀. 좁은 화면은 하단 탭, 넓은 화면은 왼쪽 메뉴.
/// 웹 머리글 메뉴(명소 · 음식 · 교통 · 역사 · 챗봇 · 하르방)를 옮기되, 음식 · 교통 · 역사는 "이야기" 탭 하나에 모았습니다.
/// (하단 탭이 7칸이면 휴대폰에서 글자가 너무 좁아져서)
class HomeShell extends StatelessWidget {
  const HomeShell({super.key});

  static const _tabs = [
    (icon: Icons.home_outlined, selected: Icons.home, label: '홈'),
    (icon: Icons.menu_book_outlined, selected: Icons.menu_book, label: '명소'),
    (icon: Icons.auto_stories_outlined, selected: Icons.auto_stories, label: '이야기'),
    (icon: Icons.smart_toy_outlined, selected: Icons.smart_toy, label: '챗봇'),
    (icon: Icons.self_improvement_outlined, selected: Icons.self_improvement, label: '하르방'),
  ];

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        // IndexedStack: 탭을 바꿔도 각 화면이 상태(스크롤 위치, 고른 주제)를 유지합니다.
        final body = IndexedStack(
          index: shell.tab,
          children: const [HomeScreen(), WikiListScreen(), TopicsScreen(), ChatScreen(), HareubangScreen()],
        );
        final wide = MediaQuery.sizeOf(context).width >= 768;
        if (wide) {
          return Scaffold(
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: shell.tab,
                  onDestinationSelected: shell.goTab,
                  labelType: NavigationRailLabelType.all,
                  backgroundColor: AppColors.surface,
                  leading: const Padding(padding: EdgeInsets.symmetric(vertical: 16), child: BrandTitle()),
                  destinations: [
                    for (final t in _tabs)
                      NavigationRailDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: Text(t.label)),
                  ],
                ),
                const VerticalDivider(width: 1, color: AppColors.line),
                Expanded(child: body),
              ],
            ),
          );
        }
        return Scaffold(
          body: body,
          bottomNavigationBar: NavigationBar(
            selectedIndex: shell.tab,
            onDestinationSelected: shell.goTab,
            destinations: [
              for (final t in _tabs) NavigationDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: t.label),
            ],
          ),
        );
      },
    );
  }
}

/// 서비스 이름. 앞부분("제주")만 감귤색으로 칠합니다(웹 머리글과 같게).
class BrandTitle extends StatelessWidget {
  const BrandTitle({super.key});

  @override
  Widget build(BuildContext context) {
    // 이름이 강조 부분으로 시작하지 않으면(브랜드를 바꿨을 때) 칠하지 않고 이름만 씁니다.
    final accent = Brand.name.startsWith(Brand.nameAccent) ? Brand.nameAccent : '';
    return Text.rich(
      TextSpan(
        children: [
          TextSpan(text: accent, style: const TextStyle(color: AppColors.primary)),
          TextSpan(text: Brand.name.substring(accent.length)),
        ],
      ),
      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: AppColors.ink),
    );
  }
}
