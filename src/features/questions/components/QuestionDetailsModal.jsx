import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import StatusBadge from "@/components/StatusBadge";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function QuestionDetailsModal({ question, isLoading, onClose }) {
  if (!question) return null;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent dir="rtl">
        <DialogHeader className="border-b border-border p-5 text-right">
          <DialogTitle>{question.text?.ar}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="p-5">
            <TableSkeleton cols={1} rows={5} />
          </div>
        ) : (
          <div className="space-y-4 p-5">
            <p dir="ltr" className="text-sm text-muted-foreground">{question.text?.en}</p>
            {question.explanation?.ar && <p className="text-sm text-muted-foreground">{question.explanation.ar}</p>}

            <div className="grid gap-2 sm:grid-cols-2 text-sm">
              <p className="text-muted-foreground">الاختبار</p>
              <p>{question.quizTitle}</p>
              <p className="text-muted-foreground">الدرجة</p>
              <p>{question.marks}</p>
              <p className="text-muted-foreground">الترتيب</p>
              <p>{question.order}</p>
              <p className="text-muted-foreground">الحالة</p>
              <div className="flex gap-2">
                <StatusBadge status={question.isVisible ? "ظاهر" : "مخفي"} />
                <StatusBadge status={question.isActive ? "نشط" : "غير نشط"} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">الإجابات</p>
              {(question.answers || []).map((answer) => (
                <div key={answer._id} className="flex items-center justify-between gap-3 rounded-md border border-border p-2">
                  <div>
                    <p className="text-sm">{answer.text?.ar}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">{answer.text?.en}</p>
                  </div>
                  {answer.isCorrect && <Badge variant="success">الإجابة الصحيحة</Badge>}
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
