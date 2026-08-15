import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getSoftwareById,
  listRatingSummaries,
  getUserRating,
  listBookmarkedSoftwareIds,
  listComments,
} from "@/lib/data";
import { IconThumb } from "@/components/IconThumb";
import { TagBadge } from "@/components/TagBadge";
import { StarRating } from "@/components/StarRating";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CommentForm } from "@/components/CommentForm";
import { RankBadge } from "@/components/RankBadge";
import { getRank } from "@/lib/rank";
import { deleteComment } from "./actions";

export default async function SoftwareDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const software = await getSoftwareById(supabase, id);

  if (!software || software.status !== "published") {
    notFound();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [ratingSummaries, comments] = await Promise.all([
    listRatingSummaries(supabase, [id]),
    listComments(supabase, id),
  ]);
  const ratingSummary = ratingSummaries.get(id);
  const userRating = user ? await getUserRating(supabase, id, user.id) : null;
  const bookmarkedIds = user
    ? await listBookmarkedSoftwareIds(supabase, user.id)
    : new Set<string>();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="link-brush text-sm text-sumi-soft hover:text-shu">
        ← 一覧に戻る
      </Link>

      <div className="animate-fade-slide-up relative mt-4 overflow-hidden rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm sm:p-8">
        <div className="pattern-seigaiha absolute inset-x-0 top-0 h-1.5" />

        <div className="flex items-start gap-4">
          <IconThumb iconUrl={software.icon_url} name={software.name} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-serif-jp text-xl font-bold text-sumi sm:text-2xl">
                {software.name}
              </h1>
              <BookmarkButton
                softwareId={id}
                bookmarked={bookmarkedIds.has(id)}
                canBookmark={!!user}
              />
            </div>
            {software.author && (
              <p className="mt-1 text-sm text-sumi-soft/70">作者: {software.author}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <StarRating
            softwareId={id}
            average={ratingSummary?.avg_rating ?? 0}
            count={ratingSummary?.rating_count ?? 0}
            userRating={userRating}
            canRate={!!user}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {software.os_tags.map((os) => (
            <TagBadge key={os} variant="os">
              {os}
            </TagBadge>
          ))}
          {software.category_tags.map((cat) => (
            <TagBadge key={cat}>{cat}</TagBadge>
          ))}
        </div>

        <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-sumi">
          {software.description}
        </p>

        <a
          href={software.download_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="btn-hanko mt-8 inline-flex items-center justify-center rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light"
        >
          ダウンロードページへ ↗
        </a>
      </div>

      <div className="animate-fade-slide-up mt-10">
        <h2 className="font-serif-jp text-lg font-bold text-sumi">
          コメント ({comments.length})
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-xl border border-ai/10 bg-washi p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-sumi">
                    {c.profiles?.display_name ?? "ユーザー"}
                  </span>
                  <RankBadge
                    rank={getRank(c.profiles?.approved_submission_count ?? 0)}
                    size="sm"
                  />
                </div>
                <span className="text-xs text-sumi-soft/60">
                  {new Date(c.created_at).toLocaleDateString("ja-JP")}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-sumi-soft">{c.body}</p>
              {user?.id === c.user_id && (
                <form action={deleteComment} className="mt-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="software_id" value={id} />
                  <button type="submit" className="text-xs text-shu hover:underline">
                    削除
                  </button>
                </form>
              )}
            </div>
          ))}
          {comments.length === 0 && (
            <p className="rounded-xl border border-dashed border-ai/20 bg-washi p-6 text-center text-sm text-sumi-soft">
              まだコメントはありません。
            </p>
          )}
        </div>

        <div className="mt-6">
          {user ? (
            <CommentForm softwareId={id} />
          ) : (
            <p className="text-sm text-sumi-soft">
              <Link href="/login" className="link-brush text-shu">
                ログイン
              </Link>
              するとコメントできます。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
