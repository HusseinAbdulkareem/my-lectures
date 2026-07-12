import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/StatusBadge";

export default function RecentQuizzesWidget({ quizzes }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>أحدث الاختبارات</CardTitle>
        <Link to="/quizzes" className="text-xs font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {quizzes.length === 0 && (
          <p className="text-sm text-muted-foreground">لا توجد اختبارات بعد</p>
        )}
        {quizzes.map((quiz) => (
          <div key={quiz.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{quiz.title}</p>
              <p className="text-xs text-muted-foreground">{quiz.lecture}</p>
            </div>
            <StatusBadge status={quiz.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
