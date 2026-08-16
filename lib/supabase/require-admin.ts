import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import { ADMIN_EMAIL } from "@/lib/constants";

// proxy.ts でも /admin 配下を保護しているが、Server Function は proxy の
// matcher から外れていても直接呼び出せるため、各ページ/Server Action の
// 冒頭でも必ず呼び出す(Next.js 公式ガイド推奨の二重チェック)。
// admin(protected)/layout.tsx と各ページの両方から呼ばれるが、
// getCurrentUser() がリクエスト単位でメモ化されているため二重にはならない。
export async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    redirect("/admin");
  }

  const supabase = await createClient();
  return { supabase, user };
}
