# 便利ツールは世界を変える！

便利系フリーソフトをまとめて紹介する Next.js + Supabase 製サイト。制作: @arui

- 公開サイト(ログイン不要): ソフト一覧・検索・タグ絞り込み・詳細ページ・掲載リクエストフォーム
- 会員ログイン(Google / メールアドレス / 電話番号): ログインすると★評価・ブックマーク・コメントが使える。掲載リクエストが承諾されるとランクが上がる
- 管理ダッシュボード(`kubozhongyu@gmail.com` の Google ログインのみ): ソフトの登録・編集・公開管理、掲載リクエストの確認、アクセス数・登録アカウント数の確認

## セットアップ

初回は [`SETUP.md`](./SETUP.md) を参照して Supabase プロジェクトと Google OAuth を設定してください。

```bash
npm install
npm run dev
```

## ディレクトリ構成

```
app/
  (public)/            公開サイト(ヘッダー・フッターあり)
    page.tsx             トップ(検索・タグ絞り込み)
    software/[id]/        ソフト詳細(★評価・ブックマーク・コメント)
    request/               掲載リクエストフォーム
    login/                 会員ログイン(Google/メール/電話番号)
    mypage/                 マイページ(ランク・ブックマーク一覧)
  auth/callback/        会員ログインの OAuth コールバック
  admin/
    page.tsx             管理者ログイン画面
    auth/callback/         Google OAuth コールバック
    (protected)/          Google ログイン済み管理者のみアクセス可
      dashboard/            ソフト一覧・公開管理・アクセス数/アカウント数
      software/new, [id]/edit  ソフト登録・編集
      submissions/           掲載リクエスト一覧(投稿者・ランク表示)
components/             UIコンポーネント
lib/
  supabase/              Supabase クライアント(browser/server/proxy/require-user/require-admin)
  data.ts                 DB読み取りヘルパー
  rank.ts                 掲載リクエスト承諾数によるランク定義
  constants.ts, tags.ts, types.ts
proxy.ts                /admin 配下のアクセス制御(Next.js 16 の旧 middleware.ts)
supabase/
  schema.sql              テーブル・RLSポリシー定義(最新の全体スキーマ)
  migration_002_site_stats.sql   既存環境向けの差分(アクセス数)
  migration_003_user_features.sql 既存環境向けの差分(会員機能・ランク)
  seed.sql                 AI調査による初期データ(status=draft)
```

## 技術スタック

Next.js 16 (App Router) / TypeScript / Tailwind CSS 4 / Supabase (Postgres, Auth, Storage)

管理者判定はサービスロールキーを使わず、Google ログインした Supabase セッションの JWT に含まれる `email` を RLS ポリシーと `proxy.ts` / Server Action の両方で照合する方式です。
