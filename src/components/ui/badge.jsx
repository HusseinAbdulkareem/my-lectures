import { cn } from "@/lib/utils";

const variants = {
  default:     "bg-primary text-primary-foreground",
  secondary:   "bg-secondary text-secondary-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  success:     "bg-success text-success-foreground",
  outline:     "border border-border text-foreground",
};

export function Badge({ className, variant = "default", children }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
