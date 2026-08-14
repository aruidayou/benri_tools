import { SoftwareForm } from "@/components/SoftwareForm";

export default function NewSoftwarePage() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif-jp mb-6 text-xl font-bold text-sumi">ソフトを新規登録</h1>
      <div className="rounded-2xl border border-ai/15 bg-washi-deep p-6 sm:p-8">
        <SoftwareForm />
      </div>
    </div>
  );
}
