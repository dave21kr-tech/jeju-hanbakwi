import 'package:flutter/material.dart';

import '../theme.dart';
import '../wiki.dart';
import 'category_style.dart';

/// 홈의 분류 원: 가운데 섬 그림, 둘레에 분류 아이콘을 같은 간격으로 놓습니다. (웹 CategoryCircle 과 같은 배치)
/// 위치 계산은 순수 함수 [circlePositions] 로 빼서 테스트합니다.
class CategoryCircle extends StatelessWidget {
  const CategoryCircle({super.key, required this.onSelect});
  final ValueChanged<String> onSelect;

  @override
  Widget build(BuildContext context) {
    final spots = circlePositions(categories.length, 40);
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 360),
        child: AspectRatio(
          aspectRatio: 1,
          child: LayoutBuilder(
            builder: (context, box) {
              final size = box.maxWidth;
              return Stack(
                children: [
                  // 점선 대신 얇은 원 테두리(Flutter 기본에는 점선 테두리가 없어서)
                  Positioned.fill(
                    child: Padding(
                      padding: EdgeInsets.all(size * 0.1),
                      child: DecoratedBox(
                        decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: AppColors.line)),
                      ),
                    ),
                  ),
                  Positioned.fill(
                    child: Padding(
                      padding: EdgeInsets.all(size * 0.28),
                      child: const DecoratedBox(
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: CategoryColors.island,
                          ),
                        ),
                        child: Center(
                          child: Text(
                            '제주',
                            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: CategoryColors.islandText),
                          ),
                        ),
                      ),
                    ),
                  ),
                  for (var i = 0; i < categories.length; i++)
                    Positioned(
                      // 아이콘 묶음(가로 64)의 가운데가 계산한 점에 오도록 반만큼 당깁니다.
                      left: size * spots[i].left / 100 - 32,
                      top: size * spots[i].top / 100 - 32,
                      width: 64,
                      child: _CategoryDot(category: categories[i], onTap: () => onSelect(categories[i])),
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

class _CategoryDot extends StatelessWidget {
  const _CategoryDot({required this.category, required this.onTap});
  final String category;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      customBorder: const CircleBorder(),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: categoryColors(category).dot,
              border: Border.all(color: AppColors.surface, width: 3),
            ),
            child: Icon(categoryIcon(category), size: 20, color: Colors.white),
          ),
          const SizedBox(height: 2),
          Text(category, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}
