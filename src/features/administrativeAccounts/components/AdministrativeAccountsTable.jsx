import { Eye } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import {
  ACCOUNT_ROLES,
  getAdministrativeAccountId,
  getAdministrativeAccountName,
  getAdministrativeAccountRoleLabel,
} from "@/pages/AdministrativeAccountsPage/schema";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

export default function AdministrativeAccountsTable({
  accounts,
  isLoading,
  sort,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
}) {
  if (isLoading) return <TableSkeleton cols={7} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead field="name" sort={sort} onSort={onSort}>الاسم</SortableHead>
          <SortableHead field="email" sort={sort} onSort={onSort}>البريد الإلكتروني</SortableHead>
          <TableHead>نوع الحساب</TableHead>
          <TableHead>الحالة</TableHead>
          <TableHead>عدد التكليفات</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead>الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {accounts.length === 0 ? (
          <EmptyState />
        ) : (
          accounts.map((account) => (
            <TableRow key={getAdministrativeAccountId(account)}>
              <TableCell className="font-medium">
                {getAdministrativeAccountName(account)}
              </TableCell>
              <TableCell dir="ltr" className="text-start text-muted-foreground">
                {account.email || "-"}
              </TableCell>
              <TableCell>
                <Badge variant={account.role === ACCOUNT_ROLES.ADMIN ? "info" : "outline"}>
                  {getAdministrativeAccountRoleLabel(account.role)}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={Boolean(account.isActive)}
                    onCheckedChange={() => onToggleActive(account)}
                  />
                  <StatusBadge status={account.isActive ? "نشط" : "غير نشط"} />
                </div>
              </TableCell>
              <TableCell>
                {account.role === ACCOUNT_ROLES.DOCTOR ? account.assignments?.length || 0 : "—"}
              </TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(account.createdAt)}
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  actions={[{ label: "عرض", icon: Eye, onSelect: () => onView(account) }]}
                  onEdit={() => onEdit(account)}
                  onDelete={() => onDelete(account)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
