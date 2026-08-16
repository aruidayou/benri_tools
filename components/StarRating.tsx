"use client";

import { useState, useTransition } from "react";
import { rateSoftware } from "@/app/(public)/software/[id]/social-actions";

export function StarRating({
  softwareId,
  average,
  count,
  initialUserStars,
  canRate,
}: {
  softwareId: string;
  average: number;
  count: number;
  initialUserStars: number | null;
  canRate: boolean;
}) {
  const [userStars, setUserStars] = useState(initialUserStars ?? 0);
  const [hover, setHover] = useState(0);
  const [pending, startTransition] = useTransition();

  function handleRate(stars: number) {
    if (!canRate || pending) return;
    setUserStars(stars);
    const formData = new FormData();
    formData.set("software_id", softwareId);
    formData.set("stars", String(stars));
    startTransition(() => rateSoftware(formData));
  }

  const displayValue = hover || userStars || Math.round(average);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="flex text-xl leading-none"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            disabled={!canRate || pending}
            onMouseEnter={() => canRate && setHover(n)}
            onClick={() => handleRate(n)}
            aria-label={`${n}つ星`}
            className={`flex h-9 w-9 items-center justify-center sm:h-auto sm:w-auto ${
              canRate ? "cursor-pointer" : "cursor-default opacity-80"
            }`}
          >
            <span className={n <= displayValue ? "text-kin" : "text-ai/20"}>
              ★
            </span>
          </button>
        ))}
      </div>
      <span className="text-xs text-sumi-soft">
        {average > 0 ? average.toFixed(1) : "-"}({count}件)
      </span>
      {!canRate && (
        <a
          href={`/login?next=/software/${softwareId}`}
          className="text-xs text-ai hover:underline"
        >
          ログインして評価する
        </a>
      )}
    </div>
  );
}
