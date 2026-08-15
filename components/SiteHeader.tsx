import Link from "next/link";
import Image from "next/image";
import { SITE_NAME } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/data";
import { getRank } from "@/lib/rank";
import { UserMenu } from "@/components/UserMenu";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user ? await getProfile(supabase, user.id) : null;

  return (
    <header className="relative border-b-4 border-shu bg-ai text-washi">
      <div className="pattern-seigaiha animate-wave-scroll absolute inset-x-0 bottom-0 h-2 opacity-80" />
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt={SITE_NAME}
            width={40}
            height={40}
            className="animate-stamp-in rounded-full shadow-sm"
          />
          <span className="font-serif-jp text-lg font-bold tracking-wide text-washi sm:text-xl">
            {SITE_NAME}
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link href="/" className="link-brush text-washi/90 hover:text-washi">
            ソフトを探す
          </Link>
          <Link
            href="/request"
            className="btn-hanko rounded-full bg-shu px-4 py-2 text-washi shadow-sm hover:bg-shu-light"
          >
            掲載をリクエスト
          </Link>
          {user ? (
            <UserMenu
              displayName={profile?.display_name ?? "ユーザー"}
              rank={getRank(profile?.approved_submission_count ?? 0)}
            />
          ) : (
            <Link
              href="/login"
              className="btn-hanko rounded-full border border-washi/40 px-4 py-2 text-washi hover:bg-washi/10"
            >
              ログイン
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
