import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/wiki.dart';
import 'safe_notifier.dart';

/// 명소 문서 목록(요약)을 한 번 받아 여러 화면이 함께 씁니다.
/// 홈(최근 문서) · 명소 목록 · 문서 화면(앞뒤 문서, 근처 관광지) · 주제 화면(함께 볼 명소)이 모두 이 목록을 봅니다.
/// 웹은 화면마다 서버에 다시 묻지만, 앱은 탭을 오갈 때마다 기다리지 않게 한 번만 받습니다.
class WikiStore extends ChangeNotifier with SafeNotifier {
  WikiStore(this._api);
  final ApiClient _api;

  List<WikiDocSummary>? docs; // 아직 받지 못했으면 null
  String? error;
  bool loading = false;

  /// 처음 한 번만 받습니다. 이미 받았거나 받는 중이면 아무것도 하지 않습니다.
  Future<void> ensureLoaded() async {
    if (docs != null || loading) return;
    await reload();
  }

  /// "다시 시도" 버튼이나 당겨서 새로고침할 때.
  Future<void> reload() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final result = await _api.getWikiDocs();
      if (isDisposed) return;
      docs = result;
    } on ApiException catch (e) {
      error = e.message;
    } finally {
      loading = false;
      notifyListeners();
    }
  }
}
