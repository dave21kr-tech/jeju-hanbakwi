// 돌하르방 힐링 첫 화면: 맵 고르기. 서버에 묻지 않고 lib/hareubang/maps.ts 의 맵 목록을 그대로 보여 줍니다.
import type { Metadata } from "next";
import Link from "next/link";
import { HAREUBANG } from "@/lib/brand";
import { MAP_LIST } from "@/lib/hareubang/maps";

export const metadata: Metadata = { title: HAREUBANG.title, description: HAREUBANG.introEn };

export default function HareubangHomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold">
          🗿 {HAREUBANG.title} <span className="text-lg font-semibold text-muted">· {HAREUBANG.titleEn}</span>
        </h1>
        <p>{HAREUBANG.intro}</p>
        <p className="text-sm text-muted">{HAREUBANG.introEn}</p>
      </section>

      <section className="space-y-4" aria-labelledby="choose-map">
        <h2 id="choose-map" className="text-lg font-bold">
          {HAREUBANG.chooseMap}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {MAP_LIST.map((map) => (
            <li key={map.id}>
              <Link
                href={`/hareubang/${map.id}`}
                className="group block overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-primary"
              >
                {/* 카드 윗부분 그림 대신 맵의 하늘색 → 땅색 띠를 칠합니다(색은 maps.ts 한 곳에). */}
                <div
                  className="flex h-40 items-center justify-center text-6xl"
                  style={{ background: `linear-gradient(160deg, ${map.colors.sky}, ${map.colors.ground})` }}
                  aria-hidden="true"
                >
                  {map.emoji}
                </div>
                <div className="space-y-1 p-4">
                  <p className="text-lg font-bold group-hover:text-primary">
                    {map.name} <span className="text-sm font-semibold text-muted">· {map.nameEn}</span>
                  </p>
                  <p className="text-sm">{map.description}</p>
                  <p className="text-sm text-muted">{map.descriptionEn}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">
          {HAREUBANG.togetherNote} {HAREUBANG.earphoneTip}
        </p>
      </section>
    </div>
  );
}
