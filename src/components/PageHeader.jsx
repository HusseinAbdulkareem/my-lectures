import { Button } from "@/components/ui/button";

export default function PageHeader({
  title,
  count,
  actionLabel,
  onAction,
  actionIcon: ActionIcon,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {typeof count === "number" && (
          <p className="text-sm text-muted-foreground mt-1">
            إجمالي: {count}
          </p>
        )}
      </div>
      {actionLabel && (
        <Button onClick={onAction}>
          {ActionIcon && <ActionIcon className="h-4 w-4 ml-2" />}
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
