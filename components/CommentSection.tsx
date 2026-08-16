import { RankBadge } from "@/components/RankBadge";
import { CommentForm } from "@/components/CommentForm";
import { deleteComment } from "@/app/(public)/software/[id]/social-actions";
import type { Comment } from "@/lib/types";

export function CommentSection({
  softwareId,
  comments,
  currentUserId,
  isAdmin,
}: {
  softwareId: string;
  comments: Comment[];
  currentUserId: string | null;
  isAdmin: boolean;
}) {
  return (
    <div className="mt-10">
      <h2 className="font-serif-jp text-lg font-bold text-sumi">
        コメント ({comments.length})
      </h2>

      {currentUserId ? (
        <div className="mt-4">
          <CommentForm softwareId={softwareId} />
        </div>
      ) : (
        <p className="mt-3 text-sm text-sumi-soft">
          <a
            href={`/login?next=/software/${softwareId}`}
            className="text-ai hover:underline"
          >
            ログイン
          </a>
          するとコメントできます。
        </p>
      )}

      {comments.length > 0 && (
        <ul className="mt-6 flex flex-col gap-4">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-xl border border-ai/10 bg-washi p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-sumi">
                {c.profile?.display_name || "ユーザー"}
                <RankBadge approvedCount={c.profile?.approved_submission_count ?? 0} />
                <span className="ml-auto text-xs font-normal text-sumi-soft/60">
                  {new Date(c.created_at).toLocaleString("ja-JP")}
                </span>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-sumi-soft">
                {c.body}
              </p>
              {(currentUserId === c.user_id || isAdmin) && (
                <form action={deleteComment} className="mt-1">
                  <input type="hidden" name="comment_id" value={c.id} />
                  <input type="hidden" name="software_id" value={softwareId} />
                  <button
                    type="submit"
                    className="text-xs text-shu hover:underline"
                  >
                    削除
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
