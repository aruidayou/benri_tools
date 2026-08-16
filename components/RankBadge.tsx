import { getRankLabel } from "@/lib/rank";

export function RankBadge({ approvedCount }: { approvedCount: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#f3e9d2] px-2 py-0.5 text-[10px] font-medium text-kin">
      {getRankLabel(approvedCount)}
    </span>
  );
}
