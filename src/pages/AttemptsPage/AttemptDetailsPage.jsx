import { ArrowRight } from "lucide-react";
import Error from "@/components/ui-states/Error";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import StatusBadge from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatDuration, getQuizTitle, getStudentName } from "./schema";
import { useAttemptDetails } from "./useAttemptDetails";

function DetailItem({ label, children }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="font-medium">{children ?? "-"}</div>
    </div>
  );
}

export default function AttemptDetailsPage() {
  const page = useAttemptDetails();

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  if (page.isLoading || !page.attempt) {
    return <TableSkeleton cols={1} rows={6} />;
  }

  const { attempt } = page;
  const inProgress = !attempt.finishedAt;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>تفاصيل المحاولة</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {getStudentName(attempt.student)}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={page.goBack}>
          <ArrowRight className="h-4 w-4" />
          العودة إلى المحاولات
        </Button>
      </div>

      <div className="space-y-8 rounded-xl bg-card p-4 shadow-sm sm:p-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <DetailItem label="الطالب">{getStudentName(attempt.student)}</DetailItem>
          <DetailItem label="الاختبار">{getQuizTitle(attempt.quiz)}</DetailItem>
          <DetailItem label="رقم المحاولة">{attempt.attemptNumber}</DetailItem>
          <DetailItem label="وقت البدء">{formatDateTime(attempt.startedAt)}</DetailItem>
          {!inProgress && (
            <>
              <DetailItem label="وقت التسليم">{formatDateTime(attempt.finishedAt)}</DetailItem>
              <DetailItem label="المدة">{formatDuration(attempt.duration)}</DetailItem>
              <DetailItem label="الدرجة">{attempt.score}</DetailItem>
              <DetailItem label="النسبة">{Number(attempt.percentage || 0).toFixed(1)}%</DetailItem>
            </>
          )}
        </div>

        <div>
          <StatusBadge status={inProgress ? "قيد التنفيذ" : attempt.passed ? "ناجح" : "راسب"} />
        </div>

        {inProgress ? (
          <p className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
            لا تزال هذه المحاولة قيد التنفيذ ولم يتم تسليمها بعد.
          </p>
        ) : (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">الأسئلة والإجابات</h2>
            {(attempt.answers || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">لا توجد إجابات مسجلة.</p>
            ) : (
              attempt.answers.map((answer, index) => (
                <div key={answer.question?._id || index} className="space-y-2 rounded-lg border border-border p-4">
                  <p className="font-medium">
                    {answer.question?.text?.ar || `السؤال ${index + 1}`}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant={answer.isCorrect ? "success" : "destructive"}>
                      {answer.isCorrect ? "إجابة صحيحة" : "إجابة خاطئة"}
                    </Badge>
                    <span>الدرجة: {answer.marksAwarded ?? 0}</span>
                    {!answer.isCorrect && answer.correctAnswer?.text?.ar && (
                      <span>الإجابة الصحيحة: {answer.correctAnswer.text.ar}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
