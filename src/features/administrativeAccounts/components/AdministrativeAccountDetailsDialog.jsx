import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/StatusBadge";
import {
  ACCOUNT_ROLES,
  getAdministrativeAccountName,
  getAdministrativeAccountRoleLabel,
} from "@/pages/AdministrativeAccountsPage/schema";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

const getName = (value) => {
  if (typeof value?.name === "string") return value.name;
  return value?.name?.ar || value?.name?.en || "-";
};

export default function AdministrativeAccountDetailsDialog({
  open,
  account,
  isLoading,
  onClose,
}) {
  const isDoctor = account?.role === ACCOUNT_ROLES.DOCTOR;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl overflow-hidden" dir="rtl">
        <DialogHeader className="border-b border-border px-6 py-4 pe-14 text-start">
          <DialogTitle>تفاصيل الحساب الإداري</DialogTitle>
        </DialogHeader>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
          {isLoading && !account ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-28 w-full" />
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">الاسم</p>
                  <p className="mt-1 font-medium">{getAdministrativeAccountName(account)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">البريد الإلكتروني</p>
                  <p className="mt-1 font-medium" dir="ltr">
                    {account?.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">نوع الحساب</p>
                  <div className="mt-1">
                    <Badge variant={isDoctor ? "outline" : "info"}>
                      {getAdministrativeAccountRoleLabel(account?.role)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">الحالة</p>
                  <div className="mt-1">
                    <StatusBadge status={account?.isActive ? "نشط" : "غير نشط"} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاريخ الإنشاء</p>
                  <p className="mt-1 font-medium">{formatDate(account?.createdAt)}</p>
                </div>
              </div>

              {isDoctor ? (
                <Card>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">التكليفات التدريسية</p>
                      <span className="text-sm text-muted-foreground">
                        {account?.assignments?.length || 0}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(account?.assignments || []).map((assignment, index) => (
                        <Badge
                          key={assignment._id || `${assignment.stage?._id}-${assignment.subject?._id}-${index}`}
                          variant="outline"
                        >
                          {getName(assignment.stage)} • {getName(assignment.subject)}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <p className="text-sm text-muted-foreground">لا توجد تكليفات لحسابات الإدمن.</p>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
