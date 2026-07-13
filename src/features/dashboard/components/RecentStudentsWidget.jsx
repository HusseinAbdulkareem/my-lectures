import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentStudentsWidget({ students }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5">
        <CardTitle>أحدث الطلاب</CardTitle>
        <Link to="/students" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {students.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">لا يوجد طلاب جدد</p>
        )}
        {students.map((student) => (
          <div key={student.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {student.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{student.name}</p>
                <p className="truncate text-xs text-muted-foreground">{student.stage}</p>
              </div>
            </div>
            <StatusBadge status={student.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
