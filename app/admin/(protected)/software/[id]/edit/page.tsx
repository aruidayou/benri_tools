import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { getSoftwareById } from "@/lib/data";
import { SoftwareForm } from "@/components/SoftwareForm";
import { DeleteSoftwareButton } from "@/components/DeleteSoftwareButton";

export default async function EditSoftwarePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const software = await getSoftwareById(supabase, id);

  if (!software) {
    notFound();
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif-jp text-xl font-bold text-sumi">ソフトを編集</h1>
        <DeleteSoftwareButton id={software.id} name={software.name} />
      </div>
      <div className="rounded-2xl border border-ai/15 bg-washi-deep p-6 sm:p-8">
        <SoftwareForm software={software} />
      </div>
    </div>
  );
}
