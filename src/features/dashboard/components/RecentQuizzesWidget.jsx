import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentQuizzesWidget({ quizzes }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5">
        <CardTitle>أحدث الاختبارات</CardTitle>
        <Link to="/quizzes" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-1 p-3">
        {quizzes.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">لا توجد اختبارات بعد</p>
        )}
        {quizzes.map((quiz) => (
          <div key={quiz.id} className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{quiz.title}</p>
              <p className="truncate text-xs text-muted-foreground">{quiz.lecture}</p>
            </div>
            <StatusBadge status={quiz.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
