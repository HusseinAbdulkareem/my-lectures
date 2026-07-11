import { Eye } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { usePermissions } from "@/hooks/usePermissions";
import { PERMISSIONS } from "@/lib/permissions";

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api").replace(/\/api\/?$/, "");

export default function LecturesTable({ lectures, isLoading, sort, onSort, onEdit, onDelete, onPreview, onTogglePublished, onToggleVisible, onToggleActive }) {
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.MANAGE_CONTENT);

  if (isLoading) return <TableSkeleton cols={10} rows={5} />;

  return (
    <Table>
      <TableHeader><TableRow>
        <TableHead className="text-right">الصورة</TableHead>
        <SortableHead field="title.ar" sort={sort} onSort={onSort}>العنوان</SortableHead>
        <TableHead className="text-right">المرحلة</TableHead>
        <TableHead className="text-right">المادة</TableHead>
        <TableHead className="text-right">المدرس</TableHead>
        <SortableHead field="order" sort={sort} onSort={onSort}>الترتيب</SortableHead>
        <TableHead className="text-right">النشر</TableHead>
        <TableHead className="text-right">الظهور</TableHead>
        <TableHead className="text-right">الحالة</TableHead>
        <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
        <TableHead className="text-right">الإجراءات</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        {lectures.length === 0 ? <EmptyState /> : lectures.map((lecture) => (
          <TableRow key={lecture._id}>
            <TableCell>{lecture.thumbnail?.url ? <img src={`${lecture.thumbnail.url.startsWith("http") ? "" : API_ORIGIN}${lecture.thumbnail.url}`} alt={lecture.title?.ar} className="h-10 w-14 rounded object-cover" /> : <span className="text-muted-foreground">-</span>}</TableCell>
            <TableCell className="font-medium"><div>{lecture.title?.ar}</div><div className="text-xs text-muted-foreground">{lecture.title?.en}</div></TableCell>
            <TableCell>{lecture.stage?.name?.ar || "-"}</TableCell>
            <TableCell>{lecture.subject?.name?.ar || "-"}</TableCell>
            <TableCell>{lecture.doctor?.name?.ar || "-"}</TableCell>
            <TableCell>{lecture.order ?? 0}</TableCell>
            <TableCell><div className="flex items-center gap-2"><Switch checked={lecture.isPublished} onCheckedChange={() => onTogglePublished(lecture)} disabled={!canManage} /><StatusBadge status={lecture.isPublished ? "منشور" : "مسودة"} /></div></TableCell>
            <TableCell><div className="flex items-center gap-2"><Switch checked={lecture.isVisible} onCheckedChange={() => onToggleVisible(lecture)} disabled={!canManage} /><StatusBadge status={lecture.isVisible ? "ظاهر" : "مخفي"} /></div></TableCell>
            <TableCell><div className="flex items-center gap-2"><Switch checked={lecture.isActive} onCheckedChange={() => onToggleActive(lecture)} disabled={!canManage} /><StatusBadge status={lecture.isActive ? "نشط" : "غير نشط"} /></div></TableCell>
            <TableCell className="text-muted-foreground">{lecture.createdAt ? new Date(lecture.createdAt).toLocaleDateString("ar-EG") : "-"}</TableCell>
            <TableCell><div className="flex items-center"><Button variant="ghost" size="icon" onClick={() => onPreview(lecture)}><Eye className="h-4 w-4" /></Button><RowActionsMenu onEdit={() => onEdit(lecture)} onDelete={() => onDelete(lecture)} canEdit={canManage} canDelete={canManage} /></div></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
