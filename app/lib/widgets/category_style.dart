import 'package:flutter/material.dart';

import '../theme.dart';

/// 분류마다 쓰는 아이콘. 웹(components/category.ts)의 lucide 아이콘과 비슷한 Material 아이콘을 골랐습니다.
const _icons = {
  '오름': Icons.terrain,
  '해변': Icons.waves,
  '폭포': Icons.water_drop,
  '동굴': Icons.flashlight_on,
  '숲': Icons.forest,
  '시장': Icons.storefront,
  '박물관': Icons.account_balance,
  '유적': Icons.history_edu,
};

IconData categoryIcon(String category) => _icons[category] ?? Icons.terrain;

CategoryColors categoryColors(String category) => CategoryColors.byCategory[category] ?? CategoryColors.fallback;

/// 분류 배지: 색 동그라미 + 아이콘 + 이름
class CategoryBadge extends StatelessWidget {
  const CategoryBadge({super.key, required this.category});
  final String category;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: categoryColors(category).dot,
        borderRadius: BorderRadius.circular(AppRadius.pill),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(categoryIcon(category), size: 14, color: Colors.white),
          const SizedBox(width: 4),
          Text(category, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
        ],
      ),
    );
  }
}
