"use client";

import { useState, useTransition } from "react";
import { toggleBookmark } from "@/app/(public)/software/[id]/social-actions";

export function BookmarkButton({
  softwareId,
  initialBookmarked,
  canBookmark,
}: {
  softwareId: string;
  initialBookmarked: boolean;
  canBookmark: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();

  if (!canBookmark) {
    return (
      <a
        href={`/login?next=/software/${softwareId}`}
        className="btn-hanko inline-flex items-center rounded-full border border-ai/25 px-4 py-2 text-sm text-sumi-soft hover:bg-ai-pale"
      >
        ログインしてブックマーク
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        setBookmarked((b) => !b);
        const formData = new FormData();
        formData.set("software_id", softwareId);
        startTransition(() => toggleBookmark(formData));
      }}
      className={`btn-hanko rounded-full border px-4 py-2 text-sm disabled:opacity-60 ${
        bookmarked
          ? "border-shu bg-shu-pale text-shu"
          : "border-ai/25 text-sumi-soft hover:bg-ai-pale"
      }`}
    >
      {bookmarked ? "★ ブックマーク済み" : "☆ ブックマークする"}
    </button>
  );
}
