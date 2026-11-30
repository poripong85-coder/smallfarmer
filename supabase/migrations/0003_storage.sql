-- 작은 농사 — 이미지 저장소 (명세 15장)
--
-- 폴더 구조: users/{userId}/crops/{cropId}/{uuid}.jpg
-- 업로드 전에 클라이언트에서 최대 1600px 로 리사이즈한다 (src/lib/image.ts).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'crop-photos',
  'crop-photos',
  true,
  8 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- 피드/타임라인에서 <img> 로 바로 부르기 위해 읽기는 공개.
create policy "작물 사진 공개 읽기"
  on storage.objects for select
  using (bucket_id = 'crop-photos');

-- 쓰기는 본인 폴더 아래로만. storage.foldername(name)[1] = 'users',
-- [2] = {userId} 이므로 두 번째 칸이 내 uid 여야 한다.
create policy "내 폴더에만 사진 업로드"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "내 폴더 사진만 수정"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "내 폴더 사진만 삭제"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'crop-photos'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
