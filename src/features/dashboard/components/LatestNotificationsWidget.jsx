import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function LatestNotificationsWidget({ notifications }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث الإشعارات</CardTitle>
        <Link to="/notifications" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.map((notification) => (
          <div key={notification.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{notification.title}</p>
              <p className="text-xs text-muted-foreground">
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
