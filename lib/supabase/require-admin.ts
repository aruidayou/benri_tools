import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/constants";

// proxy.ts でも /admin 配下を保護しているが、Server Function は proxy の
// matcher から外れていても直接呼び出せるため、各ページ/Server Action の
// 冒頭でも必ず呼び出す(Next.js 公式ガイド推奨の二重チェック)。
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    redirect("/admin");
  }

  return { supabase, user };
}
