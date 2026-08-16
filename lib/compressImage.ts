// ブラウザ側で画像を縮小してから base64 (data URL) に変換する。
// Supabase Storage を使わず、icon_url カラムに直接 data URL を保存する運用のため、
// ページ読み込みが重くならないようアイコンのバイト数を小さく抑える目的で使用する。
export async function compressImageToDataUrl(
  file: File,
  { maxSize = 192, quality = 0.82 }: { maxSize?: number; quality?: number } = {}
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

  // WebPは透過(アルファチャンネル)を保ったまま非可逆圧縮できるため、
  // 同じ見た目でもPNGよりかなり軽くなる。主要ブラウザは全てエンコードに対応。
  return canvas.toDataURL("image/webp", quality);
}
