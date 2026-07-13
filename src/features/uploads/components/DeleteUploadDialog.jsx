import ConfirmDialog from "@/components/ConfirmDialog";

export default function DeleteUploadDialog({ upload, isLoading, onConfirm, onCancel }) {
  return (
    <ConfirmDialog
      open={!!upload}
      title="تأكيد الحذف"
      description={
        <>
          هل أنت متأكد من حذف الملف <span className="font-semibold text-foreground">{upload?.originalName}</span>؟
          لا يمكن التراجع عن هذا الإجراء.
        </>
      }
      confirmLabel="حذف"
      variant="destructive"
      onConfirm={onConfirm}
      onCancel={onCancel}
      isLoading={isLoading}
    />
  );
}
