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
  // アクセス数はログインユーザーのみをカウントし、運営自身(ADMIN_EMAIL)の
  // アクセスは除外する。未ログインの匿名アクセスはカウントしない。
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const shouldCount = !!user && user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase();

  after(async () => {
    if (!shouldCount) return;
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
