-- Bình luận và đánh giá (thích / không thích) cho Kho học liệu số HMO.
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần vẫn an toàn (không xóa dữ liệu đã có).
--
-- Hai nhóm người dùng:
--   * Tài khoản trong trường: email có đuôi nằm trong bảng mien_trong_truong (mặc định hus.edu.vn).
--     Bình luận hiện ngay.
--   * Tài khoản ngoài trường: bình luận ở trạng thái chờ duyệt, quản trị viên duyệt rồi mới hiện.
-- Mỗi tài khoản đánh giá mỗi bài một lần (thích hoặc không thích, bấm lại để bỏ).
-- Bài tiếng Việt và bản tiếng Anh dùng chung một mã bài (slug bỏ đuôi -en).
--
-- Quyền:
--   * Ai cũng xem được bình luận đã duyệt và tổng số thích / không thích.
--   * Người đăng nhập chỉ thêm và xóa được bình luận của chính mình, chỉ đặt được đánh giá của chính mình.
--   * Email không lộ ra trang công khai; chỉ quản trị viên (bảng quan_tri) xem qua các hàm qt_*.
--
-- Sau khi chạy tệp này, thêm email quản trị viên (chữ thường):
--   insert into public.quan_tri (email) values ('email-cua-thay@hus.edu.vn') on conflict do nothing;

-- ---------- bảng ----------
create table if not exists public.quan_tri (
  email text primary key check (email = lower(btrim(email)) and email like '%_@_%')
);

create table if not exists public.mien_trong_truong (
  mien text primary key check (mien = lower(btrim(mien)) and mien not like '%@%')
);
insert into public.mien_trong_truong (mien) values ('hus.edu.vn') on conflict do nothing;

create table if not exists public.binh_luan (
  id bigint generated always as identity primary key,
  bai text not null check (bai ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  ngon_ngu text not null default 'vi' check (ngon_ngu in ('vi', 'en')),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ten_hien_thi text not null check (char_length(btrim(ten_hien_thi)) between 1 and 60),
  noi_dung text not null check (char_length(btrim(noi_dung)) between 1 and 2000),
  trong_truong boolean not null default false,
  trang_thai text not null default 'cho_duyet' check (trang_thai in ('hien', 'cho_duyet', 'an')),
  tao_luc timestamptz not null default now()
);
create index if not exists binh_luan_bai_idx on public.binh_luan (bai, tao_luc desc);
create index if not exists binh_luan_user_idx on public.binh_luan (user_id, tao_luc desc);

create table if not exists public.danh_gia (
  bai text not null check (bai ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  gia_tri smallint not null check (gia_tri in (1, -1)),
  ngon_ngu text not null default 'vi' check (ngon_ngu in ('vi', 'en')),
  trong_truong boolean not null default false,
  cap_nhat timestamptz not null default now(),
  primary key (bai, user_id)
);

-- ---------- hàm kiểm tra người dùng ----------
create or replace function public.email_hien_tai() returns text
language sql stable security definer set search_path = '' as $$
  select lower(u.email) from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null
$$;

create or replace function public.la_quan_tri() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.quan_tri q where q.email = public.email_hien_tai())
$$;

create or replace function public.la_trong_truong() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select split_part(public.email_hien_tai(), '@', 2) in (select m.mien from public.mien_trong_truong m)), false)
$$;

-- ---------- bình luận: trình kích hoạt đặt các cột do máy chủ quyết định ----------
create or replace function public.tg_binh_luan_moi() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'can_dang_nhap' using errcode = '42501'; end if;
  if (select count(*) from public.binh_luan b where b.user_id = auth.uid() and b.tao_luc > now() - interval '10 minutes') >= 5 then
    raise exception 'qua_nhanh' using errcode = 'P0001';
  end if;
  new.user_id := auth.uid();
  new.tao_luc := now();
  new.ten_hien_thi := btrim(new.ten_hien_thi);
  new.noi_dung := btrim(new.noi_dung);
  new.trong_truong := public.la_trong_truong();
  new.trang_thai := case when new.trong_truong or public.la_quan_tri() then 'hien' else 'cho_duyet' end;
  return new;
end $$;
drop trigger if exists binh_luan_moi on public.binh_luan;
create trigger binh_luan_moi before insert on public.binh_luan for each row execute function public.tg_binh_luan_moi();

-- ---------- quyền trên bảng (RLS) ----------
alter table public.quan_tri enable row level security;
alter table public.mien_trong_truong enable row level security;
alter table public.binh_luan enable row level security;
alter table public.danh_gia enable row level security;

revoke all on public.quan_tri, public.mien_trong_truong, public.binh_luan, public.danh_gia from anon, authenticated;
grant select (id, bai, ngon_ngu, user_id, ten_hien_thi, noi_dung, trong_truong, trang_thai, tao_luc) on public.binh_luan to anon, authenticated;
grant insert (bai, ngon_ngu, ten_hien_thi, noi_dung) on public.binh_luan to authenticated;
grant delete on public.binh_luan to authenticated;

drop policy if exists "xem binh luan" on public.binh_luan;
create policy "xem binh luan" on public.binh_luan for select to anon, authenticated
  using (trang_thai = 'hien' or user_id = (select auth.uid()));
drop policy if exists "them binh luan cua minh" on public.binh_luan;
create policy "them binh luan cua minh" on public.binh_luan for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "xoa binh luan cua minh" on public.binh_luan;
create policy "xoa binh luan cua minh" on public.binh_luan for delete to authenticated
  using (user_id = (select auth.uid()));
