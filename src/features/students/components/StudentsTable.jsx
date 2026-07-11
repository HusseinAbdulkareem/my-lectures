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
import SortableHead from "@/components/SortableHead";
import { Switch } from "@/components/ui/switch";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function StudentsTable({
  students,
  isLoading,
  sort,
  onSort,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleVisible,
}) {
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isLoading) return <TableSkeleton cols={6} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead field="name.ar" sort={sort} onSort={onSort}>الاسم</SortableHead>
          <TableHead className="text-right">المرحلة</TableHead>
          <TableHead className="text-right">نشط</TableHead>
          <TableHead className="text-right">ظاهر</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.length === 0 ? (
          <EmptyState />
        ) : (
          students.map((student) => (
            <TableRow key={student._id}>
              <TableCell className="font-medium">
                <div>{student.name?.ar}</div>
                <div className="text-xs text-muted-foreground">{student.name?.en}</div>
              </TableCell>
              <TableCell>{student.stage?.name?.ar || "-"}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={student.isActive}
                    onCheckedChange={() => onToggleActive(student)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={student.isActive ? "نشط" : "غير نشط"} />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={student.isVisible}
                    onCheckedChange={() => onToggleVisible(student)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={student.isVisible ? "ظاهر" : "مخفي"} />
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {student.createdAt ? new Date(student.createdAt).toLocaleDateString("ar-EG") : "-"}
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(student)}
                  onDelete={() => onDelete(student)}
                  canEdit={canManage}
                  canDelete={canManage}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
