-- アクセス数カウンター用のテーブル + RPC 関数
-- Supabase の SQL Editor でこのファイルの内容を実行してください(schema.sql に追記する形の差分です)。

create table if not exists site_stats (
  id smallint primary key default 1,
  total_views bigint not null default 0,
  constraint site_stats_single_row check (id = 1)
);

insert into site_stats (id, total_views) values (1, 0)
on conflict (id) do nothing;

alter table site_stats enable row level security;

-- 集計値そのものは管理者のみ直接SELECT可能(公開サイトからはRPC経由でのみ加算)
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
