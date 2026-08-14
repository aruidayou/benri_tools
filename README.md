# 便利ツールは世界を変える！

便利系フリーソフトをまとめて紹介する Next.js + Supabase 製サイト。制作: @arui

- 公開サイト(ログイン不要): ソフト一覧・検索・タグ絞り込み・詳細ページ・掲載リクエストフォーム
- 管理ダッシュボード(`kubozhongyu@gmail.com` の Google ログインのみ): ソフトの登録・編集・公開管理、掲載リクエストの確認

## セットアップ

初回は [`SETUP.md`](./SETUP.md) を参照して Supabase プロジェクトと Google OAuth を設定してください。

```bash
npm install
npm run dev
```

## ディレクトリ構成

```
app/
  (public)/            公開サイト(ヘッダー・フッターあり、ログイン不要)
    page.tsx             トップ(検索・タグ絞り込み)
    software/[id]/        ソフト詳細
    request/               掲載リクエストフォーム
  admin/
    page.tsx             管理者ログイン画面
    auth/callback/         Google OAuth コールバック
    (protected)/          Google ログイン済み管理者のみアクセス可
      dashboard/            ソフト一覧・公開管理
      software/new, [id]/edit  ソフト登録・編集
      submissions/           掲載リクエスト一覧
components/             UIコンポーネント
lib/
  supabase/              Supabase クライアント(browser/server/proxy)
  data.ts                 DB読み取りヘルパー
  constants.ts, tags.ts, types.ts
proxy.ts                /admin 配下のアクセス制御(Next.js 16 の旧 middleware.ts)
supabase/
  schema.sql              テーブル・RLSポリシー定義
  seed.sql                 AI調査による初期データ(status=draft)
```

## 技術スタック

Next.js 16 (App Router) / TypeScript / Tailwind CSS 4 / Supabase (Postgres, Auth, Storage)

管理者判定はサービスロールキーを使わず、Google ログインした Supabase セッションの JWT に含まれる `email` を RLS ポリシーと `proxy.ts` / Server Action の両方で照合する方式です。
