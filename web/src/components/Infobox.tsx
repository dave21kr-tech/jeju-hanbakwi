// 인포박스: 문서의 핵심 정보를 표 하나로 요약합니다. (나무위키·위키백과의 오른쪽 요약 표)
import type { InfoRow } from "@/lib/wiki-types";

export function Infobox({ title, rows }: { title: string; rows: InfoRow[] }) {
  return (
    <table className="w-full overflow-hidden rounded-card border border-line bg-surface text-sm">
      <caption className="sr-only">{title} 요약 정보</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-line last:border-0">
            <th scope="row" className="w-28 bg-sand px-4 py-2.5 text-left font-semibold text-muted">
              {row.label}
            </th>
            <td className="px-4 py-2.5">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
