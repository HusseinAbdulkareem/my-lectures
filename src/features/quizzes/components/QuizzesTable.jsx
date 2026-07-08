import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function QuizzesTable({ quizzes, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={6} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">عنوان الاختبار</TableHead>
          <TableHead className="text-right">المادة</TableHead>
          <TableHead className="text-right">عدد الأسئلة</TableHead>
          <TableHead className="text-right">المدة (دقيقة)</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {quizzes.length === 0 ? (
          <EmptyState />
        ) : (
          quizzes.map((quiz) => (
            <TableRow key={quiz.id}>
              <TableCell>{quiz.id}</TableCell>
              <TableCell className="font-medium">{quiz.title}</TableCell>
              <TableCell>{quiz.subject}</TableCell>
              <TableCell>{quiz.questionsCount}</TableCell>
              <TableCell className="text-muted-foreground">{quiz.duration}</TableCell>
              <TableCell>
                <StatusBadge status={quiz.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(quiz)}
                  onDelete={() => onDelete(quiz)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
