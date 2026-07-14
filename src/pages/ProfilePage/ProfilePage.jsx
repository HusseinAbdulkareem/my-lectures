import { UserRound } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Error from "@/components/ui-states/Error";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/StatusBadge";
import { useProfile } from "./useProfile";

const ROLE_LABELS = { admin: "إدمن", doctor: "دكتور" };

export default function ProfilePage() {
  const { profile, isLoading, isError, error, refetch } = useProfile();

  if (isError) return <Error message={error?.message} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader title="الملف الشخصي" />
      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="size-7" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{profile?.name || "-"}</h2>
                  <p className="text-sm text-muted-foreground">{profile?.email || "-"}</p>
                </div>
              </div>
              <dl className="grid gap-4 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground">الدور</dt>
                  <dd className="mt-1 font-medium">{ROLE_LABELS[profile?.role?.name] || profile?.role?.name || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">حالة الحساب</dt>
                  <dd className="mt-1"><StatusBadge status={profile?.isActive ? "نشط" : "غير نشط"} /></dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">تاريخ الإنشاء</dt>
                  <dd className="mt-1 font-medium">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("ar-EG") : "-"}</dd>
                </div>
              </dl>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
