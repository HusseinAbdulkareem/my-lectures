import StatusBadge from "@/components/StatusBadge";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatDateTime,
  formatDuration,
  getQuizTitle,
} from "@/pages/AttemptsPage/schema";

function DetailItem({ label, value }) {
  if (value == null || value === "") return null;

  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

export default function StudentDetailsModal({
  student,
  attempts,
  attemptsTotalCount,
  isLoading,
  isLoadingAttempts,
  onClose,
}) {
  if (!student) return null;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        className="max-w-3xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden"
        dir="rtl"
      >
        <DialogHeader className="shrink-0 border-b border-border px-6 py-4 pe-14 text-start">
          <DialogTitle>تفاصيل الطالب</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 space-y-6 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <TableSkeleton cols={1} rows={4} />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="الاسم بالعربية" value={student.name?.ar} />
                <DetailItem label="الاسم بالإنجليزية" value={student.name?.en} />
                <DetailItem label="المرحلة" value={student.stage?.name?.ar} />
                <DetailItem
                  label="تاريخ الإنشاء"
                  value={student.createdAt ? formatDateTime(student.createdAt) : null}
                />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">حالة الحساب</p>
                  <StatusBadge status={student.isActive ? "نشط" : "غير نشط"} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">الظهور</p>
                  <StatusBadge status={student.isVisible ? "ظاهر" : "مخفي"} />
                </div>
              </div>

              {(student.description?.ar || student.description?.en) && (
                <div className="space-y-2">
                  <h3 className="font-semibold">الوصف</h3>
                  {student.description?.ar && <p className="text-sm">{student.description.ar}</p>}
                  {student.description?.en && (
                    <p className="text-sm text-muted-foreground" dir="ltr">
                      {student.description.en}
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">محاولات الاختبارات</h3>
              {!isLoadingAttempts && (
                <span className="text-xs text-muted-foreground">
                  إجمالي: {attemptsTotalCount}
                </span>
              )}
            </div>

            {isLoadingAttempts ? (
              <TableSkeleton cols={1} rows={3} />
            ) : attempts.length === 0 ? (
              <p className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
                لا توجد محاولات مسجلة لهذا الطالب.
              </p>
            ) : (
              attempts.map((attempt) => (
                <div
                  key={attempt._id}
                  className="flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{getQuizTitle(attempt.quiz)}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(attempt.startedAt)} · {formatDuration(attempt.duration)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        !attempt.finishedAt
                          ? "secondary"
                          : attempt.passed
                            ? "success"
                            : "destructive"
                      }
                    >
                      {attempt.finishedAt
                        ? attempt.passed
                          ? "ناجح"
                          : "راسب"
                        : "قيد التنفيذ"}
                    </Badge>
                    {attempt.finishedAt && (
                      <span className="text-sm font-medium">
                        {Number(attempt.percentage || 0).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
