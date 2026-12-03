import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/controllers/page_loader.dart';
import 'package:jeju_hanbakwi/controllers/wiki_store.dart';
import 'package:jeju_hanbakwi/wiki.dart';

import 'support.dart';

/// 컨트롤러는 화면 없이 시험합니다.
void main() {
  group('WikiStore', () {
    test('처음 한 번만 받고, 받은 뒤에는 다시 묻지 않는다', () async {
      final api = FakeApi();
      final store = WikiStore(api);
      await store.ensureLoaded();
      await store.ensureLoaded();
      expect(api.docsCalls, 1);
      expect(store.docs!.length, 3);
      expect(store.error, isNull);
    });

    test('실패하면 오류 문구를 두고, 다시 시도하면 받는다', () async {
      final api = FakeApi(failDocs: true);
      final store = WikiStore(api);
      await store.ensureLoaded();
      expect(store.docs, isNull);
      expect(store.error, contains('연결할 수 없어요'));
      api.failDocs = false;
      await store.reload();
      expect(store.docs, isNotNull);
      expect(store.error, isNull);
      expect(store.loading, isFalse);
    });
  });

  group('PageLoader', () {
    test('값이 오면 ready, null 이면 notFound', () async {
      final ready = PageLoader<int>(() async => 7);
      await ready.load();
      expect(ready.status, LoadStatus.ready);
      expect(ready.data, 7);

      final missing = PageLoader<int>(() async => null);
      await missing.load();
      expect(missing.status, LoadStatus.notFound);
    });

    test('ApiException 이면 error 와 문구', () async {
      final loader = PageLoader<int>(() async => throw const ApiException('꺼짐'));
      await loader.load();
      expect(loader.status, LoadStatus.error);
      expect(loader.error, '꺼짐');
    });

    test('닫힌 뒤에 응답이 와도 오류가 나지 않는다', () async {
      final loader = PageLoader<int>(() async => 1);
      final future = loader.load();
      loader.dispose();
      await future;
    });
  });

  group('ShellController', () {
    test('goWiki 는 조건을 통째로 바꾸고 명소 탭으로 간다', () {
      final shell = ShellController()..updateWikiFilter(area: '동부');
      shell.goWiki(const DocFilter(q: '해돋이'));
      expect(shell.tab, ShellController.wikiTab);
      expect(shell.wikiFilter.q, '해돋이');
      expect(shell.wikiFilter.area, '');
    });

    test('updateWikiFilter 는 준 조건만 바꾼다', () {
      final shell = ShellController()..goWiki(const DocFilter(q: '숲', area: '서부'));
      shell.updateWikiFilter(category: '오름');
      expect(shell.wikiFilter.q, '숲');
      expect(shell.wikiFilter.area, '서부');
      expect(shell.wikiFilter.category, '오름');
      expect(shell.wikiFilter.isActive, isTrue);
    });
  });

  group('ChatController', () {
    test('질문 → 답 말풍선, 다음 질문에는 앞 대화를 history 로 보낸다', () async {
      final api = FakeApi();
      final chat = ChatController(api);
      await chat.send('  비 오는 날?  ');
      expect(chat.messages.map((m) => m.role), ['user', 'model']);
      expect(chat.messages.first.text, '비 오는 날?');
      expect(chat.messages.last.sources.length, 2);
      expect(chat.pending, isFalse);
      await chat.send('그중 아이랑?');
      expect(api.chatCalls.last.history.map((h) => h['role']), ['user', 'model']);
    });

    test('빈 질문은 보내지 않는다', () async {
      final api = FakeApi();
      await ChatController(api).send('   ');
      expect(api.chatCalls, isEmpty);
    });

    test('실패하면 오류를 두고, 다시 시도하면 질문 말풍선을 두 번 쌓지 않는다', () async {
      final api = FakeApi()..chatError = const ApiException('서버에 연결할 수 없어요.');
      final chat = ChatController(api);
      await chat.send('노을?');
      expect(chat.error, contains('연결할 수 없어요'));
      expect(chat.messages.length, 1);
      api.chatError = null;
      await chat.retry();
      expect(chat.error, isNull);
      expect(chat.messages.map((m) => m.role), ['user', 'model']);
      // 실패한 질문은 history 에 넣지 않습니다
      expect(api.chatCalls.last.history, isEmpty);
    });
  });
}
