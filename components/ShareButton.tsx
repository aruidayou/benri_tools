"use client";

import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // ユーザーがシェアをキャンセルした場合などは何もしない
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボードAPIが使えない場合は何もしない
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="btn-hanko rounded-full border border-ai/25 px-4 py-2 text-sm text-sumi-soft hover:bg-ai-pale"
    >
      {copied ? "リンクをコピーしました" : "🔗 共有する"}
    </button>
  );
}
