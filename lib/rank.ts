// 掲載リクエストの承諾数に応じたランク定義。
// 和風の職人テーマに合わせて「見習い→弟子→職人→名工→匠」の5段階。
export type RankTier = {
  key: string;
  label: string;
  minApproved: number;
  badgeClass: string;
};

export const RANK_TIERS: RankTier[] = [
  { key: "minarai", label: "見習い", minApproved: 0, badgeClass: "bg-ai-pale text-ai" },
  { key: "deshi", label: "弟子", minApproved: 1, badgeClass: "bg-take-pale text-take" },
  { key: "shokunin", label: "職人", minApproved: 3, badgeClass: "bg-[#f3e9d2] text-kin" },
  { key: "meikou", label: "名工", minApproved: 6, badgeClass: "bg-shu-pale text-shu" },
  { key: "takumi", label: "匠", minApproved: 10, badgeClass: "bg-ai text-washi" },
];

export function getRank(approvedCount: number): RankTier {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (approvedCount >= tier.minApproved) current = tier;
  }
  return current;
}

export function getNextRank(approvedCount: number): RankTier | null {
  const currentIndex = RANK_TIERS.findIndex((tier) => tier.key === getRank(approvedCount).key);
  return RANK_TIERS[currentIndex + 1] ?? null;
}
