import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAIL, SITE_NAME } from "@/lib/constants";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "権限がありません。管理者アカウントでログインしてください。",
  exchange_failed: "Google認証のセッション交換に失敗しました。",
  no_code: "Googleからの応答にcodeが含まれていませんでした。",
  provider_error: "Google/Supabase側でエラーが返されました。",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; detail?: string }>;
}) {
  const { error, detail } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    redirect("/admin/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-washi px-4">
      <div className="animate-fade-slide-up w-full max-w-sm rounded-2xl border border-ai/15 bg-washi-deep p-8 text-center shadow-sm">
        <h1 className="font-serif-jp text-lg font-bold text-sumi">{SITE_NAME}</h1>
        <p className="mt-1 text-sm text-sumi-soft">管理ダッシュボード</p>

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
            <p>{ERROR_MESSAGES[error] ?? `エラー: ${error}`}</p>
            {detail && (
              <p className="mt-1 break-all text-xs text-rose-400">詳細: {detail}</p>
            )}
          </div>
        )}

        <div className="mt-6">
          <GoogleLoginButton />
        </div>
      </div>
    </div>
  );
}
