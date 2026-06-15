import { cn } from "@/lib/utils";

type StatusType =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "running"
  | "idle";

interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
  dot?: boolean;
}

export function StatusBadge({ status, className, dot = true }: StatusBadgeProps) {
  const s = status.toLowerCase();

  const variants: Record<string, string> = {
    critical: "bg-red-500/10 text-red-500 border-red-500/20",
    high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    info: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    success: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    error: "bg-red-600/10 text-red-600 border-red-600/20",
    running: "bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse",
    idle: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  };

  const dotVariants: Record<string, string> = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
    info: "bg-slate-500",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    error: "bg-red-600",
    running: "bg-blue-500",
    idle: "bg-slate-500",
  };

  const style = variants[s] || variants.info;
  const dotStyle = dotVariants[s] || dotVariants.info;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border",
        style,
        className,
      )}
    >
      {dot && <span className={cn("h-1 w-1 rounded-full", dotStyle)} />}
      {status}
    </span>
  );
}
