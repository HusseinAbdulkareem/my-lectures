import { cn } from "@/lib/utils";

const variants = {
  default: "bg-primary-light text-primary",
  secondary: "bg-secondary text-muted-foreground",
  destructive: "bg-destructive-light text-destructive",
  success: "bg-success-light text-success",
  warning: "bg-warning-light text-warning",
  info: "bg-info-light text-info",
  outline: "border border-border bg-card text-muted-foreground",
};

export function Badge({ className, variant = "default", children }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
