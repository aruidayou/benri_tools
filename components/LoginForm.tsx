"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";

type Method = "email" | "phone";
type Stage = "input" | "sent";

export function LoginForm() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("email");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function switchMethod(next: Method) {
    setMethod(next);
    setStage("input");
    setCode("");
    setError(null);
  }

  async function sendCode() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error } =
      method === "email"
        ? await supabase.auth.signInWithOtp({ email: identifier.trim() })
        : await supabase.auth.signInWithOtp({ phone: identifier.trim() });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    setStage("sent");
  }

  async function verifyCode() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error } =
      method === "email"
        ? await supabase.auth.verifyOtp({
            email: identifier.trim(),
            token: code.trim(),
            type: "email",
          })
        : await supabase.auth.verifyOtp({
            phone: identifier.trim(),
            token: code.trim(),
            type: "sms",
          });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/mypage");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleLoginButton redirectTo="/auth/callback" />

      <div className="flex items-center gap-3 text-xs text-sumi-soft/60">
        <div className="h-px flex-1 bg-ai/15" />
        または
        <div className="h-px flex-1 bg-ai/15" />
      </div>

      <div className="flex rounded-full border border-ai/20 bg-washi p-1 text-sm">
        <button
          type="button"
          onClick={() => switchMethod("email")}
          className={`flex-1 rounded-full py-2 font-medium transition-colors ${
            method === "email" ? "bg-ai text-washi" : "text-sumi-soft"
          }`}
        >
          メールアドレス
        </button>
        <button
          type="button"
          onClick={() => switchMethod("phone")}
          className={`flex-1 rounded-full py-2 font-medium transition-colors ${
            method === "phone" ? "bg-ai text-washi" : "text-sumi-soft"
          }`}
        >
          電話番号
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-shu-pale px-3 py-2 text-sm text-shu">{error}</p>
      )}

      {stage === "input" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendCode();
          }}
          className="flex flex-col gap-3"
        >
          <input
            type={method === "email" ? "email" : "tel"}
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={method === "email" ? "you@example.com" : "+81 90-1234-5678"}
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
          />
          {method === "phone" && (
            <p className="text-xs text-sumi-soft/70">
              国番号付きの形式で入力してください(例: 日本の場合 +8190...)。
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="btn-hanko rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light disabled:opacity-60"
          >
            {pending ? "送信中..." : "確認コードを送る"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyCode();
          }}
          className="flex flex-col gap-3"
        >
          <p className="text-xs text-sumi-soft">
            {identifier} に届いたコードを入力してください。
          </p>
          <input
            type="text"
            inputMode="numeric"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm tracking-widest outline-none transition-colors focus:border-shu"
          />
          <button
            type="submit"
            disabled={pending}
            className="btn-hanko rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light disabled:opacity-60"
          >
            {pending ? "確認中..." : "ログイン"}
          </button>
          <button
            type="button"
            onClick={() => setStage("input")}
            className="link-brush self-start text-xs text-sumi-soft hover:text-shu"
          >
            戻る
          </button>
        </form>
      )}
    </div>
  );
}
