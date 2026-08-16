"use client";

import { useRouter } from "next/navigation";

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-sumi/50 px-4 py-10 backdrop-blur-sm"
      onClick={() => router.back()}
    >
      <div
        className="animate-fade-slide-up relative w-full max-w-3xl rounded-2xl border border-ai/15 bg-washi shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="閉じる"
          className="btn-hanko absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-washi-deep text-sumi-soft hover:bg-ai-pale"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}
