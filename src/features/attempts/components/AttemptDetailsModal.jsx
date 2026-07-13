import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import StatusBadge from "@/components/StatusBadge";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { formatDateTime, formatDuration, getQuizTitle, getStudentName } from "@/pages/AttemptsPage/schema";

export default function AttemptDetailsModal({ attempt, isLoading, onClose }) {
  if (!attempt) return null;

  const inProgress = !attempt.finishedAt;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent dir="rtl">
        <DialogHeader className="border-b border-border p-5 text-right">
          <DialogTitle>{getStudentName(attempt.student)}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="p-5">
            <TableSkeleton cols={1} rows={5} />
          </div>
        ) : (
          <div className="space-y-4 p-5">
            <div className="grid gap-2 sm:grid-cols-2 text-sm">
              <p className="text-muted-foreground">الاختبار</p>
              <p>{getQuizTitle(attempt.quiz)}</p>
              <p className="text-muted-foreground">المحاولة رقم</p>
              <p>{attempt.attemptNumber}</p>
              <p className="text-muted-foreground">وقت البدء</p>
              <p>{formatDateTime(attempt.startedAt)}</p>
              {!inProgress && (
                <>
                  <p className="text-muted-foreground">وقت التسليم</p>
                  <p>{formatDateTime(attempt.finishedAt)}</p>
                  <p className="text-muted-foreground">المدة</p>
                  <p>{formatDuration(attempt.duration)}</p>
                  <p className="text-muted-foreground">الدرجة</p>
                  <p>{attempt.score}</p>
                  <p className="text-muted-foreground">النسبة</p>
                  <p>{Number(attempt.percentage || 0).toFixed(1)}%</p>
                  <p className="text-muted-foreground">النتيجة</p>
                  <StatusBadge status={attempt.passed ? "ناجح" : "راسب"} />
                </>
              )}
            </div>

            {inProgress && (
              <p className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground">
                لا تزال هذه المحاولة قيد التنفيذ ولم يتم تسليمها بعد.
              </p>
            )}

            {!inProgress && (
              <div className="space-y-2">
                <p className="text-sm font-medium">الأسئلة والإجابات</p>
                {(attempt.answers || []).map((answer, index) => (
                  <div key={answer.question?._id || index} className="space-y-1 rounded-md border border-border p-3">
                    <p className="text-sm">{answer.question?.text?.ar}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant={answer.isCorrect ? "success" : "destructive"}>
                        {answer.isCorrect ? "إجابة صحيحة" : "إجابة خاطئة"}
                      </Badge>
                      <span>الدرجة: {answer.marksAwarded}</span>
                      {!answer.isCorrect && answer.correctAnswer?.text?.ar && (
                        <span>الإجابة الصحيحة: {answer.correctAnswer.text.ar}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
