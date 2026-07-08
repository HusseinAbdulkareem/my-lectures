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

export default function NotificationsTable({ notifications, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={5} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">العنوان</TableHead>
          <TableHead className="text-right">الفئة المستهدفة</TableHead>
          <TableHead className="text-right">التاريخ</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {notifications.length === 0 ? (
          <EmptyState />
        ) : (
          notifications.map((notification) => (
            <TableRow key={notification.id}>
              <TableCell>{notification.id}</TableCell>
              <TableCell className="font-medium">{notification.title}</TableCell>
              <TableCell>{notification.audience}</TableCell>
              <TableCell className="text-muted-foreground">{notification.date}</TableCell>
              <TableCell>
                <StatusBadge status={notification.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(notification)}
                  onDelete={() => onDelete(notification)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
