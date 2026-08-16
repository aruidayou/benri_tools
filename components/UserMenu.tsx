import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import { signOutAction } from "@/app/auth/actions";
import { ADMIN_EMAIL } from "@/lib/constants";

export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="btn-hanko rounded-full border border-washi/40 px-4 py-1.5 text-sm text-washi hover:bg-washi/10"
      >
        ログイン
      </Link>
    );
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const name = profile?.display_name || user.email?.split("@")[0] || "ユーザー";
  const isAdmin = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-washi/30 px-3 py-1.5 text-sm text-washi hover:bg-washi/10">
        {profile?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatar_url} alt="" className="h-6 w-6 rounded-full" />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-shu text-xs font-bold text-washi">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        {name}
      </summary>
      <div className="absolute right-0 z-10 mt-2 w-40 overflow-hidden rounded-xl border border-ai/15 bg-washi py-1 text-sumi shadow-lg">
        <Link href="/mypage" className="block px-4 py-2 text-sm hover:bg-ai-pale">
          マイページ
        </Link>
        {isAdmin && (
          <Link
            href="/admin"
            className="block px-4 py-2 text-sm text-shu hover:bg-shu-pale"
          >
            管理画面へ
          </Link>
        )}
        <form action={signOutAction}>
          <button
            type="submit"
            className="block w-full px-4 py-2 text-left text-sm hover:bg-ai-pale"
          >
            ログアウト
          </button>
        </form>
      </div>
    </details>
  );
}
