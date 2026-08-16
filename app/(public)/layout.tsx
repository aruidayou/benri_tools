import { after } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import { createAnonClient } from "@/lib/supabase/anon";
import { incrementPageViews } from "@/lib/data";
import { ADMIN_EMAIL } from "@/lib/constants";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // アクセス数は「ログイン済み・管理者本人を除くユーザー」のみカウントする。
  // after() の中では cookies() が使えないため、判定は先にここで行っておく。
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const shouldCountView =
    !!user && user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase();

  after(async () => {
    if (!shouldCountView) return;
    try {
      await incrementPageViews(createAnonClient());
    } catch {
      // migration未適用など、失敗してもページ表示には影響させない
    }
  });

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
