import type { RankTier } from "@/lib/rank";

export function RankBadge({
  rank,
  size = "md",
}: {
  rank: RankTier;
  size?: "sm" | "md";
}) {
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full font-medium ${sizeClasses} ${rank.badgeClass}`}
    >
      {rank.label}
    </span>
  );
}
