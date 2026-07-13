import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/StatusBadge";
import DoctorAssignmentsPreview from "./DoctorAssignmentsPreview";
import { getDoctorDisplayName, getDoctorEmail } from "@/pages/DoctorsPage/schema";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

export default function DoctorDetailsDialog({ open, doctor, isLoading, onClose }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl overflow-hidden" dir="rtl">
        <DialogHeader className="border-b border-border px-6 py-4 pe-14 text-start">
          <DialogTitle>تفاصيل المدرس</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 p-6">
          {isLoading && !doctor ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-28 w-full" />
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">الاسم</p>
                  <p className="mt-1 font-medium">{getDoctorDisplayName(doctor)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">البريد الإلكتروني</p>
                  <p className="mt-1 font-medium" dir="ltr">
                    {getDoctorEmail(doctor) || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الحالة</p>
                  <div className="mt-1">
                    <StatusBadge status={doctor?.isActive ? "نشط" : "غير نشط"} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاريخ الإنشاء</p>
                  <p className="mt-1 font-medium">{formatDate(doctor?.createdAt)}</p>
                </div>
              </div>

              <Card>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">التكليفات الدراسية</p>
                    <span className="text-sm text-muted-foreground">
                      {doctor?.assignments?.length || 0}
                    </span>
                  </div>
                  <DoctorAssignmentsPreview assignments={doctor?.assignments} />
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
