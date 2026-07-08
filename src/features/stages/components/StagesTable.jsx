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

export default function StagesTable({ stages, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={5} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">اسم المرحلة</TableHead>
          <TableHead className="text-right">عدد المواد</TableHead>
          <TableHead className="text-right">عدد الطلاب</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stages.length === 0 ? (
          <EmptyState />
        ) : (
          stages.map((stage) => (
            <TableRow key={stage.id}>
              <TableCell>{stage.id}</TableCell>
              <TableCell className="font-medium">{stage.name}</TableCell>
              <TableCell>{stage.subjectsCount}</TableCell>
              <TableCell>{stage.studentsCount}</TableCell>
              <TableCell>
                <StatusBadge status={stage.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(stage)}
                  onDelete={() => onDelete(stage)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
