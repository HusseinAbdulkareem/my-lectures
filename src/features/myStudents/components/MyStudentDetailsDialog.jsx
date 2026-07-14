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
  formatDate,
  formatDateTime,
  getQuizTitle,
  getStudentName,
} from "@/pages/MyStudentsPage/schema";

function DetailItem({ label, value, dir }) {
  if (value == null || value === "") return null;

  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium" dir={dir}>
        {value}
      </p>
    </div>
  );
}

export default function MyStudentDetailsDialog({
  student,
  isLoading,
  isError,
  error,
  onClose,
}) {
  if (!student) return null;

  const attempts = student.attempts || [];
  const subscription = student.subscription;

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
            <TableSkeleton cols={1} rows={5} />
          ) : isError ? (
            <p className="rounded-md bg-destructive-light p-4 text-sm text-destructive">
              {error?.message || "تعذر تحميل تفاصيل الطالب"}
            </p>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <DetailItem label="الاسم" value={getStudentName(student)} />
                <DetailItem
                  label="الاسم بالإنجليزية"
                  value={student.name?.en}
                  dir="ltr"
                />
                <DetailItem
                  label="البريد الإلكتروني"
                  value={student.user?.email}
                  dir="ltr"
                />
                <DetailItem
                  label="المرحلة"
                  value={student.stage?.name?.ar || student.stage?.name?.en}
                />
                <DetailItem
                  label="تاريخ التسجيل"
                  value={formatDate(student.createdAt)}
                />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">الحالة</p>
                  <StatusBadge status={student.isActive ? "نشط" : "غير نشط"} />
                </div>
              </div>

              {(student.description?.ar || student.description?.en) && (
                <div className="space-y-2">
                  <h3 className="font-semibold">الملف الشخصي</h3>
                  {student.description?.ar && (
                    <p className="text-sm">{student.description.ar}</p>
                  )}
                  {student.description?.en && (
                    <p className="text-sm text-muted-foreground" dir="ltr">
                      {student.description.en}
                    </p>
                  )}
                </div>
              )}

              {subscription && (
                <div className="space-y-2">
                  <h3 className="font-semibold">الاشتراك</h3>
                  <DetailItem
                    label="الخطة"
                    value={subscription.name?.ar || subscription.name?.en}
                  />
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">محاولات الاختبارات</h3>
                  <span className="text-xs text-muted-foreground">
                    إجمالي: {attempts.length}
                  </span>
                </div>

                {attempts.length === 0 ? (
                  <p className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
                    لا توجد محاولات مرتبطة باختباراتك لهذا الطالب.
                  </p>
                ) : (
                  attempts.map((attempt) => (
                    <div
                      key={attempt._id}
                      className="flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium">{getQuizTitle(attempt)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(attempt.startedAt)}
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
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
