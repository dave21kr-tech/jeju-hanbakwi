// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 주소와 응답 모양은 docs/api.md "제주위키" 와 같습니다. 웹의 lib/api.ts 와 짝입니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/chat.dart';
import '../models/wiki.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 한국어 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 서버(FastAPI)와 통하는 **유일한 문**.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  final http.Client _client;
  final String baseUrl;

  ApiClient({http.Client? client, String? baseUrl})
    : _client = client ?? http.Client(),
      baseUrl = baseUrl ?? Config.apiUrl;

  /// 명소 문서 전체(요약). 20편 정도라 한 번에 받고, 검색·거르기는 앱에서 순수 함수(findDocs)로 합니다.
  Future<List<WikiDocSummary>> getWikiDocs() async {
    final json = await _get('/wiki') as Map<String, dynamic>?;
    final items = json?['items'];
    if (items is! List) return [];
    return items.map((e) => WikiDocSummary.fromJson(e as Map<String, dynamic>)).toList();
  }

  /// 명소 문서 한 편(본문 포함). 없는 문서면 null (화면이 "문서를 찾을 수 없어요"를 보여 줌)
  Future<WikiDoc?> getWikiDoc(String slug) async {
    final json = await _get('/wiki/${Uri.encodeComponent(slug)}');
    return json == null ? null : WikiDoc.fromJson(json as Map<String, dynamic>);
  }

  /// 주제 문서 한 편(음식 · 교통 · 역사). 없으면 null
  Future<Topic?> getTopic(String slug) async {
    final json = await _get('/topics/${Uri.encodeComponent(slug)}');
    return json == null ? null : Topic.fromJson(json as Map<String, dynamic>);
  }

  /// 챗봇에게 묻습니다. (POST /wiki/chat) 앱은 Gemini 를 직접 부르지 않고 서버를 거칩니다.
  /// 실패는 모두 [ApiException] 으로 던지고, 화면에 그대로 보여 줄 수 있는 문구를 담습니다.
  Future<ChatAnswer> askChat(String message, List<Map<String, String>> history) async {
    final http.Response res;
    try {
      res = await _client
          .post(
            Uri.parse('$baseUrl/wiki/chat'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'message': message, 'history': history}),
          )
          // AI 는 문서를 읽고 답하느라 목록보다 오래 걸립니다(서버도 AI 를 20초까지 기다림).
          .timeout(const Duration(seconds: 30));
    } catch (_) {
      throw const ApiException('서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.');
    }
    final code = res.statusCode;
    if (code == 503) throw const ApiException('챗봇이 아직 준비되지 않았어요. (서버에 AI 키가 없어요)', statusCode: 503);
    if (code == 502) throw const ApiException('AI 가 답하지 못했어요. 잠시 뒤 다시 물어봐 주세요.', statusCode: 502);
    if (code == 422) throw const ApiException('질문을 1~300자로 적어 주세요.', statusCode: 422);
    if (code < 200 || code >= 300) throw ApiException('서버가 응답하지 못했어요. ($code)', statusCode: code);
    try {
      return ChatAnswer.fromJson(jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>);
    } on FormatException {
      throw ApiException('서버 응답을 읽을 수 없어요.', statusCode: code);
    }
  }

  /// 404 는 "없는 문서" 라서 null 로 돌려주고, 나머지 실패는 [ApiException] 으로 던집니다(웹의 getJson 과 같은 규칙).
  Future<Object?> _get(String path) async {
    final http.Response res;
    try {
      res = await _client.get(Uri.parse('$baseUrl$path')).timeout(const Duration(seconds: 15));
    } catch (_) {
      throw const ApiException('서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.');
    }
    if (res.statusCode == 404) return null;
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw ApiException('서버가 응답하지 못했어요. (${res.statusCode})', statusCode: res.statusCode);
    }
    try {
      // 한글이 깨지지 않게 바이트에서 UTF-8 로 직접 읽습니다.
      return jsonDecode(utf8.decode(res.bodyBytes));
    } on FormatException {
      throw ApiException('서버 응답을 읽을 수 없어요.', statusCode: res.statusCode);
    }
  }
}
