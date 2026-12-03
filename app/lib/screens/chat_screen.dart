import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import '../widgets/state_views.dart';
import 'doc_detail_screen.dart';
import 'topics_screen.dart';

/// 챗봇 탭 (웹 /chat 과 같은 짝): 소개 → 말풍선 목록(또는 예시 질문) → 입력창.
/// 질문은 서버(POST /wiki/chat)가 받아 위키 문서로만 답합니다. 앱은 Gemini 를 직접 부르지 않습니다.
class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  ChatController? _chat;
  final _input = TextEditingController();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _chat ??= ChatController(AppScope.of(context).api);
  }

  @override
  void dispose() {
    _chat?.dispose();
    _input.dispose();
    super.dispose();
  }

  void _ask(String question) {
    if (_chat!.pending || !canAsk(question)) return; // 보내지 않을 질문이면 입력도 그대로 둡니다
    _chat!.send(question);
    _input.clear();
  }

  @override
  Widget build(BuildContext context) {
    final chat = _chat!;
    return Scaffold(
      appBar: AppBar(title: const Text(ChatText.title)),
      body: ListenableBuilder(
        listenable: chat,
        builder: (context, _) => CenteredBody(
          maxWidth: 760,
          child: Column(
            children: [
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    const Text(ChatText.intro, style: TextStyle(color: AppColors.muted)),
                    const SizedBox(height: 16),
                    // 빈 상태: 아직 아무것도 묻지 않았을 때 예시 질문을 보여 줍니다
                    if (chat.messages.isEmpty && !chat.pending) _Examples(onTap: _ask),
                    for (final m in chat.messages) _Bubble(message: m),
                    if (chat.pending)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 8),
                        child: Row(
                          children: [
                            SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)),
                            SizedBox(width: 8),
                            Text(ChatText.thinking, style: TextStyle(color: AppColors.muted)),
                          ],
                        ),
                      ),
                    if (chat.error != null) _ErrorBox(message: chat.error!, onRetry: chat.retry),
                  ],
                ),
              ),
              _InputBar(controller: _input, pending: chat.pending, onSend: _ask),
            ],
          ),
        ),
      ),
    );
  }
}

class _Examples extends StatelessWidget {
  const _Examples({required this.onTap});
  final ValueChanged<String> onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 24),
      child: Column(
        children: [
          const Icon(Icons.smart_toy_outlined, size: 40, color: AppColors.secondary),
          const SizedBox(height: 8),
          const Text(ChatText.emptyTitle, style: TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          const Text(ChatText.emptyHint, style: TextStyle(color: AppColors.muted, fontSize: 13)),
          const SizedBox(height: 12),
          Wrap(
            alignment: WrapAlignment.center,
            spacing: 8,
            runSpacing: 8,
            children: [for (final e in ChatText.examples) ActionChip(label: Text(e), onPressed: () => onTap(e))],
          ),
        ],
      ),
    );
  }
}

/// 말풍선 하나. 내 질문은 오른쪽(감귤색), 챗봇 답은 왼쪽에 근거 문서와 함께.
class _Bubble extends StatelessWidget {
  const _Bubble({required this.message});
  final ChatMessage message;

  @override
  Widget build(BuildContext context) {
    final user = message.isUser;
    return Align(
      alignment: user ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.8),
        margin: const EdgeInsets.symmetric(vertical: 6),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: user ? AppColors.primary : AppColors.sand,
          border: user ? null : Border.all(color: AppColors.line),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(message.text, style: TextStyle(color: user ? Colors.white : AppColors.ink)),
            if (message.sources.isNotEmpty) ...[
              const SizedBox(height: 8),
              Wrap(
                spacing: 4,
                runSpacing: 4,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  const Text('${ChatText.sourcesLabel}:', style: TextStyle(color: AppColors.muted, fontSize: 13)),
                  for (final s in message.sources) _SourceLink(source: s),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// 근거 문서 링크: 명소는 문서 화면, 주제는 그 주제 한 편만 띄웁니다.
class _SourceLink extends StatelessWidget {
  const _SourceLink({required this.source});
  final ChatSource source;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () {
        if (!source.isTopic) return openDoc(context, source.slug);
        Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => Scaffold(appBar: AppBar(title: Text(source.title)), body: TopicView(slug: source.slug)),
          ),
        );
      },
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
        child: Text(
          source.title,
          style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700, fontSize: 13),
        ),
      ),
    );
  }
}

class _ErrorBox extends StatelessWidget {
  const _ErrorBox({required this.message, required this.onRetry});
  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.sand,
        border: Border.all(color: AppColors.line),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          const Icon(Icons.cloud_off, color: AppColors.muted, size: 20),
          const SizedBox(width: 8),
          Expanded(child: Text(message)),
          FilledButton(onPressed: onRetry, child: const Text('다시 시도')),
        ],
      ),
    );
  }
}

class _InputBar extends StatelessWidget {
  const _InputBar({required this.controller, required this.pending, required this.onSend});
  final TextEditingController controller;
  final bool pending;
  final ValueChanged<String> onSend;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // 글자를 칠 때마다 보내기 버튼을 켜고 끄려고 입력값을 듣습니다.
            ValueListenableBuilder(
              valueListenable: controller,
              builder: (context, value, _) {
                final ready = !pending && canAsk(value.text);
                return TextField(
                  controller: controller,
                  maxLength: maxQuestion,
                  textInputAction: TextInputAction.send,
                  // 엔터는 늘 연결해 둡니다(웹 실행에서 null ↔ 함수로 바뀌면 엔터가 먹지 않았음). 빈 질문은 컨트롤러가 거릅니다.
                  onSubmitted: onSend,
                  decoration: InputDecoration(
                    hintText: ChatText.placeholder,
                    counterText: '',
                    suffixIcon: IconButton(
                      tooltip: '보내기',
                      icon: const Icon(Icons.send),
                      color: AppColors.primary,
                      onPressed: ready ? () => onSend(controller.text) : null,
                    ),
                  ),
                );
              },
            ),
            const SizedBox(height: 4),
            const Text(ChatText.notice, style: TextStyle(color: AppColors.muted, fontSize: 12)),
          ],
        ),
      ),
    );
  }
}
