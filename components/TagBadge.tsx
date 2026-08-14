export function TagBadge({
  children,
  variant = "category",
}: {
  children: React.ReactNode;
  variant?: "os" | "category";
}) {
  const styles =
    variant === "os"
      ? "bg-ai text-washi"
      : "bg-take-pale text-take border border-take/30";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium transition-transform duration-200 hover:-translate-y-0.5 ${styles}`}
    >
      {children}
    </span>
  );
}
