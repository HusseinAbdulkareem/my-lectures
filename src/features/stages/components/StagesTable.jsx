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

export default function StagesTable({
  stages,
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
          <SortableHead field="order" sort={sort} onSort={onSort}>الترتيب</SortableHead>
          <SortableHead field="name.ar" sort={sort} onSort={onSort}>اسم المرحلة</SortableHead>
          <TableHead className="text-right">نشط</TableHead>
          <TableHead className="text-right">ظاهر</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stages.length === 0 ? (
          <EmptyState />
        ) : (
          stages.map((stage) => (
            <TableRow key={stage._id}>
              <TableCell>{stage.order ?? 0}</TableCell>
              <TableCell className="font-medium">
                <div>{stage.name?.ar}</div>
                <div className="text-xs text-muted-foreground">{stage.name?.en}</div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={stage.isActive}
                    onCheckedChange={() => onToggleActive(stage)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={stage.isActive ? "نشط" : "غير نشط"} />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={stage.isVisible}
                    onCheckedChange={() => onToggleVisible(stage)}
                    disabled={!canManage}
                  />
                  <StatusBadge status={stage.isVisible ? "ظاهر" : "مخفي"} />
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {stage.createdAt ? new Date(stage.createdAt).toLocaleDateString("ar-EG") : "-"}
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(stage)}
                  onDelete={() => onDelete(stage)}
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
