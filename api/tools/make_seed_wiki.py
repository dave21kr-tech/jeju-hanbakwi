"""웹의 임시 데이터(JSON)를 DB 에 넣는 SQL 로 바꿉니다.

  실행 (api 폴더에서):  .venv\\Scripts\\python.exe -m tools.make_seed_wiki
  읽는 것:  web/src/lib/sample-wiki.json, web/src/lib/sample-topics.json
  만드는 것: supabase/seed_wiki.sql   (여러 번 실행해도 같은 slug 는 덮어씀)

웹 화면이 서버를 부르게 바뀌기 전까지는 JSON 이 "원본"입니다. JSON 을 고쳤으면 이 도구를 다시 돌립니다.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB_LIB = ROOT / "web" / "src" / "lib"
OUT = ROOT / "supabase" / "seed_wiki.sql"


def sql_text(value) -> str:
    """글자를 SQL 문자열로. 작은따옴표는 두 번 써서 감쌉니다. None 은 null."""
    if value is None:
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def sql_array(items: list[str]) -> str:
    return "array[" + ",".join(sql_text(i) for i in items) + "]::text[]" if items else "'{}'::text[]"


def sql_json(value) -> str:
    return sql_text(json.dumps(value, ensure_ascii=False)) + "::jsonb"


def doc_row(d: dict) -> str:
    values = [
        sql_text(d["slug"]), str(d["no"]), sql_text(d["title"]), sql_text(d["category"]), sql_text(d["area"]),
        "true" if d["indoor"] else "false", str(d["lat"]), str(d["lng"]),
        sql_text(d.get("image_url")), sql_text(d.get("image_credit")), sql_text(d.get("image_source_url")),
        sql_text(d["one_liner"]), sql_array(d["tags"]), sql_json(d["infobox"]), sql_json(d["sections"]),
        sql_array(d["sources"]), sql_text(d["updated_at"]),
    ]
    return "  (" + ", ".join(values) + ")"


def topic_row(t: dict, sort: int) -> str:
    values = [
        sql_text(t["slug"]), str(sort), sql_text(t["title"]), sql_text(t["one_liner"]), sql_json(t["sections"]),
        sql_array(t["sources"]), sql_array(t["related"]), sql_text(t["updated_at"]),
    ]
    return "  (" + ", ".join(values) + ")"


DOC_COLUMNS = ["slug", "no", "title", "category", "area", "indoor", "lat", "lng", "image_url", "image_credit",
               "image_source_url", "one_liner", "tags", "infobox", "sections", "sources", "updated_at"]
TOPIC_COLUMNS = ["slug", "sort", "title", "one_liner", "sections", "sources", "related", "updated_at"]


def upsert(table: str, columns: list[str], rows: list[str]) -> str:
    updates = ",\n  ".join(f"{c} = excluded.{c}" for c in columns if c != "slug")
    return (
        f"insert into public.{table}\n  ({', '.join(columns)})\nvalues\n" + ",\n".join(rows)
        + f"\non conflict (slug) do update set\n  {updates};\n"
    )


def build_sql(docs: list[dict], topics: list[dict]) -> str:
    head = (
        "-- seed_wiki.sql — 제주위키 임시 데이터 (명소 %d · 주제 %d)\n"
        "-- api/tools/make_seed_wiki.py 가 web/src/lib/sample-*.json 에서 만든 파일입니다. 직접 고치지 마세요.\n"
        "-- 003_wiki.sql 다음에 실행합니다. 같은 slug 는 덮어쓰므로 여러 번 실행해도 안전합니다.\n\n"
    ) % (len(docs), len(topics))
    return (
        head
        + upsert("wiki_docs", DOC_COLUMNS, [doc_row(d) for d in docs])
        + "\n"
        + upsert("wiki_topics", TOPIC_COLUMNS, [topic_row(t, i + 1) for i, t in enumerate(topics)])
    )


def main():
    docs = json.loads((WEB_LIB / "sample-wiki.json").read_text(encoding="utf-8"))
    topics = json.loads((WEB_LIB / "sample-topics.json").read_text(encoding="utf-8"))
    OUT.write_text(build_sql(docs, topics), encoding="utf-8", newline="\n")
    print(f"{OUT.relative_to(ROOT)} — 명소 {len(docs)} · 주제 {len(topics)}")


if __name__ == "__main__":
    main()
