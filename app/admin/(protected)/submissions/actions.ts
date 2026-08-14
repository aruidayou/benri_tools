"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/require-admin";

export async function setSubmissionStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!id || !["pending", "approved", "rejected"].includes(status)) return;

  const { error } = await supabase
    .from("submissions")
    .update({ status })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/admin/submissions");
}

// リクエスト内容をもとに下書きのソフト情報を作成し、編集画面へ遷移する
export async function convertToSoftware(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return;

  const { data: submission, error: fetchError } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (fetchError) throw fetchError;
  if (!submission) return;

  const { data: created, error: insertError } = await supabase
    .from("software")
    .insert({
      name: submission.app_name,
      description: submission.description,
      download_url: submission.url || "",
      status: "draft",
      source_note: "掲載リクエストより登録(要確認)",
      os_tags: [],
      category_tags: [],
    })
    .select("id")
    .single();
  if (insertError) throw insertError;

  const { error: updateError } = await supabase
    .from("submissions")
    .update({ status: "approved" })
    .eq("id", id);
  if (updateError) throw updateError;

  revalidatePath("/admin/submissions");
  revalidatePath("/admin/dashboard");
  redirect(`/admin/software/${created.id}/edit`);
}
