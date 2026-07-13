import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentSubscriptionsWidget({ subscriptions }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5">
        <CardTitle>أحدث الاشتراكات</CardTitle>
        <Link to="/subscriptions" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {subscriptions.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">لا توجد اشتراكات جديدة</p>
        )}
        {subscriptions.map((subscription) => (
          <div key={subscription.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{subscription.studentName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {subscription.plan} · ينتهي في {subscription.endDate}
              </p>
            </div>
            <StatusBadge status={subscription.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
