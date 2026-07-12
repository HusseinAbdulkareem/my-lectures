import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function LatestAttemptsWidget({ attempts }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث المحاولات</CardTitle>
        <Link to="/attempts" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {attempts.length === 0 && (
          <p className="text-sm text-muted-foreground">لا توجد محاولات بعد</p>
        )}
        {attempts.map((attempt) => (
          <div key={attempt.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{attempt.studentName}</p>
              <p className="text-xs text-muted-foreground">
                {attempt.quizTitle} · {attempt.percentage}%
              </p>
            </div>
            <StatusBadge status={attempt.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
