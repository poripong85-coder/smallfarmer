-- 빠른 기록 — '물 줬어요' 한 번으로 남기는 기록.
--
-- 지금까지는 사진이나 내용 중 하나가 있어야 기록이 됐다.
-- 그런데 '물 줬어요' 는 그 자체로 하나의 기록이다.
-- 사진도 글도 없지만 무엇을 했는지는 분명하다.
-- 일기를 이어가게 하려면 이만큼 가벼운 길이 있어야 한다.
--
-- 그래서 셋 중 하나만 있으면 되게 바꾼다: 사진, 내용, 또는 작업 종류.
-- 셋 다 없는 빈 기록은 여전히 막는다.

create or replace function entry_has_photo_or_content()
returns trigger
language plpgsql
as $$
begin
  if coalesce(trim(new.content), '') = ''
     and new.work_type is null
     and not exists (select 1 from entry_images where entry_id = new.id) then
    raise exception '사진, 내용, 작업 중 하나는 필요합니다.';
  end if;
  return new;
end;
$$;
