import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import {
  getProfile,
  listUserBookmarks,
  listUserRatings,
  listUserSubmissions,
} from "@/lib/data";
import { getRankLabel } from "@/lib/rank";
import { SoftwareCard } from "@/components/SoftwareCard";
import { RankBadge } from "@/components/RankBadge";
import { updateDisplayName } from "@/app/mypage/actions";

const SUBMISSION_STATUS_LABEL: Record<string, string> = {
  pending: "審査待ち",
  approved: "承認済み",
  rejected: "却下",
};

const SUBMISSION_STATUS_STYLE: Record<string, string> = {
  pending: "bg-[#f3e9d2] text-kin",
  approved: "bg-take-pale text-take",
  rejected: "bg-ai-pale text-sumi-soft",
};

// /mypage(通常ページ)と @modal によるポップアップ表示の両方から使う共通コンテンツ。
export async function MyPageContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/mypage");
  }

  const supabase = await createClient();

  const [profile, bookmarks, ratings, submissions] = await Promise.all([
    getProfile(supabase, user.id),
    listUserBookmarks(supabase, user.id),
    listUserRatings(supabase, user.id),
    listUserSubmissions(supabase, user.id),
  ]);

  const approvedCount = profile?.approved_submission_count ?? 0;

  return (
    <div className="p-6 sm:p-8">
      <Link href="/" className="link-brush text-sm text-sumi-soft hover:text-shu">
        ← ホームに戻る
      </Link>

      <div className="animate-fade-slide-up mt-4 rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif-jp text-xl font-bold text-sumi">マイページ</h1>
          <RankBadge approvedCount={approvedCount} />
        </div>
        <p className="mt-1 text-sm text-sumi-soft">
          掲載リクエスト承認数: {approvedCount} 件({getRankLabel(approvedCount)})
        </p>

        <form action={updateDisplayName} className="mt-4 flex flex-wrap gap-2">
          <input
            name="display_name"
            type="text"
            defaultValue={profile?.display_name ?? ""}
            placeholder="表示名"
            className="rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none focus:border-shu"
          />
          <button
            type="submit"
            className="btn-hanko rounded-full bg-ai px-4 py-2 text-sm font-semibold text-washi hover:bg-ai-light"
          >
            表示名を更新
          </button>
        </form>
      </div>

      <section className="mt-10">
        <h2 className="font-serif-jp text-lg font-bold text-sumi">
          ブックマーク ({bookmarks.length})
        </h2>
        {bookmarks.length === 0 ? (
          <p className="mt-3 text-sm text-sumi-soft">
            まだブックマークがありません。
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {bookmarks.map((b) => (
              <SoftwareCard key={b.software_id} software={b.software} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-serif-jp text-lg font-bold text-sumi">
          評価したソフト ({ratings.length})
        </h2>
        {ratings.length === 0 ? (
          <p className="mt-3 text-sm text-sumi-soft">まだ評価がありません。</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {ratings.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between rounded-xl border border-ai/10 bg-washi p-3 text-sm"
              >
                <span className="font-medium text-sumi">{r.software.name}</span>
                <span className="text-kin">{"★".repeat(r.stars)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-serif-jp text-lg font-bold text-sumi">
          掲載リクエスト履歴 ({submissions.length})
        </h2>
        {submissions.length === 0 ? (
          <p className="mt-3 text-sm text-sumi-soft">
            まだリクエストがありません。
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {submissions.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-ai/10 bg-washi p-3 text-sm"
              >
                <span className="font-medium text-sumi">{s.app_name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${SUBMISSION_STATUS_STYLE[s.status]}`}
                >
                  {SUBMISSION_STATUS_LABEL[s.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
