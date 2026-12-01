-- 003_wiki.sql — 제주위키 테이블 (명소 문서 · 주제 문서)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)
-- 로컬 Docker DB 에는 README "로컬 Docker DB" 의 명령으로 넣습니다.

-- 1) 명소 문서 ---------------------------------------------------------------
create table if not exists public.wiki_docs (
  slug              text primary key,                 -- 주소에 쓰는 영문 이름 (hamdeok-beach)
  no                int  not null unique,             -- 문서 번호 (앞뒤 문서 순서)
  title             text not null,
  category          text not null,                    -- 오름 · 해변 · 폭포 · 동굴 · 숲 · 시장 · 박물관 · 유적
  area              text not null,                    -- 동부 · 서부 · 남부 · 북부
  indoor            boolean not null default false,
  lat               double precision,
  lng               double precision,
  image_url         text,
  image_credit      text,                             -- 사진 저작자 · 라이선스 (사진이 있으면 반드시 표시)
  image_source_url  text,
  one_liner         text not null default '',
  tags              text[] not null default '{}',
  infobox           jsonb  not null default '[]',     -- [{label, value}]
  sections          jsonb  not null default '[]',     -- [{id, heading, body}]
  sources           text[] not null default '{}',     -- 각주
  updated_at        date   not null default current_date
);

create index if not exists wiki_docs_category_idx on public.wiki_docs (category);
create index if not exists wiki_docs_area_idx on public.wiki_docs (area);
create index if not exists wiki_docs_tags_idx on public.wiki_docs using gin (tags);

-- 2) 주제 문서 (음식 · 교통 · 역사) -------------------------------------------
create table if not exists public.wiki_topics (
  slug        text primary key,                       -- food · transport · history
  sort        int  not null default 0,                -- 메뉴 순서
  title       text not null,
  one_liner   text not null default '',
  sections    jsonb  not null default '[]',
  sources     text[] not null default '{}',
  related     text[] not null default '{}',           -- 함께 볼 명소 문서의 slug
  updated_at  date   not null default current_date
);

-- 3) 보안 — 001 과 같은 방식: 우리 서버(service_role)만 읽고 씁니다 ----------------
alter table public.wiki_docs   enable row level security;
alter table public.wiki_topics enable row level security;

revoke all on public.wiki_docs, public.wiki_topics from anon, authenticated;
grant  all on public.wiki_docs, public.wiki_topics to service_role;
