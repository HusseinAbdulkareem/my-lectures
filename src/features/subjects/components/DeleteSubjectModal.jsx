import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function DeleteSubjectModal({ subject, onConfirm, onCancel }) {
  return (
    <Dialog open={!!subject} onOpenChange={onCancel}>
      <DialogContent className="max-w-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle>تأكيد الحذف</DialogTitle>
        </DialogHeader>

        <p className="text-muted-foreground text-sm">
          هل أنت متأكد من حذف المادة <span className="font-semibold text-foreground">{subject?.name}</span>؟
          لا يمكن التراجع عن هذا الإجراء.
        </p>

        <div className="flex gap-2 pt-2">
          <Button variant="destructive" className="flex-1" onClick={onConfirm}>نعم، احذف</Button>
          <Button variant="outline" className="flex-1" onClick={onCancel}>إلغاء</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
