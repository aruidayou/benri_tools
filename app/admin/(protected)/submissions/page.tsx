import { requireAdmin } from "@/lib/supabase/require-admin";
import { listSubmissions } from "@/lib/data";
import { setSubmissionStatus, convertToSoftware } from "./actions";
import { RankBadge } from "@/components/RankBadge";
import { getRank } from "@/lib/rank";

const STATUS_LABEL: Record<string, string> = {
  pending: "未対応",
  approved: "登録済み",
  rejected: "却下",
};

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-[#f3e9d2] text-kin",
  approved: "bg-take-pale text-take",
  rejected: "bg-ai-pale text-sumi-soft",
};

export default async function SubmissionsPage() {
  const { supabase } = await requireAdmin();
  const submissions = await listSubmissions(supabase);

  return (
    <div>
      <h1 className="font-serif-jp mb-6 text-xl font-bold text-sumi">掲載リクエスト</h1>

      {submissions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ai/20 bg-washi-deep p-10 text-center text-sm text-sumi-soft">
          リクエストはまだありません。
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {submissions.map((sub) => (
            <li
              key={sub.id}
              className="card-ink rounded-2xl border border-ai/15 bg-washi-deep p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-sumi">{sub.app_name}</h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[sub.status]}`}
                    >
                      {STATUS_LABEL[sub.status]}
                    </span>
                  </div>
                  {sub.url && (
                    <a
                      href={sub.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-xs text-ai hover:underline"
                    >
                      {sub.url}
                    </a>
                  )}
                  <p className="mt-2 whitespace-pre-wrap text-sm text-sumi-soft">
                    {sub.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-sumi-soft/70">
                    <span>受付: {new Date(sub.created_at).toLocaleString("ja-JP")}</span>
                    {sub.profiles ? (
                      <span className="flex items-center gap-1.5">
                        投稿者: {sub.profiles.display_name ?? "ユーザー"}
                        <RankBadge
                          rank={getRank(sub.profiles.approved_submission_count)}
                          size="sm"
                        />
                      </span>
                    ) : (
                      <span>投稿者: 匿名</span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {sub.status !== "approved" && (
                    <form action={convertToSoftware}>
                      <input type="hidden" name="id" value={sub.id} />
                      <button
                        type="submit"
                        className="btn-hanko rounded-full bg-shu px-3 py-1.5 text-xs font-semibold text-washi hover:bg-shu-light"
                      >
                        ソフト登録へ転記
                      </button>
                    </form>
                  )}
                  {sub.status !== "rejected" && (
                    <form action={setSubmissionStatus}>
                      <input type="hidden" name="id" value={sub.id} />
                      <input type="hidden" name="status" value="rejected" />
                      <button
                        type="submit"
                        className="rounded-full border border-ai/25 px-3 py-1.5 text-xs font-medium text-sumi-soft hover:bg-ai-pale"
                      >
                        却下
                      </button>
                    </form>
                  )}
                  {sub.status !== "pending" && (
                    <form action={setSubmissionStatus}>
                      <input type="hidden" name="id" value={sub.id} />
                      <input type="hidden" name="status" value="pending" />
                      <button
                        type="submit"
                        className="rounded-full border border-ai/25 px-3 py-1.5 text-xs font-medium text-sumi-soft hover:bg-ai-pale"
                      >
                        未対応に戻す
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
