import { useState } from "react";
import { Eye, ImageOff } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "@/components/StatusBadge";
import RowActionsMenu from "@/components/RowActionsMenu";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

function LectureThumbnail({ src, alt }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="flex h-10 w-14 items-center justify-center rounded bg-muted text-muted-foreground"
        title={hasError ? "تعذر تحميل الصورة" : "لا توجد صورة"}
      >
        <ImageOff className="h-4 w-4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "صورة المحاضرة"}
      className="h-10 w-14 rounded object-cover"
      onError={() => setHasError(true)}
    />
  );
}

export default function LecturesTable({ lectures, isLoading, sort, onSort, onEdit, onDelete, onPreview, onTogglePublished, onToggleVisible, canManage }) {
  if (isLoading) return <TableSkeleton cols={9} rows={5} />;

  return (
    <Table>
      <TableHeader><TableRow>
        <SortableHead field="title.ar" sort={sort} onSort={onSort}>المحاضرة</SortableHead>
        <TableHead className="text-right">المرحلة</TableHead>
        <TableHead className="text-right">المادة</TableHead>
        <TableHead className="text-right">المدرس</TableHead>
        <SortableHead field="order" sort={sort} onSort={onSort}>الترتيب</SortableHead>
        <TableHead className="text-right">النشر</TableHead>
        <TableHead className="text-right">الظهور</TableHead>
        <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الإنشاء</SortableHead>
        <TableHead className="text-right">الإجراءات</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        {lectures.length === 0 ? <EmptyState /> : lectures.map((lecture) => (
          <TableRow key={lecture._id}>
            <TableCell className="min-w-64 font-medium">
              <div className="flex items-center gap-3">
                <LectureThumbnail key={lecture.thumbnailPreviewUrl} src={lecture.thumbnailPreviewUrl} alt={lecture.title?.ar} />
                <div className="min-w-0">
                  <div className="line-clamp-2">{lecture.title?.ar}</div>
                  <div className="truncate text-xs text-muted-foreground">{lecture.title?.en}</div>
                </div>
              </div>
            </TableCell>
            <TableCell className="whitespace-nowrap">{lecture.assignment?.stage?.name?.ar || "-"}</TableCell>
            <TableCell className="whitespace-nowrap">{lecture.assignment?.subject?.name?.ar || "-"}</TableCell>
            <TableCell className="min-w-32">{lecture.assignment?.doctor?.name?.ar || lecture.assignment?.doctor?.user?.name || "-"}</TableCell>
            <TableCell>{lecture.order ?? 0}</TableCell>
            <TableCell><div className="flex items-center gap-2"><Switch checked={lecture.isPublished} onCheckedChange={() => onTogglePublished(lecture)} disabled={!canManage} /><StatusBadge status={lecture.isPublished ? "منشور" : "مسودة"} /></div></TableCell>
            <TableCell><div className="flex items-center gap-2"><Switch checked={lecture.isVisible} onCheckedChange={() => onToggleVisible(lecture)} disabled={!canManage} /><StatusBadge status={lecture.isVisible ? "ظاهر" : "مخفي"} /></div></TableCell>
            <TableCell className="text-muted-foreground">{lecture.createdAt ? new Date(lecture.createdAt).toLocaleDateString("ar-EG") : "-"}</TableCell>
            <TableCell><div className="flex items-center"><Button variant="ghost" size="icon" onClick={() => onPreview(lecture)} title="عرض تفاصيل المحاضرة" aria-label="عرض تفاصيل المحاضرة"><Eye className="h-4 w-4" /></Button><RowActionsMenu onEdit={() => onEdit(lecture)} onDelete={() => onDelete(lecture)} canEdit={canManage} canDelete={canManage} /></div></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
