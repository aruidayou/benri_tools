"use client";

import { useActionState } from "react";
import { submitRequest, type RequestFormState } from "@/app/(public)/request/actions";

const initialState: RequestFormState = { success: false };

export function RequestForm() {
  const [state, formAction, pending] = useActionState(
    submitRequest,
    initialState
  );

  if (state.success) {
    return (
      <div className="animate-stamp-in rounded-2xl border-2 border-take bg-take-pale p-6 text-center text-take">
        {state.message}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="animate-fade-slide-up flex flex-col gap-5 rounded-2xl border border-ai/15 bg-washi-deep p-6 shadow-sm sm:p-8"
    >
      {state.message && (
        <p className="rounded-lg bg-shu-pale px-3 py-2 text-sm text-shu">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="app_name" className="mb-1 block text-sm font-medium text-sumi">
          アプリ名 <span className="text-shu">必須</span>
        </label>
        <input
          id="app_name"
          name="app_name"
          type="text"
          required
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
        {state.errors?.app_name && (
          <p className="mt-1 text-xs text-shu">{state.errors.app_name}</p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="mb-1 block text-sm font-medium text-sumi">
          URL <span className="text-sumi-soft/70">任意</span>
        </label>
        <input
          id="url"
          name="url"
          type="url"
          placeholder="https://"
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
        {state.errors?.url && (
          <p className="mt-1 text-xs text-shu">{state.errors.url}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-sumi">
          概要 <span className="text-shu">必須</span>
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          placeholder="どんなソフトか、何が便利かを教えてください"
          className="w-full rounded-lg border border-ai/20 bg-washi px-3 py-2 text-sm outline-none transition-colors focus:border-shu"
        />
        {state.errors?.description && (
          <p className="mt-1 text-xs text-shu">{state.errors.description}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-hanko rounded-full bg-shu px-6 py-3 text-sm font-semibold text-washi shadow-sm hover:bg-shu-light disabled:opacity-60"
      >
        {pending ? "送信中..." : "リクエストを送信"}
      </button>
    </form>
  );
}
