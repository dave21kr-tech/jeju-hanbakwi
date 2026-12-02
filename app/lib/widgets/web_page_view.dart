import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// 웹에서 만든 화면(돌하르방 힐링 3D)을 앱 안에 띄우는 웹뷰.
/// 3D 를 앱에서 다시 만들지 않고 웹 화면을 그대로 씁니다. 그래서 웹(Next.js)이 켜져 있어야 보입니다.
class WebPageView extends StatefulWidget {
  const WebPageView({super.key, required this.url});
  final String url;

  @override
  State<WebPageView> createState() => _WebPageViewState();
}

class _WebPageViewState extends State<WebPageView> {
  late final WebViewController _controller;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController();
    // 3D 화면은 자바스크립트로 그립니다. 크롬(Flutter 웹)에서는 iframe 으로 뜨고 이 설정이 필요 없습니다(부르면 오류).
    if (!kIsWeb) _controller.setJavaScriptMode(JavaScriptMode.unrestricted);
    _controller.loadRequest(Uri.parse(widget.url));
  }

  @override
  Widget build(BuildContext context) {
    return WebViewWidget(
      controller: _controller,
      // 손가락 움직임을 바깥 화면이 아니라 웹 화면이 먼저 받게 합니다(돌하르방 움직이기 · 둘러보기).
      gestureRecognizers: {Factory<OneSequenceGestureRecognizer>(() => EagerGestureRecognizer())},
    );
  }
}
