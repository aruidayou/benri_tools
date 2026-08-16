"use client";

import { useActionState } from "react";
import { postComment, type CommentFormState } from "@/app/(public)/software/[id]/social-actions";

const initialState: CommentFormState = { success: false };

export function CommentForm({ softwareId }: { softwareId: string }) {
  const postCommentWithId = postComment.bind(null, softwareId);
  const [state, formAction, pending] = useActionState(
    postCommentWithId,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <textarea
        name="body"
        rows={3}
        required
        placeholder="コメントを入力"
        className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none focus:border-shu"
      />
      {state.message && <p className="text-xs text-shu">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="btn-hanko self-start rounded-full bg-ai px-5 py-2 text-sm font-semibold text-washi hover:bg-ai-light disabled:opacity-60"
      >
        {pending ? "投稿中..." : "コメントする"}
      </button>
    </form>
  );
}
