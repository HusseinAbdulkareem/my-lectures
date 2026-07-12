import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentLecturesWidget({ lectures }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث المحاضرات</CardTitle>
        <Link to="/lectures" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {lectures.length === 0 && (
          <p className="text-sm text-muted-foreground">لا توجد محاضرات بعد</p>
        )}
        {lectures.map((lecture) => (
          <div key={lecture.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{lecture.title}</p>
              <p className="text-xs text-muted-foreground">{lecture.subject}</p>
            </div>
            <StatusBadge status={lecture.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
