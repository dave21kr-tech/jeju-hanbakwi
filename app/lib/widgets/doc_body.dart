import 'package:flutter/material.dart';

import '../models/wiki.dart';
import '../theme.dart';

/// 문서 본문: 목차 → 번호 붙은 단락 카드 → 각주. 관광지 문서와 주제 문서(음식 · 교통 · 역사)가 함께 씁니다.
/// 웹은 왼쪽 고정 목차 + 오른쪽 단락이지만, 휴대폰 폭에서는 위아래로 쌓습니다.
/// 목차를 누르면 그 단락까지 스크롤합니다. 그래서 바깥에 스크롤 뷰(SingleChildScrollView 등)가 있어야 합니다.
class DocBody extends StatefulWidget {
  const DocBody({super.key, required this.sections, required this.sources, required this.updatedAt, this.footer});
  final List<WikiSection> sections;
  final List<String> sources;
  final String updatedAt;

  /// 각주 아래에 붙일 것(문서 화면의 분류 상자 등)
  final Widget? footer;

  @override
  State<DocBody> createState() => _DocBodyState();
}

class _DocBodyState extends State<DocBody> {
  // 단락마다 위치를 찾기 위한 열쇠. 마지막 하나는 각주.
  late List<GlobalKey> _keys = _makeKeys();

  List<GlobalKey> _makeKeys() => List.generate(widget.sections.length + 1, (_) => GlobalKey());

  @override
  void didUpdateWidget(DocBody oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.sections.length != widget.sections.length) _keys = _makeKeys();
  }

  void _jump(int index) {
    final target = _keys[index].currentContext;
    if (target != null) {
      Scrollable.ensureVisible(target, duration: const Duration(milliseconds: 300), alignment: 0.05);
    }
  }

  @override
  Widget build(BuildContext context) {
    final toc = [...widget.sections.map((s) => s.heading), '각주'];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('목차', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.muted)),
              const SizedBox(height: 6),
              for (var i = 0; i < toc.length; i++)
                InkWell(
                  onTap: () => _jump(i),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Text.rich(
                      TextSpan(
                        children: [
                          TextSpan(text: '${i + 1}. ', style: const TextStyle(color: AppColors.secondary)),
                          TextSpan(text: toc[i]),
                        ],
                      ),
                      style: const TextStyle(fontSize: 14),
                    ),
                  ),
                ),
              const SizedBox(height: 6),
              Text('마지막 수정 ${widget.updatedAt}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            ],
          ),
        ),
        for (var i = 0; i < widget.sections.length; i++) ...[
          const SizedBox(height: 12),
          _Box(
            key: _keys[i],
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _Heading(number: i + 1, text: widget.sections[i].heading),
                const SizedBox(height: 8),
                Text(widget.sections[i].body, style: const TextStyle(fontSize: 15, height: 1.6)),
              ],
            ),
          ),
        ],
        const SizedBox(height: 12),
        _Box(
          key: _keys.last,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _Heading(number: widget.sections.length + 1, text: '각주'),
              const SizedBox(height: 8),
              for (var i = 0; i < widget.sources.length; i++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Text('${i + 1}. ${widget.sources[i]}', style: const TextStyle(fontSize: 13, color: AppColors.muted)),
                ),
            ],
          ),
        ),
        if (widget.footer != null) ...[const SizedBox(height: 12), widget.footer!],
      ],
    );
  }
}

class _Heading extends StatelessWidget {
  const _Heading({required this.number, required this.text});
  final int number;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Text.rich(
      TextSpan(
        children: [
          TextSpan(text: '$number. ', style: const TextStyle(color: AppColors.secondary)),
          TextSpan(text: text),
        ],
      ),
      style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700),
    );
  }
}

/// 흰 바탕 + 얇은 테두리 + 둥근 모서리 상자
class _Box extends StatelessWidget {
  const _Box({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: child,
    );
  }
}

/// 인포박스: 문서의 핵심 정보를 표 하나로 요약합니다. (나무위키·위키백과의 요약 표)
class Infobox extends StatelessWidget {
  const Infobox({super.key, required this.rows});
  final List<InfoRow> rows;

  @override
  Widget build(BuildContext context) {
    if (rows.isEmpty) return const SizedBox.shrink();
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Column(
        children: [
          for (var i = 0; i < rows.length; i++)
            DecoratedBox(
              decoration: BoxDecoration(
                border: i == rows.length - 1 ? null : const Border(bottom: BorderSide(color: AppColors.line)),
              ),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      width: 112,
                      color: AppColors.sand,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      child: Text(
                        rows[i].label,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.muted),
                      ),
                    ),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        child: Text(rows[i].value, style: const TextStyle(fontSize: 13)),
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
