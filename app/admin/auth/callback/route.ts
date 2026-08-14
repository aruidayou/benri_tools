import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL } from "@/lib/constants";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const providerError = searchParams.get("error_description") || searchParams.get("error");

  if (providerError) {
    console.error("[admin/auth/callback] provider error:", providerError);
    return NextResponse.redirect(
      `${origin}/admin?error=provider_error&detail=${encodeURIComponent(providerError)}`
    );
  }

  if (!code) {
    console.error("[admin/auth/callback] no code param in callback URL");
    return NextResponse.redirect(`${origin}/admin?error=no_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[admin/auth/callback] exchangeCodeForSession failed:", error.message);
    return NextResponse.redirect(
      `${origin}/admin?error=exchange_failed&detail=${encodeURIComponent(error.message)}`
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email?.toLowerCase().trim();

  if (email === ADMIN_EMAIL.toLowerCase()) {
    return NextResponse.redirect(`${origin}/admin/dashboard`);
  }

  console.error("[admin/auth/callback] email mismatch:", email);
  await supabase.auth.signOut();
  return NextResponse.redirect(
    `${origin}/admin?error=unauthorized&detail=${encodeURIComponent(email ?? "unknown")}`
  );
}
