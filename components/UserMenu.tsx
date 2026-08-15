"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOutAction } from "@/app/(public)/login/actions";
import { RankBadge } from "@/components/RankBadge";
import type { RankTier } from "@/lib/rank";

export function UserMenu({
  displayName,
  rank,
}: {
  displayName: string;
  rank: RankTier;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-hanko flex items-center gap-2 rounded-full border border-washi/30 px-3 py-1.5 text-sm text-washi hover:bg-washi/10"
      >
        <span className="max-w-[8rem] truncate">{displayName}</span>
        <RankBadge rank={rank} size="sm" />
      </button>
      {open && (
        <div className="animate-fade-slide-up absolute right-0 z-10 mt-2 w-44 overflow-hidden rounded-xl border border-ai/15 bg-washi-deep text-sumi shadow-lg">
          <Link
            href="/mypage"
            className="block px-4 py-2.5 text-sm hover:bg-ai-pale"
            onClick={() => setOpen(false)}
          >
            マイページ
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="block w-full px-4 py-2.5 text-left text-sm text-sumi-soft hover:bg-ai-pale"
            >
              ログアウト
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
