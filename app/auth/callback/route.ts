import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 一般ユーザー向け(管理者メール制限なし)のGoogle OAuthコールバック。
// 管理者用は app/admin/auth/callback/route.ts で別途処理している。
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
  }

  return NextResponse.redirect(`${origin}/login?error=login_failed`);
}
