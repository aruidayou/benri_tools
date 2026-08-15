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
3. 既に 1〜2 を実行済みの環境(本番など)では [`supabase/migration_002_site_stats.sql`](./supabase/migration_002_site_stats.sql) と [`supabase/migration_003_user_features.sql`](./supabase/migration_003_user_features.sql) も追加で実行してください
   - migration_002: アクセス数カウンター用の `site_stats` テーブルと `increment_page_views()` 関数が追加されます
   - migration_003: 公開サイトのログイン(会員登録・評価・ブックマーク・コメント・ランク)用のテーブルが追加されます
   - 新規に `schema.sql` から実行する場合はどちらの内容も含まれているので不要です

## 4. Google ログインを設定(管理画面用)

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
3. **Redirect URLs** に以下の2つを追加(どちらも必要です)
   - `http://localhost:3000/admin/auth/callback`(管理画面ログイン用)
   - `http://localhost:3000/auth/callback`(公開サイトの会員ログイン用)

## 5. 公開サイトのログイン(会員登録)を設定

公開サイトのログインは Google / メールアドレス / 電話番号 の3方式に対応しています。ログインすると評価・ブックマーク・コメント・掲載リクエストのランクが使えるようになります。

### 5-1. Google

手順4で設定した Google プロバイダがそのまま使えます(追加設定は不要です)。

### 5-2. メールアドレス(OTPコード)

1. Supabase ダッシュボード → **Authentication → Sign In / Providers → Email** が有効になっていることを確認(デフォルトで有効)
2. **Authentication → Emails → Templates → Magic Link** を開き、本文に `{{ .Token }}` が含まれていることを確認してください(6桁のログインコードとして送信されます)。含まれていない場合は追記してください
3. 開発中に無料枠のメール送信数上限に達した場合は、**Authentication → Sign In / Providers → SMTP** から独自の SMTP を設定してください

### 5-3. 電話番号(SMS OTP)

電話番号ログインには SMS 送信サービス(Twilio など)のアカウントが別途必要です。

1. https://www.twilio.com/ 等でアカウントを作成し、Account SID / Auth Token / 送信元電話番号を取得
2. Supabase ダッシュボード → **Authentication → Sign In / Providers → Phone** を開いて有効化し、取得した情報を入力して保存
3. 電話番号ログインを使わない場合は、この手順はスキップしてかまいません(ログイン画面のメール/Googleログインは影響を受けません)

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
- `/login` から Google / メール / 電話番号でログインでき、ログイン後はソフト詳細ページで評価・ブックマーク・コメントができる
- 掲載リクエストがログイン中に承諾されると `/mypage` のランクが上がる
- 管理ダッシュボードの「登録アカウント数」が `/login` で新規登録するたびに増える

## 管理者メールアドレスを変更したい場合

以下の 2 箇所を同じメールアドレスに揃えて変更してください(片方だけ変えると画面には入れても DB操作が全て失敗する、または逆に画面には弾かれるが RLS だけ通ってしまう、といった不整合が起きます)。

- [`lib/constants.ts`](./lib/constants.ts) の `ADMIN_EMAIL`
- [`supabase/schema.sql`](./supabase/schema.sql) 内のすべての `'kubozhongyu@gmail.com'`(Supabase の SQL Editor で再実行、または `alter policy` で更新)
