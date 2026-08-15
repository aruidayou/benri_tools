import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { listSoftware, listRatingSummaries, listBookmarkedSoftwareIds } from "@/lib/data";
import { SoftwareCard } from "@/components/SoftwareCard";
import { FilterBar } from "@/components/FilterBar";
import { SITE_NAME } from "@/lib/constants";

export default async function TopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; os?: string; category?: string }>;
}) {
  const { q, os, category } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const software = await listSoftware(supabase, {
    status: "published",
    q,
    os,
    category,
  });
  const ratingSummaries = await listRatingSummaries(
    supabase,
    software.map((s) => s.id)
  );
  const bookmarkedIds = user
    ? await listBookmarkedSoftwareIds(supabase, user.id)
    : new Set<string>();

  const categoryOptions = Array.from(
    new Set(software.flatMap((s) => s.category_tags))
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="animate-fade-slide-up mb-8 text-center">
        <Image
          src="/logo.png"
          alt=""
          width={72}
          height={72}
          className="animate-stamp-in mx-auto rounded-full shadow-md"
        />
        <h1 className="font-serif-jp mt-4 text-2xl font-bold text-sumi sm:text-3xl">
          {SITE_NAME}
        </h1>
        <p className="mt-2 text-sm text-sumi-soft">
          知っておくと得する便利なフリーソフト・ツールをまとめて紹介しています。
        </p>
      </div>

      <div className="mb-6">
        <FilterBar
          q={q}
          os={os}
          category={category}
          categoryOptions={categoryOptions}
        />
      </div>

      {software.length === 0 ? (
        <p className="animate-fade-slide-up rounded-2xl border border-dashed border-ai/20 bg-washi-deep p-10 text-center text-sm text-sumi-soft">
          条件に合うソフトが見つかりませんでした。
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {software.map((s) => (
            <SoftwareCard
              key={s.id}
              software={s}
              ratingSummary={ratingSummaries.get(s.id)}
              bookmarked={bookmarkedIds.has(s.id)}
              canBookmark={!!user}
            />
          ))}
        </div>
      )}
    </div>
  );
}
