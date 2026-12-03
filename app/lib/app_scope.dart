import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'controllers/wiki_store.dart';
import 'wiki.dart';

/// 탭 이동과 명소 목록의 거르기 조건을 맡는 작은 컨트롤러.
/// 웹은 조건을 주소(?q=&category=&area=)에 두지만, 앱은 주소가 없어서 여기에 둡니다.
/// 홈에서 태그나 분류를 누르면 조건을 바꾸고 명소 탭으로 넘깁니다.
class ShellController extends ChangeNotifier {
  int tab = 0;
  DocFilter wikiFilter = const DocFilter();

  static const homeTab = 0;
  static const wikiTab = 1;
  static const topicsTab = 2;
  static const chatTab = 3;
  static const hareubangTab = 4;

  void goTab(int index) {
    tab = index;
    notifyListeners();
  }

  /// 명소 탭으로 가면서 조건을 통째로 바꿉니다(홈의 검색·태그·분류).
  void goWiki([DocFilter filter = const DocFilter()]) {
    wikiFilter = filter;
    tab = wikiTab;
    notifyListeners();
  }

  /// 명소 탭 안에서 조건 하나만 바꿉니다.
  void updateWikiFilter({String? q, String? category, String? area}) {
    wikiFilter = wikiFilter.copyWith(q: q, category: category, area: area);
    notifyListeners();
  }
}

/// 화면 어디서든 api · 문서 목록 · 탭 컨트롤러 · 웹 주소를 꺼내 쓰게 해 주는 통로.
/// (provider 같은 패키지 없이 Flutter 기본 InheritedWidget 만 씁니다.)
class AppScope extends InheritedWidget {
  const AppScope({
    super.key,
    required this.api,
    required this.wiki,
    required this.shell,
    required this.webUrl,
    required super.child,
  });

  final ApiClient api;
  final WikiStore wiki;
  final ShellController shell;

  /// 웹 주소. 사진(`/photos/…`)과 돌하르방 힐링 화면을 받아 옵니다. 테스트에서 바꿔 넣을 수 있게 여기 둡니다.
  final String webUrl;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위젯 트리에 없어요.');
    return scope!;
  }

  // 안에 든 객체들은 바뀌지 않으므로 다시 그릴 필요가 없습니다.
  @override
  bool updateShouldNotify(AppScope oldWidget) => false;
}
