"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Supabase無料プランの新規プロジェクトはメールテンプレートを編集できないため
// (デフォルトのMagic Linkメールにはリンクのみ・コードは含まれない)、
// 6桁コード入力方式ではなく、メール内のリンクをクリックする方式にしている。
export function EmailOtpForm({ next = "/" }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendLink(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", next);

    const { error: sendError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: callbackUrl.toString(),
      },
    });

    setPending(false);
    if (sendError) {
      setError("送信に失敗しました。メールアドレスを確認してください。");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <p className="rounded-lg bg-take-pale px-3 py-3 text-center text-sm text-take">
        {email} 宛にログイン用リンクを送信しました。メール内のリンクをクリックしてください。
      </p>
    );
  }

  return (
    <form onSubmit={handleSendLink} className="flex flex-col gap-3">
      <input
        type="email"
        placeholder="you@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-lg border border-ai/20 px-3 py-2 text-sm outline-none focus:border-shu"
      />
      {error && <p className="text-xs text-shu">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="btn-hanko rounded-full bg-ai px-6 py-2.5 text-sm font-semibold text-washi hover:bg-ai-light disabled:opacity-60"
      >
        {pending ? "送信中..." : "メールでログインリンクを受け取る"}
      </button>
    </form>
  );
}
