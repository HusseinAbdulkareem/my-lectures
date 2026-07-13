import { Eye } from "lucide-react";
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
import DoctorAssignmentsPreview from "./DoctorAssignmentsPreview";
import { getDoctorDisplayName, getDoctorEmail } from "@/pages/DoctorsPage/schema";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

export default function DoctorsTable({
  doctors,
  isLoading,
  sort,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  canManage,
}) {
  if (isLoading) return <TableSkeleton cols={7} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead field="name.ar" sort={sort} onSort={onSort}>الاسم</SortableHead>
          <TableHead className="text-right">البريد الإلكتروني</TableHead>
          <TableHead className="text-right">عدد التكليفات</TableHead>
          <TableHead className="text-right">التكليفات</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
          <TableHead className="text-right">الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {doctors.length === 0 ? (
          <EmptyState />
        ) : (
          doctors.map((doctor) => (
            <TableRow key={doctor._id}>
              <TableCell className="font-medium">{getDoctorDisplayName(doctor)}</TableCell>
              <TableCell dir="ltr" className="text-right text-muted-foreground">
                {getDoctorEmail(doctor) || "-"}
              </TableCell>
              <TableCell>{doctor.assignments?.length || 0}</TableCell>
              <TableCell className="min-w-64">
                <DoctorAssignmentsPreview assignments={doctor.assignments} limit={2} />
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
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(doctor.createdAt)}
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  actions={[{ label: "عرض", icon: Eye, onSelect: () => onView(doctor) }]}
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
