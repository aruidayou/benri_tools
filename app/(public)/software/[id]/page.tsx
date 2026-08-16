import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import {
  getSoftwareById,
  getRatingStats,
  getUserRating,
  isBookmarked,
  listComments,
} from "@/lib/data";
import { IconThumb } from "@/components/IconThumb";
import { TagBadge } from "@/components/TagBadge";
import { StarRating } from "@/components/StarRating";
import { BookmarkButton } from "@/components/BookmarkButton";
import { ShareButton } from "@/components/ShareButton";
import { CommentSection } from "@/components/CommentSection";
import { ADMIN_EMAIL } from "@/lib/constants";

export default async function SoftwareDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const [software, user] = await Promise.all([
    getSoftwareById(supabase, id),
    getCurrentUser(),
  ]);

  if (!software || software.status !== "published") {
    notFound();
  }

  const [ratingStats, userRating, bookmarked, comments] = await Promise.all([
    getRatingStats(supabase, id),
    user ? getUserRating(supabase, id, user.id) : Promise.resolve(null),
    user ? isBookmarked(supabase, id, user.id) : Promise.resolve(false),
    listComments(supabase, id),
  ]);

  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="link-brush text-sm text-sumi-soft hover:text-shu">
        ← 一覧に戻る
      </Link>

      <div className="animate-fade-slide-up relative mt-4 overflow-hidden rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm sm:p-8">
        <div className="pattern-seigaiha absolute inset-x-0 top-0 h-1.5" />

        <div className="flex items-start gap-4">
          <IconThumb iconUrl={software.icon_url} name={software.name} size={64} />
          <div>
            <h1 className="font-serif-jp text-xl font-bold text-sumi sm:text-2xl">
              {software.name}
            </h1>
            {software.author && (
              <p className="mt-1 text-sm text-sumi-soft/70">作者: {software.author}</p>
            )}
          </div>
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

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <StarRating
            softwareId={id}
            average={ratingStats.average}
            count={ratingStats.count}
            initialUserStars={userRating?.stars ?? null}
            canRate={!!user}
          />
          <BookmarkButton
            softwareId={id}
            initialBookmarked={bookmarked}
            canBookmark={!!user}
          />
          <ShareButton title={software.name} />
        </div>

        <a
          href={software.download_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="btn-hanko mt-8 inline-flex items-center justify-center rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light"
        >
          ダウンロードページへ ↗
        </a>
      </div>

      <CommentSection
        softwareId={id}
        comments={comments}
        currentUserId={user?.id ?? null}
        isAdmin={!!isAdmin}
      />
    </div>
  );
}
