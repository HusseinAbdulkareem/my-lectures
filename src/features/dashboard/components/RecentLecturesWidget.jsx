import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentLecturesWidget({ lectures }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5">
        <CardTitle>أحدث المحاضرات</CardTitle>
        <Link to="/lectures" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {lectures.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">لا توجد محاضرات بعد</p>
        )}
        {lectures.map((lecture) => (
          <div key={lecture.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{lecture.title}</p>
              <p className="truncate text-xs text-muted-foreground">{lecture.subject}</p>
            </div>
            <StatusBadge status={lecture.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
