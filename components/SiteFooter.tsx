import { SITE_NAME, CREATOR_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="relative mt-auto border-t-4 border-shu bg-ai text-washi">
      <div className="pattern-seigaiha animate-wave-scroll absolute inset-x-0 top-0 h-2 -translate-y-full opacity-80" />
      <div className="mx-auto flex max-w-5xl items-center px-4 py-6 text-xs text-washi/70">
        <span>
          &copy; {new Date().getFullYear()} {SITE_NAME} / 制作: {CREATOR_NAME}
        </span>
      </div>
    </footer>
  );
}
