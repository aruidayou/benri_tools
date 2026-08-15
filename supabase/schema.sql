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

-- ============================================================
-- ユーザー機能(ログイン・評価・ブックマーク・コメント・ランク)
-- 公開サイトのログイン(Google / メール / 電話番号)は auth.users をそのまま使い、
-- 表示名やランク集計用に profiles テーブルを紐づける。
-- ============================================================

-- profiles: auth.users 1行につき1行、公開プロフィール情報のみを持つ
-- (メールアドレス・電話番号などの個人情報は auth.users 側のまま持たない)
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  approved_submission_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

-- 表示名・ランクはコメント欄などで誰でも見える想定なので全員に公開する
create policy "profiles_public_select"
  on profiles for select
  to anon, authenticated
  using (true);

create policy "profiles_owner_update"
  on profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- approved_submission_count は sync_profile_approved_count() 経由でのみ更新させ、
-- 本人でも display_name 以外は書き換えられないようにする
revoke update on profiles from authenticated;
grant update (display_name) on profiles to authenticated;

-- 新規サインアップ時に自動でプロフィール行を作成する
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      new.phone,
      'ユーザー'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function handle_new_user();

-- 既存ユーザーの取りこぼし防止(このブロックより前に作られたアカウント用)
insert into profiles (id, display_name)
select
  u.id,
  coalesce(
    u.raw_user_meta_data ->> 'name',
    u.raw_user_meta_data ->> 'full_name',
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    u.phone,
    'ユーザー'
  )
from auth.users u
on conflict (id) do nothing;

-- ratings: ソフトへの5段階評価(1ユーザー1ソフトにつき1件)
create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references software (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (software_id, user_id)
);

create index if not exists ratings_software_idx on ratings (software_id);

drop trigger if exists ratings_set_updated_at on ratings;
create trigger ratings_set_updated_at
  before update on ratings
  for each row
  execute function set_updated_at();

alter table ratings enable row level security;

create policy "ratings_public_select"
  on ratings for select
  to anon, authenticated
  using (true);

create policy "ratings_owner_insert"
  on ratings for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "ratings_owner_update"
  on ratings for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "ratings_owner_delete"
  on ratings for delete
  to authenticated
  using (user_id = auth.uid());

-- ソフト一覧・詳細で使う集計(平均・件数)。ratings の行そのものより軽量に読める
create or replace view rating_summaries as
select
  software_id,
  round(avg(rating)::numeric, 1) as avg_rating,
  count(*) as rating_count
from ratings
group by software_id;

grant select on rating_summaries to anon, authenticated;

-- bookmarks: 自分だけが見えるお気に入り登録
create table if not exists bookmarks (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references software (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (software_id, user_id)
);

create index if not exists bookmarks_user_idx on bookmarks (user_id);

alter table bookmarks enable row level security;

create policy "bookmarks_owner_select"
  on bookmarks for select
  to authenticated
  using (user_id = auth.uid());

create policy "bookmarks_owner_insert"
  on bookmarks for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "bookmarks_owner_delete"
  on bookmarks for delete
  to authenticated
  using (user_id = auth.uid());

-- comments: ソフトへのコメント(本人 or 管理者のみ削除可)
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references software (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comments_software_idx on comments (software_id);

drop trigger if exists comments_set_updated_at on comments;
create trigger comments_set_updated_at
  before update on comments
  for each row
  execute function set_updated_at();

alter table comments enable row level security;

create policy "comments_public_select"
  on comments for select
  to anon, authenticated
  using (true);

create policy "comments_owner_insert"
  on comments for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "comments_owner_delete"
  on comments for delete
  to authenticated
  using (user_id = auth.uid());

-- 将来の管理画面での通報対応などを見据えて、管理者にも削除権限を付与しておく
create policy "comments_admin_delete"
  on comments for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com');

-- submissions: 投稿者を紐づけてランク集計に使えるようにする
alter table submissions add column if not exists user_id uuid references profiles (id) on delete set null;

drop policy if exists "submissions_public_insert" on submissions;
create policy "submissions_public_insert"
  on submissions for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- 掲載リクエストが承諾(approved)された数に応じて profiles.approved_submission_count を増減する
create or replace function sync_profile_approved_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is not null and new.status = 'approved' and old.status is distinct from 'approved' then
    update profiles set approved_submission_count = approved_submission_count + 1 where id = new.user_id;
  elsif new.user_id is not null and old.status = 'approved' and new.status is distinct from 'approved' then
    update profiles set approved_submission_count = greatest(approved_submission_count - 1, 0) where id = new.user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists submissions_sync_approved_count on submissions;
create trigger submissions_sync_approved_count
  after update on submissions
  for each row
  execute function sync_profile_approved_count();
