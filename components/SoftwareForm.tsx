"use client";

import { useState } from "react";
import { saveSoftware } from "@/app/admin/(protected)/software/actions";
import { OS_TAGS, CATEGORY_TAG_SUGGESTIONS } from "@/lib/tags";
import { IconThumb } from "@/components/IconThumb";
import { compressImageToDataUrl } from "@/lib/compressImage";
import type { Software } from "@/lib/types";

export function SoftwareForm({ software }: { software?: Software }) {
  const [iconPreview, setIconPreview] = useState<string | null>(
    software?.icon_url ?? null
  );
  // 選択した画像を圧縮した base64 (data URL)。これが入っていれば
  // 送信時にサーバーへそのまま icon_url として保存する。
  const [iconData, setIconData] = useState<string>("");
  const [iconUrlValue, setIconUrlValue] = useState(
    software?.icon_url?.startsWith("http") ? software.icon_url : ""
  );
  const [compressing, setCompressing] = useState(false);
  const [compressError, setCompressError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressError(null);
    setCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, { maxSize: 256 });
      setIconData(dataUrl);
      setIconPreview(dataUrl);
      setIconUrlValue(""); // ファイル指定を優先し、URL欄はクリアする
    } catch {
      setCompressError("画像の圧縮に失敗しました。別の画像でお試しください。");
    } finally {
      setCompressing(false);
    }
  }

  return (
    <form
      action={saveSoftware}
      className="flex flex-col gap-6"
    >
      {software && <input type="hidden" name="id" value={software.id} />}
      <input type="hidden" name="icon_data" value={iconData} />
      <input
        type="hidden"
        name="existing_icon_url"
        value={software?.icon_url ?? ""}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-sumi">
            アプリ名 <span className="text-shu">必須</span>
          </label>
          <input
            name="name"
            type="text"
            required
            defaultValue={software?.name}
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-sumi">
            作者
          </label>
          <input
            name="author"
            type="text"
            defaultValue={software?.author ?? ""}
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-sumi">
          ダウンロードURL <span className="text-shu">必須</span>
        </label>
        <input
          name="download_url"
          type="url"
          required
          placeholder="https://"
          defaultValue={software?.download_url}
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-sumi">
          概要 <span className="text-shu">必須</span>
        </label>
        <textarea
          name="description"
          required
          rows={5}
          defaultValue={software?.description}
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-sumi">
          対応OS
        </span>
        <div className="flex flex-wrap gap-3">
          {OS_TAGS.map((tag) => (
            <label
              key={tag}
              className="flex items-center gap-1.5 rounded-full border border-ai/20 px-3 py-1.5 text-sm transition-colors has-checked:border-shu has-checked:bg-shu-pale"
            >
              <input
                type="checkbox"
                name="os_tags"
                value={tag}
                defaultChecked={software?.os_tags.includes(tag)}
              />
              {tag}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-sumi">
          カテゴリタグ(カンマ区切り)
        </label>
        <input
          name="category_tags"
          type="text"
          defaultValue={software?.category_tags.join(", ") ?? ""}
          placeholder="例: ランチャー, システムユーティリティ"
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
        <p className="mt-1 text-xs text-sumi-soft/70">
          候補: {CATEGORY_TAG_SUGGESTIONS.join(" / ")}
        </p>
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-sumi">
          アプリアイコン
        </span>
        <div className="flex items-center gap-4">
          <IconThumb iconUrl={iconPreview} name={software?.name ?? "?"} size={56} />
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-sumi-soft"
            />
            {compressing && (
              <p className="mt-1 text-xs text-sumi-soft/70">画像を圧縮しています...</p>
            )}
            {compressError && (
              <p className="mt-1 text-xs text-shu">{compressError}</p>
            )}
            <input
              name="icon_url_input"
              type="url"
              placeholder="または画像URLを直接指定 (https://)"
              value={iconUrlValue}
              onChange={(e) => {
                setIconUrlValue(e.target.value);
                if (e.target.value) {
                  setIconPreview(e.target.value);
                  setIconData(""); // URL指定を優先し、ファイル圧縮結果はクリアする
                }
              }}
              className="mt-2 w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
            />
            <p className="mt-1 text-xs text-sumi-soft/70">
              選択した画像は256pxまで縮小してそのまま保存します(外部ストレージ不要)。
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-sumi">
            公開ステータス
          </label>
          <select
            name="status"
            defaultValue={software?.status ?? "draft"}
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
          >
            <option value="draft">下書き(非公開)</option>
            <option value="published">公開</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-sumi">
            管理メモ(サイトには表示されません)
          </label>
          <input
            name="source_note"
            type="text"
            defaultValue={software?.source_note ?? ""}
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
          />
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={compressing}
          className="btn-hanko rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light disabled:opacity-60"
        >
          {compressing ? "画像を処理中..." : software ? "更新する" : "登録する"}
        </button>
      </div>
    </form>
  );
}
