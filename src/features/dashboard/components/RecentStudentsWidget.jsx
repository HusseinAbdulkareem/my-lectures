import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentStudentsWidget({ students }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث الطلاب</CardTitle>
        <Link to="/students" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {students.map((student) => (
          <div key={student.id} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                {student.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium">{student.name}</p>
                <p className="text-xs text-muted-foreground">{student.stage}</p>
              </div>
            </div>
            <StatusBadge status={student.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
