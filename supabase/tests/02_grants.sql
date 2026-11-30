-- 마이그레이션 적용 후, Supabase 가 public 스키마에 기본으로 주는 권한을 흉내낸다.
-- RLS 검사를 하려면 authenticated 역할이 테이블에 접근은 할 수 있어야 한다.
-- (접근 자체가 막히면 RLS 가 막은 건지 권한이 막은 건지 구분이 안 된다.)

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
