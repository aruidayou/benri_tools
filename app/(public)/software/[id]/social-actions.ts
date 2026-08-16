"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("ログインが必要です。");
  return { supabase, user };
}

export async function rateSoftware(formData: FormData) {
  const { supabase, user } = await requireUser();
  const softwareId = String(formData.get("software_id") || "");
  const stars = Number(formData.get("stars") || 0);
  if (!softwareId || stars < 1 || stars > 5) return;

  const { error } = await supabase
    .from("ratings")
    .upsert(
      { software_id: softwareId, user_id: user.id, stars },
      { onConflict: "software_id,user_id" }
    );
  if (error) throw error;

  revalidatePath(`/software/${softwareId}`);
}

export async function toggleBookmark(formData: FormData) {
  const { supabase, user } = await requireUser();
  const softwareId = String(formData.get("software_id") || "");
  if (!softwareId) return;

  const { data: existing } = await supabase
    .from("bookmarks")
    .select("software_id")
    .eq("software_id", softwareId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("bookmarks")
      .delete()
      .eq("software_id", softwareId)
      .eq("user_id", user.id);
  } else {
    await supabase
      .from("bookmarks")
      .insert({ software_id: softwareId, user_id: user.id });
  }

  revalidatePath(`/software/${softwareId}`);
  revalidatePath("/mypage");
}

export type CommentFormState = { success: boolean; message?: string };

export async function postComment(
  softwareId: string,
  _prevState: CommentFormState,
  formData: FormData
): Promise<CommentFormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "ログインが必要です。" };

  const body = String(formData.get("body") || "").trim();
  if (!body) return { success: false, message: "コメントを入力してください。" };

  const { error } = await supabase
    .from("comments")
    .insert({ software_id: softwareId, user_id: user.id, body });
  if (error) return { success: false, message: "投稿に失敗しました。" };

  revalidatePath(`/software/${softwareId}`);
  return { success: true };
}

export async function deleteComment(formData: FormData) {
  const { supabase } = await requireUser();
  const commentId = String(formData.get("comment_id") || "");
  const softwareId = String(formData.get("software_id") || "");
  if (!commentId) return;

  // 本人以外(管理者含む)の削除はRLSが許可した場合のみ成功する
  await supabase.from("comments").delete().eq("id", commentId);
  revalidatePath(`/software/${softwareId}`);
}
