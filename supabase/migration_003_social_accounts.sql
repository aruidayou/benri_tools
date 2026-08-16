-- 一般ユーザーアカウント機能: プロフィール・星評価・ブックマーク・コメント・ランク
-- Supabase の SQL Editor でこのファイルの内容を実行してください。

-- ============================================================
-- profiles: auth.users と1:1。表示名・アバター・
-- 承認済み掲載リクエスト数(ランクの元)をキャッシュする。
-- ============================================================

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  approved_submission_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 新規サインアップ時に自動でprofilesを作成
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

alter table profiles enable row level security;

create policy "profiles_public_select"
  on profiles for select
  to anon, authenticated
  using (true);

create policy "profiles_owner_update"
  on profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ============================================================
-- ratings: 星評価(1〜5、1ユーザー1ソフト1件)
-- ============================================================

create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references software(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (software_id, user_id)
);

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
  with check (auth.uid() = user_id);

create policy "ratings_owner_update"
  on ratings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "ratings_owner_delete"
  on ratings for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================
-- bookmarks: 非公開のお気に入り登録
-- ============================================================

create table if not exists bookmarks (
  software_id uuid not null references software(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (software_id, user_id)
);

alter table bookmarks enable row level security;

create policy "bookmarks_owner_select"
  on bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "bookmarks_owner_insert"
  on bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "bookmarks_owner_delete"
  on bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================
-- comments: ソフトごとのコメント欄
-- ============================================================

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  software_id uuid not null references software(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table comments enable row level security;

create policy "comments_public_select"
  on comments for select
  to anon, authenticated
  using (true);

create policy "comments_owner_insert"
  on comments for insert
  to authenticated
  with check (auth.uid() = user_id);

-- 本人 または 管理者メールが削除可能(簡易モデレーション)
create policy "comments_owner_or_admin_delete"
  on comments for delete
  to authenticated
  using (
    auth.uid() = user_id
    or (auth.jwt() ->> 'email') = 'kubozhongyu@gmail.com'
  );

-- ============================================================
-- submissions: 投稿者との紐付け(ランク計算用)
-- ============================================================

alter table submissions
  add column if not exists user_id uuid references profiles(id) on delete set null;

create policy "submissions_owner_select"
  on submissions for select
  to authenticated
  using (auth.uid() = user_id);

-- status が approved に変わる/戻るタイミングで承認数を増減
create or replace function sync_approved_submission_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is not null and old.status is distinct from new.status then
    if new.status = 'approved' and old.status <> 'approved' then
      update profiles
      set approved_submission_count = approved_submission_count + 1
      where id = new.user_id;
    elsif old.status = 'approved' and new.status <> 'approved' then
      update profiles
      set approved_submission_count = greatest(0, approved_submission_count - 1)
      where id = new.user_id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists submissions_sync_rank on submissions;
create trigger submissions_sync_rank
  after update on submissions
  for each row
  execute function sync_approved_submission_count();
