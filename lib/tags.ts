export const OS_TAGS = ["Windows", "Mac", "Linux", "iOS", "Android", "Web"] as const;

export type OsTag = (typeof OS_TAGS)[number];

// 新規登録時の入力補助用の候補。カテゴリタグ自体は自由入力(text[])。
export const CATEGORY_TAG_SUGGESTIONS = [
  "ランチャー",
  "ファイル管理",
  "画像編集",
  "動画編集",
  "音声/オーディオ",
  "テキスト/メモ",
  "圧縮解凍",
  "スクリーンショット",
  "クリップボード拡張",
  "システムユーティリティ",
  "ウィンドウ管理",
  "自動化/スクリプト",
  "セキュリティ",
  "開発/プログラミング",
  "変換ツール",
] as const;
