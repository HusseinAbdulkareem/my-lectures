import { Button } from "@/components/ui/button";

export default function PageHeader({
  title,
  count,
  actionLabel,
  onAction,
  actionIcon: ActionIcon,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1>{title}</h1>
        {typeof count === "number" && (
          <p className="mt-2 text-sm text-muted-foreground">
            إجمالي: {count}
          </p>
        )}
      </div>
      {actionLabel && (
        <Button onClick={onAction}>
          {ActionIcon && <ActionIcon className="ml-2 h-4 w-4" />}
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
