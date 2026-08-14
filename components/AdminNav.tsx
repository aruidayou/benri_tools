import Link from "next/link";
import { signOutAction } from "@/app/admin/actions";
import { SITE_NAME } from "@/lib/constants";

export function AdminNav() {
  return (
    <header className="border-b-4 border-shu bg-ai text-washi">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin/dashboard" className="font-serif-jp font-bold">
            {SITE_NAME} <span className="font-sans font-normal text-washi/60">/ 管理</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-washi/80">
            <Link href="/admin/dashboard" className="link-brush hover:text-washi">
              ソフト一覧
            </Link>
            <Link href="/admin/software/new" className="link-brush hover:text-washi">
              新規登録
            </Link>
            <Link href="/admin/submissions" className="link-brush hover:text-washi">
              掲載リクエスト
            </Link>
            <Link href="/" className="link-brush hover:text-washi">
              公開サイトを見る
            </Link>
          </nav>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="btn-hanko rounded-full border border-washi/30 px-4 py-1.5 text-sm text-washi/90 hover:bg-washi/10"
          >
            ログアウト
          </button>
        </form>
      </div>
    </header>
  );
}
