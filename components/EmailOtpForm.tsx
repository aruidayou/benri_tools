"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function EmailOtpForm({ next = "/" }: { next?: string }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: sendError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });

    setPending(false);
    if (sendError) {
      setError("コードの送信に失敗しました。メールアドレスを確認してください。");
      return;
    }
    setStep("code");
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });

    if (verifyError) {
      setPending(false);
      setError("コードが正しくないか、有効期限が切れています。");
      return;
    }

    window.location.assign(next);
  }

  if (step === "code") {
    return (
      <form onSubmit={handleVerifyCode} className="flex flex-col gap-3">
        <p className="text-xs text-sumi-soft">
          {email} 宛に6桁のコードを送信しました。
        </p>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="123456"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-lg border border-ai/20 px-3 py-2 text-center text-lg tracking-widest outline-none focus:border-shu"
        />
        {error && <p className="text-xs text-shu">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="btn-hanko rounded-full bg-ai px-6 py-2.5 text-sm font-semibold text-washi hover:bg-ai-light disabled:opacity-60"
        >
          {pending ? "確認中..." : "ログイン"}
        </button>
        <button
          type="button"
          onClick={() => {
            setStep("email");
            setCode("");
            setError(null);
          }}
          className="text-xs text-sumi-soft hover:text-sumi"
        >
          メールアドレスを変更する
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSendCode} className="flex flex-col gap-3">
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
        {pending ? "送信中..." : "メールでコードを受け取る"}
      </button>
    </form>
  );
}
