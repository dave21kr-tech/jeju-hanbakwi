// 돌하르방 힐링의 맵 소개. 웹의 lib/hareubang/maps.ts 에서 "고르기 화면"에 필요한 값만 옮겼습니다.
// 3D 장면(나무·소리 위치 등)은 앱에서 다시 만들지 않고 웹 화면을 웹뷰로 띄웁니다.
// 맵을 더하거나 이름을 바꾸면 웹의 maps.ts 와 이 파일을 함께 고칩니다.
import 'dart:ui' show Color;

class HareubangMap {
  final String id; // 웹 주소에 쓰는 이름 (/hareubang/gotjawal)
  final String name;
  final String nameEn;
  final String description;
  final String descriptionEn;
  final String emoji;

  /// 카드 윗부분 띠 색(하늘 → 땅). 글자·버튼 색(theme.dart)이 아니라 풍경 색이라 맵마다 둡니다(웹과 같은 값).
  final Color sky;
  final Color ground;

  const HareubangMap({
    required this.id,
    required this.name,
    required this.nameEn,
    required this.description,
    required this.descriptionEn,
    required this.emoji,
    required this.sky,
    required this.ground,
  });
}

const hareubangMaps = [
  HareubangMap(
    id: 'gotjawal',
    name: '곶자왈 숲',
    nameEn: 'Gotjawal Forest',
    description: '용암 바위 위에 나무가 우거진 제주의 숲. 새소리와 나뭇잎 소리를 들어 보세요.',
    descriptionEn: 'A lush Jeju forest growing over lava rocks. Listen to birds and rustling leaves.',
    emoji: '🌳',
    sky: Color(0xFFB9D3B0),
    ground: Color(0xFF4F6B3A),
  ),
  HareubangMap(
    id: 'beach',
    name: '제주 바닷가',
    nameEn: 'Jeju Seaside',
    description: '검은 현무암과 모래사장, 쉼 없이 밀려오는 파도. 바다를 바라보며 서 있어 보세요.',
    descriptionEn: 'Black basalt, soft sand and endless waves. Stand still and watch the sea.',
    emoji: '🌊',
    sky: Color(0xFF9FD3F0),
    ground: Color(0xFFE8D9B5),
  ),
];

/// 앱이 웹뷰로 띄울 게임 주소. (예: http://10.0.2.2:3000/hareubang/beach)
String hareubangUrl(String webUrl, String mapId) => '$webUrl/hareubang/${Uri.encodeComponent(mapId)}';
