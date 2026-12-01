// 사진 출처: "사진: 저작자 · 라이선스 (원본)". CC BY 계열 사진은 출처를 보여 주는 것이 사용 조건입니다.
// 출처가 없으면(대체 그림일 때) 아무것도 그리지 않습니다.
export function PhotoCredit({ credit, sourceUrl }: { credit: string | null; sourceUrl: string | null }) {
  if (!credit) return null;
  return (
    <figcaption className="text-xs text-muted">
      사진: {credit}
      {sourceUrl && (
        <>
          {" "}
          (
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-secondary">
            원본<span className="sr-only">, 새 탭에서 열림</span>
          </a>
          )
        </>
      )}
    </figcaption>
  );
}