-- danh_gia, quan_tri, mien_trong_truong: không mở trực tiếp; chỉ đi qua các hàm bên dưới.

-- ---------- đánh giá (công khai: tổng số; người đăng nhập: đặt / bỏ đánh giá của mình) ----------
create or replace function public.so_danh_gia(p_bai text)
returns table (thich bigint, khong_thich bigint, cua_toi smallint)
language sql stable security definer set search_path = '' as $$
  select count(*) filter (where d.gia_tri = 1),
         count(*) filter (where d.gia_tri = -1),
         coalesce((select d2.gia_tri from public.danh_gia d2 where d2.bai = p_bai and d2.user_id = auth.uid()), 0::smallint)
  from public.danh_gia d where d.bai = p_bai
$$;

create or replace function public.dat_danh_gia(p_bai text, p_gia_tri int, p_ngon_ngu text default 'vi')
returns table (thich bigint, khong_thich bigint, cua_toi smallint)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'can_dang_nhap' using errcode = '42501'; end if;
  if p_gia_tri not in (-1, 0, 1) then raise exception 'gia_tri_sai'; end if;
  if p_gia_tri = 0 then
    delete from public.danh_gia d where d.bai = p_bai and d.user_id = auth.uid();
  else
    insert into public.danh_gia as d (bai, user_id, gia_tri, ngon_ngu, trong_truong, cap_nhat)
    values (p_bai, auth.uid(), p_gia_tri::smallint, case when p_ngon_ngu = 'en' then 'en' else 'vi' end, public.la_trong_truong(), now())
    on conflict (bai, user_id) do update
      set gia_tri = excluded.gia_tri, ngon_ngu = excluded.ngon_ngu, trong_truong = excluded.trong_truong, cap_nhat = now();
  end if;
  return query select * from public.so_danh_gia(p_bai);
end $$;

-- ---------- quản trị ----------
create or replace function public.qt_kiem_tra() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.la_quan_tri() then raise exception 'khong_co_quyen' using errcode = '42501'; end if;
end $$;

create or replace function public.qt_danh_sach_binh_luan(p_trang_thai text default null)
returns table (id bigint, bai text, ngon_ngu text, ten_hien_thi text, email text, noi_dung text, trong_truong boolean, trang_thai text, tao_luc timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.qt_kiem_tra();
  return query
    select b.id, b.bai, b.ngon_ngu, b.ten_hien_thi, u.email::text, b.noi_dung, b.trong_truong, b.trang_thai, b.tao_luc
    from public.binh_luan b left join auth.users u on u.id = b.user_id
    where p_trang_thai is null or b.trang_thai = p_trang_thai
    order by b.tao_luc desc
    limit 2000;
end $$;

create or replace function public.qt_dat_trang_thai(p_id bigint, p_trang_thai text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.qt_kiem_tra();
  if p_trang_thai not in ('hien', 'cho_duyet', 'an') then raise exception 'trang_thai_sai'; end if;
  update public.binh_luan set trang_thai = p_trang_thai where id = p_id;
end $$;

create or replace function public.qt_xoa_binh_luan(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.qt_kiem_tra();
  delete from public.binh_luan where id = p_id;
end $$;

create or replace function public.qt_thong_ke()
returns table (bai text, thich_trong bigint, khong_thich_trong bigint, thich_ngoai bigint, khong_thich_ngoai bigint,
               binh_luan_hien bigint, binh_luan_cho bigint, binh_luan_an bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.qt_kiem_tra();
  return query
    with ds as (select d.bai from public.danh_gia d union select b.bai from public.binh_luan b)
    select ds.bai,
      (select count(*) from public.danh_gia d where d.bai = ds.bai and d.trong_truong and d.gia_tri = 1),
      (select count(*) from public.danh_gia d where d.bai = ds.bai and d.trong_truong and d.gia_tri = -1),
      (select count(*) from public.danh_gia d where d.bai = ds.bai and not d.trong_truong and d.gia_tri = 1),
      (select count(*) from public.danh_gia d where d.bai = ds.bai and not d.trong_truong and d.gia_tri = -1),
      (select count(*) from public.binh_luan b where b.bai = ds.bai and b.trang_thai = 'hien'),
      (select count(*) from public.binh_luan b where b.bai = ds.bai and b.trang_thai = 'cho_duyet'),
      (select count(*) from public.binh_luan b where b.bai = ds.bai and b.trang_thai = 'an')
    from ds order by ds.bai;
end $$;

-- ---------- ai được gọi hàm nào ----------
revoke all on function public.email_hien_tai(), public.la_trong_truong(), public.tg_binh_luan_moi(), public.qt_kiem_tra() from public, anon, authenticated;
revoke all on function public.la_quan_tri(), public.so_danh_gia(text), public.dat_danh_gia(text, int, text),
  public.qt_danh_sach_binh_luan(text), public.qt_dat_trang_thai(bigint, text), public.qt_xoa_binh_luan(bigint), public.qt_thong_ke()
  from public, anon;
grant execute on function public.so_danh_gia(text) to anon, authenticated;
grant execute on function public.la_quan_tri(), public.dat_danh_gia(text, int, text),
  public.qt_danh_sach_binh_luan(text), public.qt_dat_trang_thai(bigint, text), public.qt_xoa_binh_luan(bigint), public.qt_thong_ke()
  to authenticated;
