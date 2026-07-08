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

export default function LecturesTable({ lectures, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={6} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">عنوان المحاضرة</TableHead>
          <TableHead className="text-right">المادة</TableHead>
          <TableHead className="text-right">المدرس</TableHead>
          <TableHead className="text-right">التاريخ</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lectures.length === 0 ? (
          <EmptyState />
        ) : (
          lectures.map((lecture) => (
            <TableRow key={lecture.id}>
              <TableCell>{lecture.id}</TableCell>
              <TableCell className="font-medium">{lecture.title}</TableCell>
              <TableCell>{lecture.subject}</TableCell>
              <TableCell className="text-muted-foreground">{lecture.doctor}</TableCell>
              <TableCell className="text-muted-foreground">{lecture.date}</TableCell>
              <TableCell>
                <StatusBadge status={lecture.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(lecture)}
                  onDelete={() => onDelete(lecture)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
