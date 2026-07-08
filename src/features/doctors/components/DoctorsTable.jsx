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

export default function DoctorsTable({ doctors, isLoading, onEdit, onDelete }) {
  if (isLoading) return <TableSkeleton cols={6} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">الاسم</TableHead>
          <TableHead className="text-right">البريد</TableHead>
          <TableHead className="text-right">التخصص</TableHead>
          <TableHead className="text-right">الهاتف</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">إجراء</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {doctors.length === 0 ? (
          <EmptyState />
        ) : (
          doctors.map((doctor) => (
            <TableRow key={doctor.id}>
              <TableCell>{doctor.id}</TableCell>
              <TableCell className="font-medium">{doctor.name}</TableCell>
              <TableCell className="text-muted-foreground">{doctor.email}</TableCell>
              <TableCell>{doctor.specialization}</TableCell>
              <TableCell className="text-muted-foreground">{doctor.phone}</TableCell>
              <TableCell>
                <StatusBadge status={doctor.status} />
              </TableCell>
              <TableCell>
                <RowActionsMenu
                  onEdit={() => onEdit(doctor)}
                  onDelete={() => onDelete(doctor)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
