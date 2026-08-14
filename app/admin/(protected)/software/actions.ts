"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/require-admin";

// アイコンはブラウザ側で圧縮した base64 (data URL) をそのまま icon_url に
// 保存する(Supabase Storage は使わない)。優先順位は
// 1. 新しく選択・圧縮した画像 (icon_data)
// 2. 手入力の画像URL (icon_url_input)
// 3. 編集時にもとから設定されていた icon_url (existing_icon_url)
function resolveIconUrl(formData: FormData): string | null {
  const iconData = String(formData.get("icon_data") || "").trim();
  if (iconData) return iconData;

  const iconUrlInput = String(formData.get("icon_url_input") || "").trim();
  if (iconUrlInput) return iconUrlInput;

  const existingIconUrl = String(formData.get("existing_icon_url") || "").trim();
  return existingIconUrl || null;
}

export async function saveSoftware(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const author = String(formData.get("author") || "").trim() || null;
  const downloadUrl = String(formData.get("download_url") || "").trim();
  const status = String(formData.get("status") || "draft");
  const sourceNote = String(formData.get("source_note") || "").trim() || null;
  const osTags = formData.getAll("os_tags").map(String);
  const categoryTags = String(formData.get("category_tags") || "")
    .split(/[,、]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  if (!name || !description || !downloadUrl) {
    throw new Error("アプリ名・概要・ダウンロードURLは必須です。");
  }

  const iconUrl = resolveIconUrl(formData);

  const payload = {
    name,
    description,
    author,
    download_url: downloadUrl,
    status,
    source_note: sourceNote,
    os_tags: osTags,
    category_tags: categoryTags,
    icon_url: iconUrl,
  };

  if (id) {
    const { error } = await supabase.from("software").update(payload).eq("id", id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("software").insert(payload);
    if (error) throw error;
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  redirect("/admin/dashboard");
}

export async function deleteSoftware(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const { error } = await supabase.from("software").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  redirect("/admin/dashboard");
}

export async function toggleStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const nextStatus = String(formData.get("next_status") || "");
  if (!id || (nextStatus !== "draft" && nextStatus !== "published")) return;

  const { error } = await supabase
    .from("software")
    .update({ status: nextStatus })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/admin/dashboard");
  revalidatePath("/");
}
