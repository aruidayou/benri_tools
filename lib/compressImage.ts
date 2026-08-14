// ブラウザ側で画像を縮小してから base64 (data URL) に変換する。
// Supabase Storage を使わず、icon_url カラムに直接 data URL を保存する運用のため、
// アイコンサイズを小さく抑える目的で使用する。
export async function compressImageToDataUrl(
  file: File,
  { maxSize = 256, quality = 0.85 }: { maxSize?: number; quality?: number } = {}
): Promise<string> {
  const bitmap = await createImageBitmap(file);

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("画像の圧縮に失敗しました(Canvas未対応)");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);

  // 透過を保持したいアイコン画像が多いため PNG を既定にする(リサイズだけでも
  // ピクセル数が減るぶん十分に軽くなる)。JPEGでの高圧縮が必要な場合は
  // quality を利用する呼び出し側で mime を切り替えてもよい。
  return canvas.toDataURL("image/png", quality);
}
