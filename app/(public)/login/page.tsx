import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SITE_NAME } from "@/lib/constants";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/mypage");
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-16">
      <h1 className="font-serif-jp text-xl font-bold text-sumi">{SITE_NAME}</h1>
      <p className="mt-2 text-center text-sm text-sumi-soft">
        ログインすると評価・ブックマーク・コメントが使えます。
      </p>
      <div className="animate-fade-slide-up mt-8 w-full rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm sm:p-8">
        <LoginForm />
      </div>
    </div>
  );
}
