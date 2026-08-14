"use client";

import { useEffect, useState } from "react";
import { LAUNCH_DATE } from "@/lib/constants";

function diffParts(from: Date, to: Date) {
  let totalSeconds = Math.max(0, Math.floor((to.getTime() - from.getTime()) / 1000));

  const days = Math.floor(totalSeconds / 86400);
  totalSeconds -= days * 86400;
  const hours = Math.floor(totalSeconds / 3600);
  totalSeconds -= hours * 3600;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;

  return { days, hours, minutes, seconds };
}

export function ElapsedTimer() {
  const launch = new Date(LAUNCH_DATE);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // サーバー描画とクライアントの初回描画を一致させるため、時計が動く前は非表示
    return <span className="tabular-nums">--日 --時間 --分 --秒</span>;
  }

  const { days, hours, minutes, seconds } = diffParts(launch, now);

  return (
    <span className="tabular-nums">
      {days}日 {String(hours).padStart(2, "0")}時間{" "}
      {String(minutes).padStart(2, "0")}分 {String(seconds).padStart(2, "0")}秒
    </span>
  );
}
