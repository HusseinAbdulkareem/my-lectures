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

export default function SubscriptionsTable({ subscriptions, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={6} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">الطالب</TableHead>
          <TableHead className="text-right">الباقة</TableHead>
          <TableHead className="text-right">تاريخ البدء</TableHead>
          <TableHead className="text-right">تاريخ الانتهاء</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {subscriptions.length === 0 ? (
          <EmptyState />
        ) : (
          subscriptions.map((subscription) => (
            <TableRow key={subscription.id}>
              <TableCell>{subscription.id}</TableCell>
              <TableCell className="font-medium">{subscription.studentName}</TableCell>
              <TableCell>{subscription.plan}</TableCell>
              <TableCell className="text-muted-foreground">{subscription.startDate}</TableCell>
              <TableCell className="text-muted-foreground">{subscription.endDate}</TableCell>
              <TableCell>
                <StatusBadge status={subscription.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(subscription)}
                  onDelete={() => onDelete(subscription)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
