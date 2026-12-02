import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/hareubang.dart';
import 'package:jeju_hanbakwi/models/wiki.dart';
import 'package:jeju_hanbakwi/wiki.dart';

import 'support.dart';

/// 순수 함수(lib/wiki.dart) — 웹의 lib/wiki.test.ts 와 같은 규칙을 확인합니다.
void main() {
  group('findDocs', () {
    test('빈 조건이면 모두 돌려준다', () {
      expect(findDocs(sampleDocs, const DocFilter()).length, 3);
    });
    test('검색어는 제목 · 한 줄 소개 · 태그에서 찾고 대소문자·앞뒤 공백을 무시한다', () {
      expect(findDocs(sampleDocs, const DocFilter(q: '성산')).map((d) => d.slug), ['seongsan-ilchulbong']);
      expect(findDocs(sampleDocs, const DocFilter(q: ' 응회구 ')).single.slug, 'seongsan-ilchulbong');
      expect(findDocs(sampleDocs, const DocFilter(q: '야경')).single.slug, 'cheonjiyeon-falls');
    });
    test('분류와 지역은 정확히 같은 것만 남기고, 조건끼리는 모두 맞아야 한다', () {
      expect(findDocs(sampleDocs, const DocFilter(category: '해변')).single.slug, 'hamdeok-beach');
      expect(findDocs(sampleDocs, const DocFilter(category: '해변', area: '동부')), isEmpty);
    });
  });

  test('countBy 는 이름마다 개수를 세고 없는 이름은 0', () {
    final counts = countBy(sampleDocs, (d) => d.area, areas);
    expect(counts, {'동부': 1, '서부': 0, '남부': 1, '북부': 1});
  });

  group('getNeighbors', () {
    test('문서 번호 순서로 앞뒤를 찾는다', () {
      final n = getNeighbors(sampleDocs.reversed.toList(), 'seongsan-ilchulbong');
      expect(n.prev?.slug, 'hamdeok-beach');
      expect(n.next?.slug, 'cheonjiyeon-falls');
    });
    test('처음과 끝은 null, 없는 문서면 둘 다 null', () {
      expect(getNeighbors(sampleDocs, 'hamdeok-beach').prev, isNull);
      expect(getNeighbors(sampleDocs, 'cheonjiyeon-falls').next, isNull);
      final none = getNeighbors(sampleDocs, 'nope');
      expect(none.prev, isNull);
      expect(none.next, isNull);
    });
  });

  test('recentDocs 는 최근에 고친 순으로 n개', () {
    expect(recentDocs(sampleDocs, 2).map((d) => d.slug), ['seongsan-ilchulbong', 'hamdeok-beach']);
  });

  test('distanceKm: 함덕 ~ 성산은 약 28km', () {
    final km = distanceKm((lat: 33.543, lng: 126.669), (lat: 33.458, lng: 126.942));
    expect(km, closeTo(27, 2));
  });

  test('nearbyDocs 는 자기 자신을 빼고 가까운 순', () {
    final near = nearbyDocs(sampleDocs, sampleDocs.first, 2);
    expect(near.map((d) => d.slug), ['seongsan-ilchulbong', 'cheonjiyeon-falls']);
  });

  test('relatedDocs 는 주제의 slug 를 문서로 바꾸고 없는 slug 는 뺀다', () {
    final topic = Topic.fromJson(topicJson(related: ['cheonjiyeon-falls', 'missing', 'hamdeok-beach']));
    expect(relatedDocs(topic, sampleDocs).map((d) => d.slug), ['cheonjiyeon-falls', 'hamdeok-beach']);
  });

  test('circlePositions: 첫 번째는 12시, 네 개면 시계 방향으로 3시 · 6시 · 9시', () {
    final p = circlePositions(4, 40);
    expect([p[0].left, p[0].top], [50, 10]);
    expect([p[1].left, p[1].top], [90, 50]);
    expect([p[2].left, p[2].top], [50, 90]);
    expect([p[3].left, p[3].top], [10, 50]);
  });

  group('photoUrl', () {
    test('웹 기준 주소(/photos/…)에는 웹 주소를 붙인다', () {
      expect(photoUrl('/photos/a.jpg', 'http://10.0.2.2:3000'), 'http://10.0.2.2:3000/photos/a.jpg');
      expect(photoUrl('photos/a.jpg', 'http://w'), 'http://w/photos/a.jpg');
    });
    test('완성된 주소는 그대로, 비었으면 null', () {
      expect(photoUrl('https://x.org/a.jpg', 'http://w'), 'https://x.org/a.jpg');
      expect(photoUrl(null, 'http://w'), isNull);
      expect(photoUrl('  ', 'http://w'), isNull);
    });
  });

  test('hareubangUrl 은 웹의 /hareubang/<맵> 주소', () {
    expect(hareubangUrl('http://localhost:3000', 'beach'), 'http://localhost:3000/hareubang/beach');
    expect(hareubangMaps.map((m) => m.id), ['gotjawal', 'beach']);
  });
}
