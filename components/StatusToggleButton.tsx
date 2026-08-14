"use client";

import { useTransition } from "react";
import { toggleStatus } from "@/app/admin/(protected)/software/actions";
import type { SoftwareStatus } from "@/lib/types";

export function StatusToggleButton({
  id,
  status,
}: {
  id: string;
  status: SoftwareStatus;
}) {
  const [pending, startTransition] = useTransition();
  const nextStatus: SoftwareStatus = status === "published" ? "draft" : "published";

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const formData = new FormData();
        formData.set("id", id);
        formData.set("next_status", nextStatus);
        startTransition(() => toggleStatus(formData));
      }}
      className={
        status === "published"
          ? "btn-hanko rounded-full border border-ai/25 px-3 py-1 text-xs font-medium text-sumi-soft hover:bg-ai-pale"
          : "btn-hanko rounded-full bg-take px-3 py-1 text-xs font-medium text-washi hover:brightness-110"
      }
    >
      {pending ? "処理中..." : status === "published" ? "下書きに戻す" : "公開する"}
    </button>
  );
}
