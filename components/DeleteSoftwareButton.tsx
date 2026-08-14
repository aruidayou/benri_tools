"use client";

import { deleteSoftware } from "@/app/admin/(protected)/software/actions";

export function DeleteSoftwareButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <form
      action={deleteSoftware}
      onSubmit={(e) => {
        if (!confirm(`「${name}」を削除します。よろしいですか?`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-full border border-rose-300 px-4 py-1.5 text-sm text-rose-600 hover:bg-rose-50"
      >
        削除
      </button>
    </form>
  );
}
