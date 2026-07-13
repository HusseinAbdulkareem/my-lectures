import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function LatestNotificationsWidget({ notifications }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5">
        <CardTitle>أحدث الإشعارات</CardTitle>
        <Link to="/notifications" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {notifications.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">لا توجد إشعارات جديدة</p>
        )}
        {notifications.map((notification) => (
          <div key={notification.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{notification.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {notification.audience} · {notification.date}
              </p>
            </div>
            <StatusBadge status={notification.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
