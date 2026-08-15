import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { listSoftware, getTotalViews, getAccountCount } from "@/lib/data";
import { IconThumb } from "@/components/IconThumb";
import { TagBadge } from "@/components/TagBadge";
import { StatusToggleButton } from "@/components/StatusToggleButton";
import { SiteStatsPanel } from "@/components/SiteStatsPanel";

const TABS = [
  { key: "all", label: "すべて" },
  { key: "draft", label: "下書き(要確認)" },
  { key: "published", label: "公開中" },
] as const;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = TABS.some((t) => t.key === tab) ? tab! : "all";

  const { supabase } = await requireAdmin();
  const all = await listSoftware(supabase, {});
  const draftCount = all.filter((s) => s.status === "draft").length;
  const publishedCount = all.filter((s) => s.status === "published").length;

  const totalViews = await getTotalViews(supabase).catch(() => 0);
  const accountCount = await getAccountCount(supabase).catch(() => 0);

  const visible =
    activeTab === "all" ? all : all.filter((s) => s.status === activeTab);

  return (
    <div>
      <SiteStatsPanel totalViews={totalViews} accountCount={accountCount} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-jp text-xl font-bold text-sumi">ソフト一覧</h1>
          <p className="mt-1 text-sm text-sumi-soft">
            下書き {draftCount} 件 / 公開中 {publishedCount} 件 / 合計 {all.length} 件
          </p>
        </div>
        <Link
          href="/admin/software/new"
          className="btn-hanko rounded-full bg-shu px-5 py-2.5 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light"
        >
          + 新規登録
        </Link>
      </div>

      <div className="mb-4 flex gap-2 border-b border-ai/15">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/dashboard?tab=${t.key}`}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === t.key
                ? "border-ai text-ai"
                : "border-transparent text-sumi-soft hover:text-sumi"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ai/20 bg-washi-deep p-10 text-center text-sm text-sumi-soft">
          該当するソフトがありません。
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((s) => (
            <li
              key={s.id}
              className="card-ink flex flex-wrap items-center gap-4 rounded-2xl border border-ai/15 bg-washi-deep p-4"
            >
              <IconThumb iconUrl={s.icon_url} name={s.name} size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/software/${s.id}/edit`}
                    className="font-semibold text-sumi hover:text-ai"
                  >
                    {s.name}
                  </Link>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      s.status === "published"
                        ? "bg-take-pale text-take"
                        : "bg-[#f3e9d2] text-kin"
                    }`}
                  >
                    {s.status === "published" ? "公開中" : "下書き"}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-sumi-soft/70">
                  {s.download_url}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.os_tags.map((os) => (
                    <TagBadge key={os} variant="os">
                      {os}
                    </TagBadge>
                  ))}
                  {s.category_tags.map((cat) => (
                    <TagBadge key={cat}>{cat}</TagBadge>
                  ))}
                </div>
                {s.source_note && (
                  <p className="mt-2 text-xs text-sumi-soft/70">📝 {s.source_note}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusToggleButton id={s.id} status={s.status} />
                <Link
                  href={`/admin/software/${s.id}/edit`}
                  className="rounded-full border border-ai/25 px-3 py-1 text-xs font-medium text-sumi-soft hover:bg-ai-pale"
                >
                  編集
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
