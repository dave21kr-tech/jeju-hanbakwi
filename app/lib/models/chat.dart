/// 챗봇과 주고받는 자료 모양. docs/api.md "POST /wiki/chat" 과 같고, 웹의 lib/chat.ts 와 짝입니다.
library;

/// 답의 근거 문서. kind 가 'wiki' 면 명소 문서, 'topic' 이면 주제 문서(음식 · 교통 · 역사).
class ChatSource {
  final String kind;
  final String slug;
  final String title;

  const ChatSource({required this.kind, required this.slug, required this.title});

  bool get isTopic => kind == 'topic';

  factory ChatSource.fromJson(Map<String, dynamic> json) => ChatSource(
    kind: json['kind'] as String? ?? 'wiki',
    slug: json['slug'] as String? ?? '',
    title: json['title'] as String? ?? '',
  );
}

class ChatAnswer {
  final String answer;
  final List<ChatSource> sources;

  const ChatAnswer({required this.answer, this.sources = const []});

  factory ChatAnswer.fromJson(Map<String, dynamic> json) => ChatAnswer(
    answer: json['answer'] as String? ?? '',
    sources: [
      for (final s in json['sources'] as List? ?? const []) ChatSource.fromJson(s as Map<String, dynamic>),
    ],
  );
}

/// 화면에 쌓이는 말풍선 하나. role 은 'user'(내 질문) 또는 'model'(챗봇 답).
class ChatMessage {
  final String role;
  final String text;
  final List<ChatSource> sources;

  const ChatMessage({required this.role, required this.text, this.sources = const []});

  bool get isUser => role == 'user';
}

/// 서버는 최근 6개만 쓰므로 그보다 많이 보낼 필요가 없습니다.
const maxHistory = 6;
const maxQuestion = 300;

/// 지금까지의 대화를 서버에 보낼 history 로 바꿉니다. (최근 6개, 서버 글자 수 한도 1000자에 맞춰 자름)
List<Map<String, String>> toHistory(List<ChatMessage> messages) {
  final recent = messages.length > maxHistory ? messages.sublist(messages.length - maxHistory) : messages;
  return [
    for (final m in recent) {'role': m.role, 'text': m.text.length > 1000 ? m.text.substring(0, 1000) : m.text},
  ];
}

/// 보낼 수 있는 질문인지: 빈칸만 있거나 너무 길면 보내지 않습니다(서버의 422 를 미리 막음).
bool canAsk(String text) {
  final trimmed = text.trim();
  return trimmed.isNotEmpty && trimmed.length <= maxQuestion;
}
