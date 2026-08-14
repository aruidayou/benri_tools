import type { Metadata } from "next";
import { RequestForm } from "@/components/RequestForm";

export const metadata: Metadata = {
  title: "掲載をリクエスト",
};

export default function RequestPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="animate-fade-slide-up font-serif-jp text-xl font-bold text-sumi">
        掲載をリクエストする
      </h1>
      <p className="animate-fade-slide-up mt-2 mb-6 text-sm text-sumi-soft">
        「このソフトも便利だよ！」という情報をお待ちしています。内容を確認のうえ掲載を検討します。
      </p>
      <RequestForm />
    </div>
  );
}
