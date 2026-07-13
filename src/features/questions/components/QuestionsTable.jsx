import { Eye } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function QuestionsTable({ questions, isLoading, sort, onSort, onDetails, onEdit, onDelete, canManage }) {
  if (isLoading) return <TableSkeleton cols={8} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">السؤال</TableHead>
          <TableHead className="text-right">الاختبار</TableHead>
          <SortableHead field="marks" sort={sort} onSort={onSort}>الدرجة</SortableHead>
          <TableHead className="text-right">عدد الإجابات</TableHead>
          <SortableHead field="order" sort={sort} onSort={onSort}>الترتيب</SortableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead className="text-right">الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {questions.length === 0 ? (
          <EmptyState />
        ) : (
          questions.map((question) => (
            <TableRow key={question._id}>
              <TableCell className="font-medium">
                <div className="max-w-xs truncate">{question.text?.ar}</div>
                <div className="max-w-xs truncate text-xs text-muted-foreground" dir="ltr">{question.text?.en}</div>
              </TableCell>
              <TableCell>{question.quizTitle}</TableCell>
              <TableCell>{question.marks}</TableCell>
              <TableCell>{question.answers?.length || 0}</TableCell>
              <TableCell>{question.order ?? 0}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <StatusBadge status={question.isVisible ? "ظاهر" : "مخفي"} />
                  <StatusBadge status={question.isActive ? "نشط" : "غير نشط"} />
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {question.createdAt ? new Date(question.createdAt).toLocaleDateString("ar-EG") : "-"}
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" onClick={() => onDetails(question)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <RowActionsMenu onEdit={() => onEdit(question)} onDelete={() => onDelete(question)} canEdit={canManage} canDelete={canManage} />
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
