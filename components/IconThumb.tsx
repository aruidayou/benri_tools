const PLACEHOLDER_COLORS = [
  "bg-ai-pale text-ai",
  "bg-shu-pale text-shu",
  "bg-take-pale text-take",
  "bg-[#f3e9d2] text-kin",
];

function colorFor(name: string) {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return PLACEHOLDER_COLORS[sum % PLACEHOLDER_COLORS.length];
}

export function IconThumb({
  iconUrl,
  name,
  size = 48,
}: {
  iconUrl: string | null;
  name: string;
  size?: number;
}) {
  if (iconUrl) {
    return (
      // アイコンは外部URL、または base64 (data URL) として来るため
      // next/image の remotePatterns では対応しきれず、意図的に <img> を使用している
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={iconUrl}
        alt=""
        width={size}
        height={size}
        className="rounded-xl object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      className={`font-serif-jp flex shrink-0 items-center justify-center rounded-xl font-bold ${colorFor(name)}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {initial}
    </div>
  );
}
