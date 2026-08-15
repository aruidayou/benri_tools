import type { Metadata } from "next";
import Link from "next/link";
import { RequestForm } from "@/components/RequestForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "掲載をリクエスト",
};

export default async function RequestPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="animate-fade-slide-up font-serif-jp text-xl font-bold text-sumi">
        掲載をリクエストする
      </h1>
      <p className="animate-fade-slide-up mt-2 mb-6 text-sm text-sumi-soft">
        「このソフトも便利だよ！」という情報をお待ちしています。内容を確認のうえ掲載を検討します。
      </p>
      {!user && (
        <p className="animate-fade-slide-up mb-6 rounded-lg bg-ai-pale px-3 py-2 text-sm text-ai">
          <Link href="/login" className="link-brush font-medium hover:text-ai-light">
            ログイン
          </Link>
          してからリクエストすると、掲載が決まったときにランクが上がります。
        </p>
      )}
      <RequestForm />
    </div>
  );
}
