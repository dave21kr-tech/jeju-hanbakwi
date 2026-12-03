import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';

import 'support.dart';

/// 지금 보이는 세로 스크롤 영역. (가로로 미는 칩 줄 · 탭 띠도 스크롤 영역이라 골라 줘야 합니다)
final vertical = find
    .byWidgetPredicate((w) => w is Scrollable && w.axisDirection == AxisDirection.down)
    .first;

/// 화면 시험: 가짜 서버(FakeApi)로 앱을 띄워 웹과 같은 내용이 보이는지 확인합니다.
void main() {
  testWidgets('홈: 소개 · 문서 수 버튼 · 최근 수정된 문서가 보인다', (tester) async {
    await pumpApp(tester, FakeApi());
    expect(find.textContaining('제주에 꼭 가야 하는 이유'), findsOneWidget);
    expect(find.text('명소 3곳 모두 보기'), findsOneWidget);
    expect(find.text('최근 수정된 문서'), findsOneWidget);
    // 분류 원의 분류 8개 중 하나
    expect(find.text('박물관'), findsWidgets);
  });

  testWidgets('서버가 꺼져 있으면 홈이 죽지 않고 다시 시도 버튼을 보여 준다', (tester) async {
    final api = FakeApi(failDocs: true);
    await pumpApp(tester, api);
    expect(find.text('다시 시도'), findsWidgets);
    api.failDocs = false;
    await tester.tap(find.text('다시 시도').first);
    await tester.pumpAndSettle();
    expect(find.text('명소 3곳 모두 보기'), findsOneWidget);
  });

  testWidgets('홈의 태그를 누르면 명소 탭이 그 검색어로 걸러진다', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('#해돋이'));
    await tester.pumpAndSettle();
    expect(find.text('제주 명소'), findsOneWidget);
    expect(find.textContaining("검색어 '해돋이'"), findsOneWidget);
    expect(find.text('성산일출봉'), findsOneWidget);
    expect(find.text('함덕해수욕장'), findsNothing);
  });

  testWidgets('명소 목록: 분류 칩으로 거르고, 맞는 게 없으면 안내와 지우기 버튼', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('명소').last); // 하단 탭
    await tester.pumpAndSettle();
    expect(find.text('함덕해수욕장'), findsOneWidget);

    await tester.ensureVisible(find.text('폭포 1')); // 가로로 밀어야 보이는 칩
    await tester.pumpAndSettle();
    await tester.tap(find.text('폭포 1'));
    await tester.pumpAndSettle();
    expect(find.text('천지연폭포'), findsOneWidget);
    expect(find.text('함덕해수욕장'), findsNothing);

    await tester.ensureVisible(find.text('서부 0'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('서부 0'));
    await tester.pumpAndSettle();
    expect(find.textContaining('조건에 맞는 문서가 없어요'), findsOneWidget);

    await tester.tap(find.text('조건 모두 지우기').first);
    await tester.pumpAndSettle();
    expect(find.text('함덕해수욕장'), findsOneWidget);
  });

  testWidgets('카드를 누르면 문서 화면: 인포박스 · 목차 · 단락 · 각주 · 분류 상자', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('명소').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('성산일출봉'));
    await tester.pumpAndSettle();

    expect(find.text('제주시 조천읍 함덕리'), findsOneWidget); // 인포박스
    expect(find.text('목차'), findsOneWidget);
    expect(find.text('제주 북동쪽의 해수욕장이다.'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('분류: '), 300, scrollable: vertical);
    expect(find.textContaining('제주관광공사 비짓제주'), findsOneWidget);
    // 앞뒤 문서 띠: 2번 문서의 앞은 1번(함덕), 뒤는 3번(천지연)
    await tester.scrollUntilVisible(find.byIcon(Icons.chevron_left), -300, scrollable: vertical);
    expect(find.byIcon(Icons.chevron_right), findsOneWidget);
  });

  testWidgets('문서 화면의 태그를 누르면 첫 화면으로 돌아가 명소 목록을 거른다', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('명소').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('함덕해수욕장'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('#아이와'));
    await tester.pumpAndSettle();
    expect(find.text('제주 명소'), findsOneWidget);
    expect(find.textContaining("검색어 '아이와'"), findsOneWidget);
  });

  testWidgets('없는 문서면 안내를 보여 준다', (tester) async {
    final api = FakeApi();
    await pumpApp(tester, api);
    await tester.tap(find.text('명소').last);
    await tester.pumpAndSettle();
    api.docs = []; // 목록은 받아 둔 채로, 문서 한 편을 물으면 404 가 되게
    await tester.tap(find.text('함덕해수욕장'));
    await tester.pumpAndSettle();
    expect(find.textContaining('문서를 찾을 수 없어요'), findsOneWidget);
  });

  testWidgets('문서를 못 받으면 다시 시도 버튼', (tester) async {
    await pumpApp(tester, FakeApi(failDetail: true));
    await tester.tap(find.text('명소').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('함덕해수욕장'));
    await tester.pumpAndSettle();
    expect(find.text('다시 시도'), findsOneWidget);
  });

  testWidgets('이야기 탭: 음식 주제와 함께 볼 명소, 교통 탭으로 바꾸기', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('이야기'));
    await tester.pumpAndSettle();
    expect(find.text('흑돼지부터 고기국수까지'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('함께 보면 좋은 명소'), 300, scrollable: vertical);
    expect(find.text('함덕해수욕장'), findsOneWidget);

    await tester.tap(find.text('교통'));
    await tester.pumpAndSettle();
    expect(find.text('제주 교통'), findsOneWidget);
  });

  testWidgets('하르방 탭: 맵 두 개를 고를 수 있다', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('하르방'));
    await tester.pumpAndSettle();
    expect(find.textContaining('곶자왈 숲'), findsOneWidget);
    expect(find.textContaining('제주 바닷가'), findsOneWidget);
  });

  testWidgets('챗봇 탭: 예시 질문 → 답과 근거 문서, 근거를 누르면 문서 화면', (tester) async {
    await pumpApp(tester, FakeApi());
    await tester.tap(find.text('챗봇'));
    await tester.pumpAndSettle();
    expect(find.text('무엇이든 물어보세요'), findsOneWidget);
    await tester.tap(find.text('비 오는 날 갈 만한 곳?'));
    await tester.pumpAndSettle();
    expect(find.textContaining('박물관을 추천해요'), findsOneWidget);
    expect(find.text('근거 문서:'), findsOneWidget);
    await tester.tap(find.text('함덕해수욕장'));
    await tester.pumpAndSettle();
    expect(find.text('제주 북동쪽의 해수욕장이다.'), findsOneWidget);
  });

  testWidgets('챗봇 탭: 서버가 꺼져 있으면 오류와 다시 시도, 화면은 그대로', (tester) async {
    final api = FakeApi()..chatError = const ApiException('서버에 연결할 수 없어요.');
    await pumpApp(tester, api);
    await tester.tap(find.text('챗봇'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).last, '노을 보기 좋은 곳은?');
    await tester.pump(); // 글자가 들어가야 보내기가 켜집니다
    await tester.testTextInput.receiveAction(TextInputAction.send);
    await tester.pumpAndSettle();
    expect(find.text('서버에 연결할 수 없어요.'), findsOneWidget);
    api.chatError = null;
    await tester.tap(find.text('다시 시도'));
    await tester.pumpAndSettle();
    expect(find.textContaining('박물관을 추천해요'), findsOneWidget);
    expect(find.text('노을 보기 좋은 곳은?'), findsOneWidget);
  });
}
