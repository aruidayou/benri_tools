import Link from "next/link";
import { OS_TAGS, CATEGORY_TAG_SUGGESTIONS } from "@/lib/tags";

export function FilterBar({
  q,
  os,
  category,
  categoryOptions,
}: {
  q?: string;
  os?: string;
  category?: string;
  categoryOptions: string[];
}) {
  const categories = Array.from(
    new Set([...CATEGORY_TAG_SUGGESTIONS, ...categoryOptions])
  ).sort();

  return (
    <form
      method="get"
      className="animate-fade-slide-up flex flex-wrap items-center gap-3 rounded-2xl border border-ai/15 bg-washi-deep p-4 shadow-sm"
    >
      <input
        type="text"
        name="q"
        defaultValue={q}
        placeholder="ソフト名・説明で検索"
        className="min-w-[200px] flex-1 rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
      />
      <select
        name="os"
        defaultValue={os ?? ""}
        className="rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
      >
        <option value="">OS: すべて</option>
        {OS_TAGS.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>
      <select
        name="category"
        defaultValue={category ?? ""}
        className="rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
      >
        <option value="">カテゴリ: すべて</option>
        {categories.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="btn-hanko rounded-lg bg-ai px-4 py-2 text-sm font-medium text-washi hover:bg-ai-light"
      >
        絞り込む
      </button>
      {(q || os || category) && (
        <Link href="/" className="link-brush text-sm text-sumi-soft hover:text-shu">
          条件をクリア
        </Link>
      )}
    </form>
  );
}
