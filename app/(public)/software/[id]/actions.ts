"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireLoggedInUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("ログインが必要です。");
  return { supabase, user };
}

export async function rateSoftware(formData: FormData) {
  const softwareId = String(formData.get("software_id") || "");
  const rating = Number(formData.get("rating"));
  if (!softwareId || !Number.isInteger(rating) || rating < 1 || rating > 5) return;

  const { supabase, user } = await requireLoggedInUser();

  const { error } = await supabase
    .from("ratings")
    .upsert(
      { software_id: softwareId, user_id: user.id, rating },
      { onConflict: "software_id,user_id" }
    );
  if (error) throw error;

  revalidatePath(`/software/${softwareId}`);
  revalidatePath("/");
}

export async function toggleBookmark(formData: FormData) {
  const softwareId = String(formData.get("software_id") || "");
  if (!softwareId) return;

  const { supabase, user } = await requireLoggedInUser();

  const { data: existing, error: fetchError } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("software_id", softwareId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (fetchError) throw fetchError;

  if (existing) {
    const { error } = await supabase.from("bookmarks").delete().eq("id", existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("bookmarks")
      .insert({ software_id: softwareId, user_id: user.id });
    if (error) throw error;
  }

  revalidatePath(`/software/${softwareId}`);
  revalidatePath("/");
  revalidatePath("/mypage");
}

export type CommentFormState = {
  success: boolean;
  message?: string;
};

export async function addComment(
  _prevState: CommentFormState,
  formData: FormData
): Promise<CommentFormState> {
  const softwareId = String(formData.get("software_id") || "");
  const body = String(formData.get("body") || "").trim();

  if (!body) {
    return { success: false, message: "コメントを入力してください。" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "ログインが必要です。" };
  }

  const { error } = await supabase
    .from("comments")
    .insert({ software_id: softwareId, user_id: user.id, body });
  if (error) {
    return {
      success: false,
      message: "送信に失敗しました。時間をおいて再度お試しください。",
    };
  }

  revalidatePath(`/software/${softwareId}`);
  return { success: true, message: "コメントしました。" };
}

export async function deleteComment(formData: FormData) {
  const id = String(formData.get("id") || "");
  const softwareId = String(formData.get("software_id") || "");
  if (!id) return;

  const { supabase, user } = await requireLoggedInUser();

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;

  revalidatePath(`/software/${softwareId}`);
}
