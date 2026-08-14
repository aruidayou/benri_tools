import { after } from "next/server";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { createAnonClient } from "@/lib/supabase/anon";
import { incrementPageViews } from "@/lib/data";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  after(async () => {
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
