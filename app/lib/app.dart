import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'brand.dart';
import 'config.dart';
import 'controllers/wiki_store.dart';
import 'screens/home_shell.dart';
import 'theme.dart';

/// 앱의 뿌리. api 와 웹 주소를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, this.webUrl});
  final ApiClient api;

  /// 주지 않으면 env.json 의 WEB_URL 을 씁니다.
  final String? webUrl;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController();
  late final WikiStore _wiki = WikiStore(widget.api)..ensureLoaded();

  @override
  void dispose() {
    _wiki.dispose();
    _shell.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      wiki: _wiki,
      shell: _shell,
      webUrl: widget.webUrl ?? Config.webUrl,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const HomeShell(),
      ),
    );
  }
}
