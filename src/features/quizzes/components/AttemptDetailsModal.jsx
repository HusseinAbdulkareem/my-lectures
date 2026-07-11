import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import StatusBadge from "@/components/StatusBadge";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function AttemptDetailsModal({ attempt, isLoading, onClose }) {
  if (!attempt) return null;
  return <Dialog open onOpenChange={onClose}><DialogContent dir="rtl"><DialogHeader className="border-b border-border p-5 text-right"><DialogTitle>تفاصيل المحاولة</DialogTitle></DialogHeader>{isLoading ? <div className="p-5"><TableSkeleton cols={1} rows={5} /></div> : <div className="space-y-4 p-5">
    <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">الطالب</p><p className="font-medium">{attempt.student?.name?.ar || attempt.student?.user?.name || "-"}</p></div><div><p className="text-xs text-muted-foreground">رقم المحاولة</p><p className="font-medium">{attempt.attemptNumber}</p></div><div><p className="text-xs text-muted-foreground">الدرجة</p><p className="font-medium">{attempt.score ?? "-"}</p></div><div><p className="text-xs text-muted-foreground">النسبة</p><p className="font-medium">{attempt.percentage != null ? `${Number(attempt.percentage).toFixed(1)}%` : "-"}</p></div><div><p className="text-xs text-muted-foreground">المدة</p><p className="font-medium">{attempt.duration != null ? `${attempt.duration} ثانية` : "-"}</p></div><div><p className="text-xs text-muted-foreground">النتيجة</p><StatusBadge status={attempt.passed ? "ناجح" : "راسب"} /></div></div>
    <div className="space-y-2">{(attempt.answers || []).map((answer, index) => <div key={answer.question?._id || index} className="rounded-lg border border-border p-3"><div className="flex items-start justify-between gap-3"><p className="font-medium">{answer.question?.text?.ar || `السؤال ${index + 1}`}</p><Badge variant={answer.isCorrect ? "success" : "destructive"}>{answer.marksAwarded} درجة</Badge></div>{answer.correctAnswer?.text?.ar && <p className="mt-2 text-xs text-muted-foreground">الإجابة الصحيحة: {answer.correctAnswer.text.ar}</p>}</div>)}</div>
  </div>}</DialogContent></Dialog>;
}
