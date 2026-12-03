import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/chat.dart';
import 'safe_notifier.dart';

/// 챗봇 대화 상태: 말풍선 목록 · 답을 기다리는 중인지 · 오류. (웹의 hooks/useChat.ts 와 짝)
/// 서버 부르기는 [ApiClient.askChat] 만 씁니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController(this._api);
  final ApiClient _api;

  final List<ChatMessage> messages = [];
  bool pending = false;
  String? error;

  /// 실패한 질문. "다시 시도" 로 같은 질문을 다시 보낼 때 씁니다.
  String? failedQuestion;

  Future<void> send(String text) async {
    final question = text.trim();
    if (pending || !canAsk(question)) return;
    // 직전 질문이 실패했다면 답 없는 그 말풍선은 빼고 이어 갑니다. (다시 시도 · 새 질문 모두)
    if (failedQuestion != null && messages.isNotEmpty) messages.removeLast();
    final history = toHistory(messages);
    messages.add(ChatMessage(role: 'user', text: question));
    error = null;
    failedQuestion = null;
    pending = true;
    notifyListeners();
    try {
      final reply = await _api.askChat(question, history);
      if (isDisposed) return;
      messages.add(ChatMessage(role: 'model', text: reply.answer, sources: reply.sources));
    } on ApiException catch (e) {
      error = e.message;
      failedQuestion = question;
    }
    pending = false;
    notifyListeners();
  }

  Future<void> retry() async {
    final question = failedQuestion;
    if (question != null) await send(question);
  }
}
