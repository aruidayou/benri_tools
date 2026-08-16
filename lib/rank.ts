// 掲載リクエストの承認数に応じたランク表示。
// 閾値・名称はここだけ直せば全体に反映される。
export const RANK_TIERS = [
  { min: 0, label: "見習い" },
  { min: 1, label: "常連" },
  { min: 3, label: "エキスパート" },
  { min: 6, label: "レジェンド" },
] as const;

export function getRankLabel(approvedCount: number): string {
  let label: string = RANK_TIERS[0].label;
  for (const tier of RANK_TIERS) {
    if (approvedCount >= tier.min) label = tier.label;
  }
  return label;
}
