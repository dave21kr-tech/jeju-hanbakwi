import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/models/wiki.dart';

import 'support.dart';

/// 가짜 서버(MockClient)를 꽂아 주소 · 응답 읽기 · 오류 바꾸기를 확인합니다.
ApiClient clientWith(Future<http.Response> Function(http.Request) handler) =>
    ApiClient(client: MockClient(handler), baseUrl: 'http://api.test');

http.Response jsonResponse(Object body, [int status = 200]) =>
    http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json'});

void main() {
  test('getWikiDocs 는 GET /wiki 의 items 를 한글 그대로 읽는다', () async {
    late Uri called;
    final api = clientWith((req) async {
      called = req.url;
      return jsonResponse({'items': [docJson()], 'total': 1});
    });
    final docs = await api.getWikiDocs();
    expect(called.toString(), 'http://api.test/wiki');
    expect(docs.single.title, '함덕해수욕장');
    expect(docs.single.tags, ['해수욕', '아이와']);
  });

  test('getWikiDoc 은 slug 를 주소에 넣고 본문까지 읽는다', () async {
    late Uri called;
    final api = clientWith((req) async {
      called = req.url;
      return jsonResponse(fullDocJson());
    });
    final doc = await api.getWikiDoc('hamdeok-beach');
    expect(called.path, '/wiki/hamdeok-beach');
    expect(doc!.summary.title, '함덕해수욕장');
    expect(doc.infobox.single.label, '주소');
    expect(doc.sections.map((s) => s.id), ['overview', 'tips']);
    expect(doc.sources, ['제주관광공사 비짓제주']);
  });

  test('404 면 null (없는 문서)', () async {
    final api = clientWith((_) async => jsonResponse({'detail': '문서를 찾을 수 없습니다.'}, 404));
    expect(await api.getWikiDoc('nope'), isNull);
    expect(await api.getTopic('nope'), isNull);
  });

  test('500 이면 상태 코드를 담은 ApiException', () async {
    final api = clientWith((_) async => jsonResponse({'detail': 'x'}, 500));
    await expectLater(
      api.getWikiDocs(),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 500)),
    );
  });

  test('서버에 닿지 못하면 한국어 메시지의 ApiException', () async {
    final api = clientWith((_) async => throw http.ClientException('연결 거부'));
    await expectLater(
      api.getTopic('food'),
      throwsA(isA<ApiException>().having((e) => e.message, 'message', contains('연결할 수 없어요'))),
    );
  });

  test('getTopic 은 관련 명소 slug 까지 읽는다', () async {
    final api = clientWith((_) async => jsonResponse(topicJson()));
    final topic = await api.getTopic('food');
    expect(topic!.title, '음식');
    expect(topic.related, ['hamdeok-beach']);
  });

  test('모델은 빈 칸(null)이 와도 죽지 않는다', () {
    final doc = WikiDoc.fromJson({'slug': 'x', 'tags': null, 'infobox': null, 'sections': null, 'sources': null});
    expect(doc.summary.tags, isEmpty);
    expect(doc.infobox, isEmpty);
    expect(doc.sections, isEmpty);
    expect(doc.summary.imageUrl, isNull);
  });
}
