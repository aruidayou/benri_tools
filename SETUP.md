# セットアップ手順

このアプリを動かすには、あなた自身の Supabase プロジェクトと Google OAuth クライアントが必要です。以下の手順は Claude では代行できない(アカウント作成・認証情報の入力にあたるため)ので、ご自身で行ってください。完了後、`.env.local` の中身を教えていただければ動作確認をお手伝いします。

## 1. Supabase プロジェクトを作成

1. https://supabase.com/ にアクセスしてアカウント作成・ログイン
2. 「New project」から新規プロジェクトを作成(リージョンは Tokyo `ap-northeast-1` がおすすめ)
3. プロジェクトのダッシュボード → **Project Settings → API** を開き、以下をメモ
   - `Project URL`
   - `Publishable key`(`sb_publishable_...` から始まるキー。旧称 `anon public` キー)

## 2. 環境変数を設定

`benri-soft-site` フォルダ直下に `.env.local` を作成し(`.env.local.example` をコピー)、上でメモした値を入力してください。

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxx
```

## 3. データベースを作成

Supabase ダッシュボード → **SQL Editor** で以下を順番に実行してください。

1. [`supabase/schema.sql`](./supabase/schema.sql) の中身を貼り付けて実行
   - `software` / `submissions` テーブル、RLS ポリシー、アイコン用の Storage バケット `icons` が作成されます
2. (任意) [`supabase/seed.sql`](./supabase/seed.sql) の中身を貼り付けて実行
   - AI が調査した便利ソフト候補 19 件が `status = 'draft'`(下書き)として登録されます
   - 管理画面 (`/admin/dashboard`) で内容を確認し、アイコンを設定してから「公開」に切り替えてください
   - ダウンロードURLは調査時点のものです。公開前に必ずご自身でアクセスして正規サイトであることを確認してください
3. 既に 1〜2 を実行済みの環境(本番など)では、以下のマイグレーションも追加で実行してください(新規に `schema.sql` から実行する場合はどちらも含まれているので不要です)
   - [`supabase/migration_002_site_stats.sql`](./supabase/migration_002_site_stats.sql): アクセス数カウンター用の `site_stats` テーブルと `increment_page_views()` 関数
   - [`supabase/migration_003_social_accounts.sql`](./supabase/migration_003_social_accounts.sql): 一般ユーザーアカウント(`profiles`)・星評価・ブックマーク・コメント・ランク集計用のテーブル一式

## 4. Google ログインを設定

管理画面 (`/admin`) は Google ログインのみに対応しており、`kubozhongyu@gmail.com` 以外のアカウントでは弾かれます(`lib/constants.ts` の `ADMIN_EMAIL` と `supabase/schema.sql` のポリシーで二重にチェックしています)。

### 4-1. Google Cloud で OAuth クライアントを作成

1. https://console.cloud.google.com/ でプロジェクトを作成(または既存のものを使用)
2. **APIとサービス → OAuth 同意画面** を設定(User Type: 外部 / テストユーザーに `kubozhongyu@gmail.com` を追加、または公開に設定)
3. **APIとサービス → 認証情報 → 認証情報を作成 → OAuth クライアント ID**
   - アプリケーションの種類: `ウェブアプリケーション`
   - 承認済みのリダイレクト URI に、Supabase ダッシュボードの **Authentication → Sign In / Providers → Google** の画面に表示されている callback URL を追加
     - 形式: `https://xxxxxxxxxxxx.supabase.co/auth/v1/callback`
4. 発行された **クライアントID** と **クライアントシークレット** をメモ

### 4-2. Supabase に Google プロバイダを設定

1. Supabase ダッシュボード → **Authentication → Sign In / Providers → Google** を開く
2. 有効化して、4-1 で取得した クライアントID / クライアントシークレット を入力して保存

### 4-3. リダイレクトURLを許可リストに追加

1. Supabase ダッシュボード → **Authentication → URL Configuration**
2. **Site URL** に `http://localhost:3000` を設定(本番公開時は本番URLに変更)
3. **Redirect URLs** に `http://localhost:3000/admin/auth/callback` を追加

## 5. 一般ユーザー向けログイン(Google + メール)を設定

サイト訪問者は `/login` から Google またはメール(6桁コード)でログインできます。管理者ログインとは別の
コールバック(`/auth/callback`)を使いますが、Google OAuth クライアント自体は 4-1 で作ったものを
そのまま使い回せます(Supabase側のcallback URLは共通のため、Google Cloud側の追加設定は不要です)。

### 5-1. リダイレクトURLを追加

1. Supabase ダッシュボード → **Authentication → URL Configuration**
2. **Redirect URLs** に `http://localhost:3000/auth/callback` を追加(4-3 で追加した
   `/admin/auth/callback` はそのまま残しておいてください)

### 5-2. メールのOTPコード(6桁の数字)を送るようテンプレートを編集

Supabase の「Magic Link」メールテンプレートは既定ではリンクのみで、6桁コード(`{{ .Token }}`)が
含まれていません。このアプリはコード入力方式なので、テンプレートに追加が必要です。

1. Supabase ダッシュボード → **Authentication → Email Templates → Magic Link**
2. 本文(HTML)のどこかに `{{ .Token }}` を追加(例: `<p>認証コード: {{ .Token }}</p>` を1行追加)
3. 保存

これでメールアドレスを入力すると、6桁コードが記載されたメールが届くようになります。

## 6. 依存パッケージのインストールと起動

```bash
npm install
npm run dev
```

`http://localhost:3000` で公開サイトが、`http://localhost:3000/admin` で管理ログイン画面が表示されます。

## 7. 動作確認のポイント

- 公開サイト(`/`, `/software/[id]`, `/request`): ログイン不要でアクセスできる
- `/admin` に `kubozhongyu@gmail.com` の Google アカウントでログインできる
- それ以外の Google アカウントでログインしようとすると「権限がありません」と表示されてログアウトされる
- 管理画面でソフトを「公開」に切り替えると、公開サイトの一覧に表示される
- `/login` から Google またはメールでログインでき、ソフト詳細ページで星評価・ブックマーク・
  コメントができる
- 掲載リクエストを承認すると、投稿者(ログインしていた場合)のランクが上がる(`/mypage` で確認可能)
- 管理ダッシュボードに「アクセス数」「アカウント数」「運営継続時間」が表示される

## 管理者メールアドレスを変更したい場合

以下の 2 箇所を同じメールアドレスに揃えて変更してください(片方だけ変えると画面には入れても DB操作が全て失敗する、または逆に画面には弾かれるが RLS だけ通ってしまう、といった不整合が起きます)。

- [`lib/constants.ts`](./lib/constants.ts) の `ADMIN_EMAIL`
- [`supabase/schema.sql`](./supabase/schema.sql) 内のすべての `'kubozhongyu@gmail.com'`(Supabase の SQL Editor で再実行、または `alter policy` で更新)
