import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import { Switch } from "@/components/ui/switch";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

export default function DoctorsTable({
  doctors,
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
          <TableHead className="text-right">المواد الدراسية</TableHead>
          <TableHead className="text-right">نشط</TableHead>
          <TableHead className="text-right">ظاهر</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {doctors.length === 0 ? (
          <EmptyState />
        ) : (
          doctors.map((doctor) => (
            <TableRow key={doctor._id}>
              <TableCell className="font-medium">
                <div>{doctor.name?.ar}</div>
                <div className="text-xs text-muted-foreground">{doctor.name?.en}</div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {(doctor.subjects || []).length === 0 && (
                    <span className="text-muted-foreground">-</span>
                  )}
                  {(doctor.subjects || []).map((subject) => (
                    <Badge key={subject._id || subject} variant="outline">
                      {subject.name?.ar || ""}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={doctor.isActive}
                    onCheckedChange={() => onToggleActive(doctor)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={doctor.isActive ? "نشط" : "غير نشط"} />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={doctor.isVisible}
                    onCheckedChange={() => onToggleVisible(doctor)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={doctor.isVisible ? "ظاهر" : "مخفي"} />
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {doctor.createdAt ? new Date(doctor.createdAt).toLocaleDateString("ar-EG") : "-"}
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(doctor)}
                  onDelete={() => onDelete(doctor)}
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
