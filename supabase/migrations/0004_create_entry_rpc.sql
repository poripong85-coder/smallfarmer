-- 기록 + 사진을 한 트랜잭션에 넣기 위한 함수.
--
-- 왜 필요한가:
-- entries 의 "사진 또는 내용 중 하나" 규칙은 deferrable 제약으로 걸려 있어
-- 트랜잭션이 끝날 때 검사된다. 그런데 supabase-js 로 insert 를 두 번 호출하면
-- 각각 별도 트랜잭션이라, 사진만 있는 기록은 사진이 붙기도 전에 거절된다.
-- 사진 한 장만으로도 저장할 수 있어야 하므로(명세 19장) 둘을 한 번에 넣는다.
--
-- security invoker 이므로 RLS 는 그대로 적용된다. 남의 작물에는 여전히 못 쓴다.

create or replace function create_entry_with_images(
  p_crop_id uuid,
  p_content text default null,
  p_work_type work_type default null,
  p_visibility entry_visibility default 'private',
  p_type entry_type default 'diary',
  p_image_urls text[] default '{}',
  p_created_at timestamptz default null
)
returns entries
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  new_entry entries;
  url text;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요합니다.';
  end if;

  insert into entries (user_id, crop_id, type, content, work_type, visibility, created_at)
  values (
    auth.uid(),
    p_crop_id,
    p_type,
    nullif(trim(coalesce(p_content, '')), ''),
    p_work_type,
    p_visibility,
    coalesce(p_created_at, now())
  )
  returning * into new_entry;

  foreach url in array coalesce(p_image_urls, '{}')
  loop
    insert into entry_images (entry_id, image_url) values (new_entry.id, url);
  end loop;

  return new_entry;
end;
$$;

grant execute on function create_entry_with_images(
  uuid, text, work_type, entry_visibility, entry_type, text[], timestamptz
) to authenticated;
