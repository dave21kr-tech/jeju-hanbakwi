import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/models/chat.dart';
import 'package:jeju_hanbakwi/models/wiki.dart';

/// 테스트에서 쓰는 명소 요약 JSON (docs/api.md 의 WikiDocSummary 모양).
Map<String, dynamic> docJson({
  String slug = 'hamdeok-beach',
  int no = 1,
  String title = '함덕해수욕장',
  String category = '해변',
  String area = '북부',
  double lat = 33.543,
  double lng = 126.669,
  List<String> tags = const ['해수욕', '아이와'],
  String updatedAt = '2026-11-01',
  String oneLiner = '에메랄드빛 얕은 바다',
  String? imageUrl,
  String? imageCredit,
}) => {
  'slug': slug,
  'no': no,
  'title': title,
  'category': category,
  'area': area,
  'indoor': false,
  'lat': lat,
  'lng': lng,
  'image_url': imageUrl,
  'image_credit': imageCredit,
  'image_source_url': null,
  'one_liner': oneLiner,
  'tags': tags,
  'updated_at': updatedAt,
};

/// 문서 한 편 JSON (요약 + 인포박스 · 단락 · 각주)
Map<String, dynamic> fullDocJson({String slug = 'hamdeok-beach', String title = '함덕해수욕장', String? imageCredit}) => {
  ...docJson(slug: slug, title: title, imageCredit: imageCredit),
  'infobox': [
    {'label': '주소', 'value': '제주시 조천읍 함덕리'},
  ],
  'sections': [
    {'id': 'overview', 'heading': '개요', 'body': '제주 북동쪽의 해수욕장이다.'},
    {'id': 'tips', 'heading': '여행 팁', 'body': '아침 일찍 가면 한적하다.'},
  ],
  'sources': ['제주관광공사 비짓제주'],
};

Map<String, dynamic> topicJson({String slug = 'food', String title = '음식', List<String> related = const ['hamdeok-beach']}) => {
  'slug': slug,
  'title': title,
  'one_liner': '흑돼지부터 고기국수까지',
  'sections': [
    {'id': 'overview', 'heading': '개요', 'body': '제주 음식 이야기.'},
  ],
  'sources': ['제주특별자치도'],
  'related': related,
  'updated_at': '2026-11-10',
};

/// 명소 셋: 북부 해변 · 동부 오름 · 남부 폭포 (번호 · 수정일 · 좌표가 서로 다름)
final sampleDocs = [
  WikiDocSummary.fromJson(docJson()),
  WikiDocSummary.fromJson(docJson(
    slug: 'seongsan-ilchulbong',
    no: 2,
    title: '성산일출봉',
    category: '오름',
    area: '동부',
    lat: 33.458,
    lng: 126.942,
    tags: ['해돋이'],
    updatedAt: '2026-11-20',
    oneLiner: '바다 위로 솟은 응회구',
  )),
  WikiDocSummary.fromJson(docJson(
    slug: 'cheonjiyeon-falls',
    no: 3,
    title: '천지연폭포',
    category: '폭포',
    area: '남부',
    lat: 33.244,
    lng: 126.559,
    tags: ['야경'],
    updatedAt: '2026-10-05',
    oneLiner: '서귀포 시내의 폭포',
  )),
];

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient. 어떤 주소가 몇 번 불렸는지 기록합니다.
class FakeApi extends ApiClient {
  FakeApi({List<WikiDocSummary>? docs, this.failDocs = false, this.failDetail = false})
    : docs = docs ?? sampleDocs,
      super(baseUrl: 'http://fake');

  List<WikiDocSummary> docs;
  bool failDocs;
  bool failDetail;
  int docsCalls = 0;

  @override
  Future<List<WikiDocSummary>> getWikiDocs() async {
    docsCalls++;
    if (failDocs) throw const ApiException('서버에 연결할 수 없어요.');
    return docs;
  }

  @override
  Future<WikiDoc?> getWikiDoc(String slug) async {
    if (failDetail) throw const ApiException('서버에 연결할 수 없어요.');
    final found = docs.where((d) => d.slug == slug);
    if (found.isEmpty) return null;
    return WikiDoc.fromJson(fullDocJson(slug: slug, title: found.first.title));
  }

  /// 챗봇: chatError 가 있으면 그 오류를, 없으면 정해 둔 답을 돌려줍니다. 보낸 질문·history 를 기록합니다.
  ApiException? chatError;
  final chatCalls = <({String message, List<Map<String, String>> history})>[];

  @override
  Future<ChatAnswer> askChat(String message, List<Map<String, String>> history) async {
    chatCalls.add((message: message, history: history));
    if (chatError != null) throw chatError!;
    return const ChatAnswer(
      answer: '비 오는 날엔 실내인 성산일출봉 대신 박물관을 추천해요.',
      sources: [
        ChatSource(kind: 'wiki', slug: 'hamdeok-beach', title: '함덕해수욕장'),
        ChatSource(kind: 'topic', slug: 'food', title: '음식'),
      ],
    );
  }

  @override
  Future<Topic?> getTopic(String slug) async {
    if (slug == 'food') return Topic.fromJson(topicJson());
    if (slug == 'transport') return Topic.fromJson(topicJson(slug: 'transport', title: '교통', related: []));
    return null;
  }
}

/// 휴대폰 크기로 앱을 띄웁니다. (넓은 화면이면 왼쪽 메뉴가 나와서 하단 탭 시험이 달라짐)
Future<void> pumpApp(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, webUrl: 'http://web.test'));
  await tester.pumpAndSettle();
}
