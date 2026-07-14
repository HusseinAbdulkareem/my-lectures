import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function FormDialog({
  open,
  onOpenChange,
  title,
  onSubmit,
  submitLabel = "حفظ",
  cancelLabel = "إلغاء",
  isSubmitting = false,
  className,
  children,
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && isSubmitting) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        className={
          className ||
          "max-w-3xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden"
        }
        dir="rtl"
      >
        <DialogHeader className="shrink-0 border-b border-border px-6 py-4 pe-14 text-start">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={onSubmit}
          className="flex h-full min-h-0 flex-col overflow-hidden"
        >
          <div className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-6">{children}</div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-card p-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="sm:min-w-24"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {cancelLabel}
            </Button>
            <Button type="submit" className="sm:min-w-24" disabled={isSubmitting}>
              {isSubmitting ? "جاري الحفظ..." : submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
