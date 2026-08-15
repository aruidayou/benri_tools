import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// マイページなど、公開サイトの「ログイン必須」ページの冒頭で呼ぶ。
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}
