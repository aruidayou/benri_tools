"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleBookmark } from "@/app/(public)/software/[id]/actions";

export function BookmarkButton({
  softwareId,
  bookmarked,
  canBookmark,
  className,
}: {
  softwareId: string;
  bookmarked: boolean;
  canBookmark: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!canBookmark) {
      router.push("/login");
      return;
    }
    const formData = new FormData();
    formData.set("software_id", softwareId);
    startTransition(() => {
      toggleBookmark(formData);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? "ブックマークを外す" : "ブックマークする"}
      className={`btn-hanko flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
        bookmarked
          ? "border-shu bg-shu-pale text-shu"
          : "border-ai/20 bg-washi text-sumi-soft hover:border-shu/40"
      } ${className ?? ""}`}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill={bookmarked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M3 2h10v12l-5-3.5L3 14V2Z" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
