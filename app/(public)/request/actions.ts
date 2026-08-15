"use server";

import { createClient } from "@/lib/supabase/server";

export type RequestFormState = {
  success: boolean;
  message?: string;
  errors?: {
    app_name?: string;
    url?: string;
    description?: string;
  };
};

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function submitRequest(
  _prevState: RequestFormState,
  formData: FormData
): Promise<RequestFormState> {
  const appName = String(formData.get("app_name") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  const errors: RequestFormState["errors"] = {};
  if (!appName) errors.app_name = "アプリ名を入力してください。";
  if (!description) errors.description = "概要を入力してください。";
  if (url && !isValidUrl(url)) {
    errors.url = "URLの形式が正しくありません。";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("submissions").insert({
    app_name: appName,
    url: url || null,
    description,
    user_id: user?.id ?? null,
  });

  if (error) {
    return {
      success: false,
      message: "送信に失敗しました。時間をおいて再度お試しください。",
    };
  }

  return { success: true, message: "リクエストを受け付けました。ありがとうございます！" };
}
