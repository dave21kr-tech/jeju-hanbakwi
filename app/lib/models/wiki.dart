// 위키 문서의 모양. 서버 응답(docs/api.md "제주위키")과 같은 모양이고, 웹의 wiki-types.ts 와 짝입니다.

/// 문서 안의 한 단락 (개요 → 역사 → 가는 법 → 볼거리 → 여행 팁)
class WikiSection {
  final String id; // 목차에서 바로 이동할 때 쓰는 영문 이름
  final String heading;
  final String body;

  const WikiSection({required this.id, required this.heading, required this.body});

  factory WikiSection.fromJson(Map<String, dynamic> json) => WikiSection(
    id: (json['id'] ?? '') as String,
    heading: (json['heading'] ?? '') as String,
    body: (json['body'] ?? '') as String,
  );
}

/// 인포박스 한 줄 (예: "주소" / "제주시 구좌읍")
class InfoRow {
  final String label;
  final String value;

  const InfoRow({required this.label, required this.value});

  factory InfoRow.fromJson(Map<String, dynamic> json) =>
      InfoRow(label: (json['label'] ?? '') as String, value: (json['value'] ?? '') as String);
}

/// 목록(GET /wiki)에 오는 요약. 본문(인포박스·단락·각주)이 빠져 있습니다.
class WikiDocSummary {
  final String slug; // 주소에 쓰는 영문 이름 (seongsan-ilchulbong)
  final int no; // 문서 번호. 앞뒤 문서 순서에만 씁니다
  final String title;
  final String category; // 오름 · 해변 · 폭포 …
  final String area; // 동부 · 서부 · 남부 · 북부
  final bool indoor;
  final double lat;
  final double lng;

  /// 서버는 `/photos/x.jpg` 처럼 웹 기준 주소를 줍니다. 화면은 `photoUrl()` 로 완성된 주소로 바꿔 씁니다.
  final String? imageUrl;
  final String? imageCredit; // 사진이 있으면 화면에 반드시 표시
  final String? imageSourceUrl;
  final String oneLiner;
  final List<String> tags;
  final String updatedAt; // YYYY-MM-DD

  const WikiDocSummary({
    required this.slug,
    required this.no,
    required this.title,
    required this.category,
    required this.area,
    required this.indoor,
    required this.lat,
    required this.lng,
    this.imageUrl,
    this.imageCredit,
    this.imageSourceUrl,
    required this.oneLiner,
    required this.tags,
    required this.updatedAt,
  });

  factory WikiDocSummary.fromJson(Map<String, dynamic> json) => WikiDocSummary(
    slug: json['slug'] as String,
    no: (json['no'] as num?)?.toInt() ?? 0,
    title: (json['title'] ?? '') as String,
    category: (json['category'] ?? '') as String,
    area: (json['area'] ?? '') as String,
    indoor: json['indoor'] == true,
    lat: (json['lat'] as num?)?.toDouble() ?? 0,
    lng: (json['lng'] as num?)?.toDouble() ?? 0,
    imageUrl: json['image_url'] as String?,
    imageCredit: json['image_credit'] as String?,
    imageSourceUrl: json['image_source_url'] as String?,
    oneLiner: (json['one_liner'] ?? '') as String,
    tags: _strings(json['tags']),
    updatedAt: (json['updated_at'] ?? '') as String,
  );
}

/// 문서 한 편(GET /wiki/{slug}). 요약 [summary] 에 인포박스 · 단락 · 각주가 더해집니다.
/// 상속 대신 요약을 안에 담아, 목록 계산(근처 관광지 등)에는 [summary] 를 그대로 넘깁니다.
class WikiDoc {
  final WikiDocSummary summary;
  final List<InfoRow> infobox;
  final List<WikiSection> sections;
  final List<String> sources;

  const WikiDoc({required this.summary, required this.infobox, required this.sections, required this.sources});

  factory WikiDoc.fromJson(Map<String, dynamic> json) => WikiDoc(
    summary: WikiDocSummary.fromJson(json),
    infobox: _list(json['infobox'], InfoRow.fromJson),
    sections: _list(json['sections'], WikiSection.fromJson),
    sources: _strings(json['sources']),
  );
}

/// 주제 문서 (음식 · 교통 · 역사): 관광지 하나가 아니라 제주 전체에 걸친 이야기
class Topic {
  final String slug; // food · transport · history
  final String title;
  final String oneLiner;
  final List<WikiSection> sections;
  final List<String> sources;
  final List<String> related; // 함께 보면 좋은 명소 문서의 slug
  final String updatedAt;

  const Topic({
    required this.slug,
    required this.title,
    required this.oneLiner,
    required this.sections,
    required this.sources,
    required this.related,
    required this.updatedAt,
  });

  factory Topic.fromJson(Map<String, dynamic> json) => Topic(
    slug: json['slug'] as String,
    title: (json['title'] ?? '') as String,
    oneLiner: (json['one_liner'] ?? '') as String,
    sections: _list(json['sections'], WikiSection.fromJson),
    sources: _strings(json['sources']),
    related: _strings(json['related']),
    updatedAt: (json['updated_at'] ?? '') as String,
  );
}

// 서버가 빈 칸(null)을 보내도 화면이 죽지 않게 빈 목록으로 바꿉니다.
List<String> _strings(Object? value) => value is List ? value.map((e) => '$e').toList() : const [];

List<T> _list<T>(Object? value, T Function(Map<String, dynamic>) fromJson) =>
    value is List ? value.map((e) => fromJson(e as Map<String, dynamic>)).toList() : <T>[];
