import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentSubscriptionsWidget({ subscriptions }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث الاشتراكات</CardTitle>
        <Link to="/subscriptions" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {subscriptions.map((subscription) => (
          <div key={subscription.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{subscription.studentName}</p>
              <p className="text-xs text-muted-foreground">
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
