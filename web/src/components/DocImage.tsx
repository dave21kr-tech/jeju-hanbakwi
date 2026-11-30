// 문서 대표 그림. 사진 주소가 있으면 사진을, 없으면 분류 색의 그라데이션 + 아이콘을 보여 줍니다.
// 문서 번호(001)를 크게 흐리게 깔아 aniilog 의 도감 카드 느낌을 냅니다.
import { categoryStyle } from "./category";
import { docNumber } from "@/lib/wiki";

type Props = {
  imageUrl: string | null;
  title: string;
  category: string;
  no: number;
  iconSize?: number;
  className?: string; // 크기·비율·모서리는 부르는 쪽에서 정합니다
};

export function DocImage({ imageUrl, title, category, no, iconSize = 40, className = "" }: Props) {
  if (imageUrl) {
    return <img src={imageUrl} alt={title} loading="lazy" className={`object-cover ${className}`} />;
  }

  const { Icon, art } = categoryStyle(category);
  return (
    <div
      role="img"
      aria-label={`${title} (사진 없음)`}
      className={`relative flex items-center justify-center overflow-hidden bg-linear-to-br ${art} ${className}`}
    >
      <span aria-hidden="true" className="absolute left-3 top-1 text-6xl font-black opacity-20">
        {docNumber(no)}
      </span>
      <Icon size={iconSize} aria-hidden="true" />
    </div>
  );
}
