import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/chat.dart';

/// 챗봇 순수 함수 (웹 lib/chat.test.ts 와 같은 약속)
void main() {
  test('history 는 최근 6개만, role·text 만 보낸다', () {
    final messages = [
      for (var i = 0; i < 9; i++) ChatMessage(role: i.isEven ? 'user' : 'model', text: '말$i'),
    ];
    final history = toHistory(messages);
    expect(history.map((h) => h['text']), ['말3', '말4', '말5', '말6', '말7', '말8']);
    expect(history.first, {'role': 'model', 'text': '말3'});
    expect(toHistory([]), isEmpty);
  });

  test('긴 답은 서버 한도(1000자)에 맞춰 자른다', () {
    final history = toHistory([ChatMessage(role: 'model', text: '가' * 1200)]);
    expect(history.single['text']!.length, 1000);
  });

  test('빈칸만 있거나 300자를 넘는 질문은 보내지 않는다', () {
    expect(canAsk('  '), isFalse);
    expect(canAsk('비 오는 날?'), isTrue);
    expect(canAsk('가' * 300), isTrue);
    expect(canAsk('가' * 301), isFalse);
  });

  test('근거 문서: 빈 칸이 와도 죽지 않는다', () {
    final answer = ChatAnswer.fromJson({'answer': null, 'sources': null});
    expect(answer.answer, '');
    expect(answer.sources, isEmpty);
  });
}
