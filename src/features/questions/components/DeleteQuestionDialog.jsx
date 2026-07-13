import ConfirmDialog from "@/components/ConfirmDialog";

export default function DeleteQuestionDialog({ question, isLoading, onConfirm, onCancel }) {
  return (
    <ConfirmDialog
      open={!!question}
      title="حذف السؤال"
      description={
        <>
          هل أنت متأكد من حذف السؤال <span className="font-semibold text-foreground">{question?.text?.ar}</span>؟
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
