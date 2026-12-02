import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import 'safe_notifier.dart';

/// 문서 한 편을 불러오는 상태. 화면은 이 네 가지 중 하나를 그립니다.
enum LoadStatus { loading, ready, notFound, error }

/// 문서 화면과 주제 화면이 함께 쓰는 "한 편 불러오기" 컨트롤러.
/// [fetch] 가 null 을 돌려주면 없는 문서(404)로 봅니다.
class PageLoader<T> extends ChangeNotifier with SafeNotifier {
  PageLoader(this._fetch);
  final Future<T?> Function() _fetch;

  LoadStatus status = LoadStatus.loading;
  T? data;
  String? error;

  Future<void> load() async {
    status = LoadStatus.loading;
    error = null;
    notifyListeners();
    try {
      final result = await _fetch();
      if (isDisposed) return;
      data = result;
      status = result == null ? LoadStatus.notFound : LoadStatus.ready;
    } on ApiException catch (e) {
      error = e.message;
      status = LoadStatus.error;
    }
    notifyListeners();
  }
}
