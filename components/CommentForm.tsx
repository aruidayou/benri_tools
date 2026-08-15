"use client";

import { useActionState, useEffect, useRef } from "react";
import { addComment, type CommentFormState } from "@/app/(public)/software/[id]/actions";

const initialState: CommentFormState = { success: false };

export function CommentForm({ softwareId }: { softwareId: string }) {
  const [state, formAction, pending] = useActionState(addComment, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="software_id" value={softwareId} />
      {state.message && (
        <p className={`text-sm ${state.success ? "text-take" : "text-shu"}`}>
          {state.message}
        </p>
      )}
      <textarea
        name="body"
        required
        rows={3}
        maxLength={1000}
        placeholder="使ってみた感想を教えてください"
        className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
      />
      <button
        type="submit"
        disabled={pending}
        className="btn-hanko self-start rounded-full bg-shu px-5 py-2 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light disabled:opacity-60"
      >
        {pending ? "送信中..." : "コメントする"}
      </button>
    </form>
  );
}
