import Link from "next/link";
import { IconThumb } from "@/components/IconThumb";
import { TagBadge } from "@/components/TagBadge";
import { BookmarkButton } from "@/components/BookmarkButton";
import type { RatingSummary, Software } from "@/lib/types";

export function SoftwareCard({
  software,
  ratingSummary,
  bookmarked = false,
  canBookmark = false,
}: {
  software: Software;
  ratingSummary?: RatingSummary;
  bookmarked?: boolean;
  canBookmark?: boolean;
}) {
  return (
    <Link
      href={`/software/${software.id}`}
      className="card-ink stagger-item group relative flex flex-col gap-3 rounded-2xl border border-ai/10 bg-washi-deep p-5 hover:border-shu/40"
    >
      <BookmarkButton
        softwareId={software.id}
        bookmarked={bookmarked}
        canBookmark={canBookmark}
        className="absolute right-4 top-4"
      />
      <div className="flex items-start gap-3 pr-8">
        <IconThumb iconUrl={software.icon_url} name={software.name} />
        <div className="min-w-0">
          <h3 className="truncate font-bold text-sumi group-hover:text-ai">
            {software.name}
          </h3>
          {software.author && (
            <p className="truncate text-xs text-sumi-soft/70">{software.author}</p>
          )}
          {ratingSummary && ratingSummary.rating_count > 0 && (
            <p className="mt-0.5 text-xs text-kin">
              ★ {ratingSummary.avg_rating.toFixed(1)}
              <span className="text-sumi-soft/60"> ({ratingSummary.rating_count})</span>
            </p>
          )}
        </div>
      </div>
      <p className="line-clamp-3 text-sm text-sumi-soft">{software.description}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
        {software.os_tags.map((os) => (
          <TagBadge key={os} variant="os">
            {os}
          </TagBadge>
        ))}
        {software.category_tags.map((cat) => (
          <TagBadge key={cat}>{cat}</TagBadge>
        ))}
      </div>
    </Link>
  );
}
