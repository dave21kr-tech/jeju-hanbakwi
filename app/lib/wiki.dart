// 위키 문서를 찾고 거르는 순수 함수 모음. 웹의 lib/wiki.ts · lib/topics.ts 를 그대로 옮겼습니다.
// 화면 없이 test/wiki_test.dart 에서 테스트합니다.
import 'dart:math' as math;

import 'models/wiki.dart';

/// 분류 목록. 홈의 분류 아이콘, 목록의 필터, 대체 그림 색이 모두 이 순서를 따릅니다.
const categories = ['오름', '해변', '폭포', '동굴', '숲', '시장', '박물관', '유적'];

/// 지역 목록 (제주를 동서남북으로 나눔)
const areas = ['동부', '서부', '남부', '북부'];

/// 홈에서 자주 찾는 태그 (검색어로 넘김)
const quickTags = ['해돋이', '비오는날', '아이와', '억새'];

/// 주제 문서 메뉴(음식 · 교통 · 역사). 웹 머리글 메뉴(lib/topics.ts 의 NAV)와 같은 순서입니다.
/// 메뉴는 서버가 꺼져도 보이도록 서버에 묻지 않고 여기 적어 둡니다.
const topicMenu = [
  (slug: 'food', label: '음식'),
  (slug: 'transport', label: '교통'),
  (slug: 'history', label: '역사'),
];

/// 목록 거르기 조건. 빈 글자는 "조건 없음" 입니다.
class DocFilter {
  final String q;
  final String category;
  final String area;

  const DocFilter({this.q = '', this.category = '', this.area = ''});

  bool get isActive => q.isNotEmpty || category.isNotEmpty || area.isNotEmpty;

  /// 바꿀 값만 넘기면 나머지 조건은 그대로 둡니다.
  DocFilter copyWith({String? q, String? category, String? area}) =>
      DocFilter(q: q ?? this.q, category: category ?? this.category, area: area ?? this.area);
}

/// 검색어는 제목·한 줄 소개·태그에서 찾고, 분류·지역은 정확히 같은 것만 남깁니다. 빈 조건은 무시합니다.
List<WikiDocSummary> findDocs(List<WikiDocSummary> docs, DocFilter filter) {
  final word = filter.q.trim().toLowerCase();
  return docs.where((doc) {
    if (word.isNotEmpty && !'${doc.title} ${doc.oneLiner} ${doc.tags.join(' ')}'.toLowerCase().contains(word)) {
      return false;
    }
    if (filter.category.isNotEmpty && doc.category != filter.category) return false;
    if (filter.area.isNotEmpty && doc.area != filter.area) return false;
    return true;
  }).toList();
}

/// 분류·지역마다 문서가 몇 개인지 셉니다. 필터 칩 옆 숫자에 씁니다. 없는 이름은 0.
Map<String, int> countBy(List<WikiDocSummary> docs, String Function(WikiDocSummary) key, List<String> names) {
  final counts = {for (final name in names) name: 0};
  for (final doc in docs) {
    counts[key(doc)] = (counts[key(doc)] ?? 0) + 1;
  }
  return counts;
}

/// 문서 번호 순서에서 앞·뒤 문서. 처음과 끝은 null (빙 돌지 않음)
({WikiDocSummary? prev, WikiDocSummary? next}) getNeighbors(List<WikiDocSummary> docs, String slug) {
  final sorted = [...docs]..sort((a, b) => a.no.compareTo(b.no));
  final index = sorted.indexWhere((doc) => doc.slug == slug);
  if (index == -1) return (prev: null, next: null);
  return (
    prev: index > 0 ? sorted[index - 1] : null,
    next: index < sorted.length - 1 ? sorted[index + 1] : null,
  );
}

/// 최근에 고친 문서부터 n개 (홈의 "최근 수정된 문서")
List<WikiDocSummary> recentDocs(List<WikiDocSummary> docs, int n) {
  final sorted = [...docs]..sort((a, b) => b.updatedAt.compareTo(a.updatedAt));
  return sorted.take(n).toList();
}

/// 두 좌표 사이 거리(km). 지구를 공으로 보고 계산하는 하버사인 공식입니다.
double distanceKm(({double lat, double lng}) a, ({double lat, double lng}) b) {
  double rad(double deg) => deg * math.pi / 180;
  final dLat = rad(b.lat - a.lat);
  final dLng = rad(b.lng - a.lng);
  final h = math.pow(math.sin(dLat / 2), 2) + math.cos(rad(a.lat)) * math.cos(rad(b.lat)) * math.pow(math.sin(dLng / 2), 2);
  return 2 * 6371 * math.asin(math.sqrt(h));
}

/// 이 문서에서 가까운 다른 문서 n개 (문서 아래 "근처 관광지")
List<WikiDocSummary> nearbyDocs(List<WikiDocSummary> docs, WikiDocSummary doc, int n) {
  final here = (lat: doc.lat, lng: doc.lng);
  final others = docs.where((other) => other.slug != doc.slug).map((other) {
    return (doc: other, km: distanceKm(here, (lat: other.lat, lng: other.lng)));
  }).toList()
    ..sort((a, b) => a.km.compareTo(b.km));
  return others.take(n).map((e) => e.doc).toList();
}

/// 주제에 적어 둔 관련 명소 slug 를 실제 문서로 바꿉니다. 없는 slug 는 조용히 뺍니다(화면이 죽지 않게).
List<WikiDocSummary> relatedDocs(Topic topic, List<WikiDocSummary> docs) =>
    [for (final slug in topic.related) ...docs.where((doc) => doc.slug == slug)];

/// 원 둘레에 n개를 같은 간격으로 놓을 위치(%)를 돌려줍니다. 첫 번째는 맨 위(12시)입니다.
/// 홈의 분류 아이콘 원에 씁니다. radius 는 상자 크기 대비 % (50 이면 상자 테두리).
List<({double left, double top})> circlePositions(int n, double radius) {
  return List.generate(n, (i) {
    final angle = 2 * math.pi * i / n - math.pi / 2; // -90도에서 시작해야 12시 방향
    return (
      left: ((50 + radius * math.cos(angle)) * 10).round() / 10,
      top: ((50 + radius * math.sin(angle)) * 10).round() / 10,
    );
  });
}

/// 서버가 주는 사진 주소를 앱에서 열 수 있는 완성된 주소로 바꿉니다.
/// 위키 사진은 웹(Next.js)의 `public/photos` 에 있어서 서버가 `/photos/x.jpg` 처럼 웹 기준으로 줍니다.
/// 브라우저는 같은 사이트라 그대로 열리지만, 앱은 웹 주소를 앞에 붙여야 열립니다.
String? photoUrl(String? imageUrl, String webUrl) {
  if (imageUrl == null || imageUrl.trim().isEmpty) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  return '$webUrl${imageUrl.startsWith('/') ? '' : '/'}$imageUrl';
}
