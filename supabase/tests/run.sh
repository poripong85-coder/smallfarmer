#!/usr/bin/env bash
#
# 마이그레이션을 실제 Postgres 에 적용하고 DB 규칙을 검사한다.
#
#   supabase/tests/run.sh
#
# DATABASE_URL 을 주면 그 DB 를 쓰고, 없으면 로컬 postgres 에 임시 DB 를 만든다.
# 어떤 단계든 실패하면 즉시 멈춘다.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MIGRATIONS="$HERE/../migrations"

PSQL=(psql -v ON_ERROR_STOP=1 --quiet --no-psqlrc)

if [ -n "${DATABASE_URL:-}" ]; then
  PSQL+=("$DATABASE_URL")
else
  echo "DATABASE_URL 이 없어서 로컬 postgres 에 sf_test 를 만듭니다."
  dropdb --if-exists sf_test
  createdb sf_test
  PSQL+=(-d sf_test)
fi

run() {
  echo "  → $(basename "$1")"
  "${PSQL[@]}" -f "$1"
}

echo "Supabase 환경 스텁"
run "$HERE/00_stub.sql"

echo "마이그레이션"
for file in "$MIGRATIONS"/*.sql; do
  run "$file"
done

echo "권한"
run "$HERE/02_grants.sql"

echo "규칙 검사"
run "$HERE/03_assertions.sql"
