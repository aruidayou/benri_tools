-- 便利ソフトまとめサイト: テーブル定義 + RLS ポリシー
-- Supabase の SQL Editor でこのファイルの内容をそのまま実行してください。

-- ============================================================
-- テーブル
-- ============================================================

create table if not exists software (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  author text,
  download_url text not null,
  icon_url text,
  os_tags text[] not null default '{}',
  category_tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  source_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists software_status_idx on software (status);
create index if not exists software_os_tags_idx on software using gin (os_tags);
create index if not exists software_category_tags_idx on software using gin (category_tags);

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  app_name text not null,
  url text,
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- updated_at 自動更新
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists software_set_updated_at on software;
create trigger software_set_updated_at
  before update on software
  for each row
  execute function set_updated_at();

-- ============================================================
-- RLS
-- 管理者判定はサービスロールキーを使わず、Google ログインした
-- Supabase セッションの JWT に含まれる email をそのまま比較する。
-- ============================================================

alter table software enable row level security;
alter table submissions enable row level security;

-- software: 誰でも公開済みの行だけ読める
create policy "software_public_select_published"
  on software for select
  to anon, authenticated
  using (status = 'published');

-- software: 管理者メールは全行を読める
create policy "software_admin_select_all"
  on software for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

-- software: 管理者メールのみ書き込み可能
create policy "software_admin_insert"
  on software for insert
  to authenticated
  with check ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

create policy "software_admin_update"
  on software for update
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

create policy "software_admin_delete"
  on software for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

-- submissions: 誰でも投稿(INSERT)できるが、閲覧・更新は管理者のみ
create policy "submissions_public_insert"
  on submissions for insert
  to anon, authenticated
  with check (true);

create policy "submissions_admin_select"
  on submissions for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

create policy "submissions_admin_update"
  on submissions for update
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

create policy "submissions_admin_delete"
  on submissions for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

-- ============================================================
-- Storage: アプリアイコン用バケット
-- ============================================================

insert into storage.buckets (id, name, public)
values ('icons', 'icons', true)
on conflict (id) do nothing;

create policy "icons_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'icons');

create policy "icons_admin_write"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'icons'
    and (auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com'
  );

create policy "icons_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'icons'
    and (auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com'
  );

create policy "icons_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'icons'
    and (auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com'
  );

-- ============================================================
-- サイト統計(アクセス数カウンター)
-- ============================================================

create table if not exists site_stats (
  id smallint primary key default 1,
  total_views bigint not null default 0,
  constraint site_stats_single_row check (id = 1)
);

insert into site_stats (id, total_views) values (1, 0)
on conflict (id) do nothing;

alter table site_stats enable row level security;

create policy "site_stats_admin_select"
  on site_stats for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

-- security definer によりRLSをバイパスしてカウントアップする。
-- テーブルへの直接UPDATE権限は誰にも与えず、この関数経由のみ許可する。
create or replace function increment_page_views()
returns bigint
language sql
security definer
set search_path = public
as $$
  update site_stats set total_views = total_views + 1 where id = 1
  returning total_views;
$$;

grant execute on function increment_page_views() to anon, authenticated;
