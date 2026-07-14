import { Eye } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, getStudentName } from "@/pages/MyStudentsPage/schema";

export default function MyStudentsTable({
  students,
  isLoading,
  sort,
  onSort,
  onDetails,
}) {
  if (isLoading) return <TableSkeleton cols={5} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead field="name.ar" sort={sort} onSort={onSort}>
            اسم الطالب
          </SortableHead>
          <TableHead className="text-right">المرحلة</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>
            تاريخ الإنشاء
          </SortableHead>
          <TableHead className="text-right">التفاصيل</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.length === 0 ? (
          <EmptyState />
        ) : (
          students.map((student) => (
            <TableRow key={student._id}>
              <TableCell className="font-medium">
                <div>{getStudentName(student)}</div>
                {student.name?.en && (
                  <div className="text-xs text-muted-foreground" dir="ltr">
                    {student.name.en}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {student.stage?.name?.ar || student.stage?.name?.en || "-"}
              </TableCell>
              <TableCell>
                <StatusBadge status={student.isActive ? "نشط" : "غير نشط"} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(student.createdAt)}
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="عرض تفاصيل الطالب"
                  aria-label="عرض تفاصيل الطالب"
                  onClick={() => onDetails(student)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
