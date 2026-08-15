import { ElapsedTimer } from "@/components/ElapsedTimer";

export function SiteStatsPanel({
  totalViews,
  accountCount,
}: {
  totalViews: number;
  accountCount: number;
}) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="card-ink rounded-2xl border border-ai/15 bg-ai p-5 text-washi">
        <p className="text-xs text-washi/70">
          アクセス数(ログインユーザー・管理者除く)
        </p>
        <p className="font-serif-jp mt-1 text-3xl font-bold tabular-nums">
          {totalViews.toLocaleString("ja-JP")}
        </p>
      </div>
      <div className="card-ink rounded-2xl border border-ai/15 bg-shu p-5 text-washi">
        <p className="text-xs text-washi/70">登録アカウント数</p>
        <p className="font-serif-jp mt-1 text-3xl font-bold tabular-nums">
          {accountCount.toLocaleString("ja-JP")}
        </p>
      </div>
      <div className="card-ink rounded-2xl border border-ai/15 bg-ai p-5 text-washi">
        <p className="text-xs text-washi/70">
          運営継続時間 (2026/8/14 21:30〜)
        </p>
        <p className="font-serif-jp mt-1 text-2xl font-bold">
          <ElapsedTimer />
        </p>
      </div>
    </div>
  );
}
