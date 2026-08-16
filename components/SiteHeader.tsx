import Link from "next/link";
import Image from "next/image";
import { SITE_NAME } from "@/lib/constants";
import { UserMenu } from "@/components/UserMenu";

export function SiteHeader() {
  return (
    <header className="relative border-b-4 border-shu bg-ai text-washi">
      <div className="pattern-seigaiha animate-wave-scroll absolute inset-x-0 bottom-0 h-2 opacity-80" />
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:py-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Image
            src="/logo.png"
            alt={SITE_NAME}
            width={36}
            height={36}
            className="animate-stamp-in shrink-0 rounded-full shadow-sm sm:h-10 sm:w-10"
          />
          <span className="font-serif-jp truncate text-base font-bold tracking-wide text-washi sm:text-lg md:text-xl">
            {SITE_NAME}
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium sm:gap-5">
          <Link
            href="/"
            className="link-brush hidden text-washi/90 hover:text-washi sm:inline-block"
          >
            ソフトを探す
          </Link>
          <Link
            href="/request"
            className="btn-hanko rounded-full bg-shu px-3 py-1.5 text-xs text-washi shadow-sm hover:bg-shu-light sm:px-4 sm:py-2 sm:text-sm"
          >
            掲載をリクエスト
          </Link>
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
