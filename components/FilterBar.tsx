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
      className="animate-fade-slide-up flex flex-col gap-3 rounded-2xl border border-ai/15 bg-washi-deep p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center"
    >
      <input
        type="text"
        name="q"
        defaultValue={q}
        placeholder="ソフト名・説明で検索"
        className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu sm:min-w-[200px] sm:flex-1"
      />
      <div className="grid grid-cols-2 gap-3 sm:contents">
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
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="btn-hanko flex-1 rounded-lg bg-ai px-4 py-2 text-sm font-medium text-washi hover:bg-ai-light sm:flex-none"
        >
          絞り込む
        </button>
        {(q || os || category) && (
          <Link href="/" className="link-brush text-sm text-sumi-soft hover:text-shu">
            条件をクリア
          </Link>
        )}
      </div>
    </form>
  );
}
