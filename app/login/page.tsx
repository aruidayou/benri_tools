import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SITE_NAME } from "@/lib/constants";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { EmailOtpForm } from "@/components/EmailOtpForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const redirectTo = next && next.startsWith("/") ? next : "/";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(redirectTo);
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-10">
      <div className="animate-fade-slide-up rounded-2xl border border-ai/15 bg-washi-deep p-8 shadow-sm">
        <h1 className="font-serif-jp text-center text-lg font-bold text-sumi">
          {SITE_NAME}
        </h1>
        <p className="mt-1 text-center text-sm text-sumi-soft">ログイン</p>

        {error === "login_failed" && (
          <p className="mt-4 rounded-lg bg-shu-pale px-3 py-2 text-center text-sm text-shu">
            ログインに失敗しました。もう一度お試しください。
          </p>
        )}

        <div className="mt-6">
          <GoogleLoginButton redirectPath="/auth/callback" next={redirectTo} />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-sumi-soft/60">
          <div className="h-px flex-1 bg-ai/15" />
          または
          <div className="h-px flex-1 bg-ai/15" />
        </div>

        <EmailOtpForm next={redirectTo} />
      </div>
    </div>
  );
}
