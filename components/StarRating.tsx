"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { rateSoftware } from "@/app/(public)/software/[id]/actions";

export function StarRating({
  softwareId,
  average,
  count,
  userRating,
  canRate,
}: {
  softwareId: string;
  average: number;
  count: number;
  userRating: number | null;
  canRate: boolean;
}) {
  const router = useRouter();
  const [hover, setHover] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  const displayValue = hover ?? userRating ?? Math.round(average);

  function handleClick(value: number) {
    if (!canRate) {
      router.push("/login");
      return;
    }
    const formData = new FormData();
    formData.set("software_id", softwareId);
    formData.set("rating", String(value));
    startTransition(() => {
      rateSoftware(formData);
    });
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex"
        onMouseLeave={() => setHover(null)}
        role={canRate ? "radiogroup" : undefined}
        aria-label="評価"
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            disabled={pending}
            onMouseEnter={() => canRate && setHover(value)}
            onClick={() => handleClick(value)}
            aria-label={`${value}`}
            className={`text-2xl leading-none transition-transform ${
              canRate ? "cursor-pointer hover:scale-110" : "cursor-default"
            } ${value <= displayValue ? "text-kin" : "text-ai/15"}`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="text-xs text-sumi-soft">
        {count > 0 ? `${average.toFixed(1)} (${count}件)` : "評価なし"}
      </span>
    </div>
  );
}
