import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function ConfirmDialog({
  open,
  title = "تأكيد العملية",
  description,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  variant = "default",
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-sm" dir="rtl">
        <DialogHeader className="border-b border-border px-6 py-4 pe-14 text-start">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {description && (
          <div className="px-6 py-4 text-sm leading-6 text-muted-foreground">
            {description}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-border p-4 sm:flex-row sm:justify-end">
          <Button variant="outline" className="sm:min-w-24" onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "destructive" ? "destructive" : "default"}
            className="sm:min-w-24"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "جاري الحذف..." : confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
