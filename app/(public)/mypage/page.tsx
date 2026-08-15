import Link from "next/link";
import { requireUser } from "@/lib/supabase/require-user";
import { getProfile, listBookmarkedSoftware, listRatingSummaries } from "@/lib/data";
import { RankBadge } from "@/components/RankBadge";
import { getRank, getNextRank } from "@/lib/rank";
import { SoftwareCard } from "@/components/SoftwareCard";

export default async function MyPage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const approvedCount = profile?.approved_submission_count ?? 0;
  const rank = getRank(approvedCount);
  const next = getNextRank(approvedCount);

  const bookmarks = await listBookmarkedSoftware(supabase, user.id);
  const ratingSummaries = await listRatingSummaries(
    supabase,
    bookmarks.map((s) => s.id)
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif-jp text-xl font-bold text-sumi">マイページ</h1>

      <div className="animate-fade-slide-up mt-6 rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm">
        <p className="text-sm text-sumi-soft">{user.email ?? user.phone ?? "ログイン中"}</p>
        <div className="mt-3 flex items-center gap-3">
          <RankBadge rank={rank} />
          <span className="text-sm text-sumi-soft">
            掲載リクエスト承諾数: {approvedCount} 件
          </span>
        </div>
        {next ? (
          <p className="mt-2 text-xs text-sumi-soft/70">
            次のランク「{next.label}」まであと {next.minApproved - approvedCount} 件
          </p>
        ) : (
          <p className="mt-2 text-xs text-sumi-soft/70">最高ランクに到達しています。</p>
        )}
        <Link
          href="/request"
          className="link-brush mt-4 inline-block text-sm text-shu hover:text-shu-light"
        >
          掲載をリクエストしてランクを上げる →
        </Link>
      </div>

      <h2 className="font-serif-jp mt-10 mb-4 text-lg font-bold text-sumi">
        ブックマーク ({bookmarks.length})
      </h2>
      {bookmarks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ai/20 bg-washi-deep p-10 text-center text-sm text-sumi-soft">
          まだブックマークがありません。
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {bookmarks.map((s) => (
            <SoftwareCard
              key={s.id}
              software={s}
              ratingSummary={ratingSummaries.get(s.id)}
              bookmarked
              canBookmark
            />
          ))}
        </div>
      )}
    </div>
  );
}
