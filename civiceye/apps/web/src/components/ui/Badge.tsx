import { cn } from "../../lib/cn";

export function Badge({
  children,
  tone = "slate",
  className,
}: {
  children: React.ReactNode;
  tone?: "slate" | "brand" | "mint" | "amber" | "red";
  className?: string;
}) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    brand: "bg-brand-50 text-brand-700 border border-brand-100",
    mint: "bg-mint-50 text-mint-800 border border-mint-100",
    amber: "bg-amber-50 text-amber-800 border border-amber-100",
    red: "bg-red-50 text-red-700 border border-red-100",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

