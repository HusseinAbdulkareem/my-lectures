import { Eye, Download, Trash2, FileText, Video as VideoIcon } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import SortableHead from "@/components/SortableHead";
import EmptyState from "@/components/ui-states/EmptyState";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { CATEGORY_LABELS, formatFileSize, formatUploadDate, getAssetUrl } from "@/pages/UploadsPage/schema";

function Thumbnail({ upload }) {
  if (upload.category === "image") {
    return <img src={getAssetUrl(upload)} alt={upload.originalName} className="h-10 w-14 rounded object-cover" />;
  }
  const Icon = upload.category === "video" ? VideoIcon : FileText;
  return (
    <div className="flex h-10 w-14 items-center justify-center rounded bg-muted">
      <Icon className="h-5 w-5 text-muted-foreground" />
    </div>
  );
}

export default function UploadsTable({ uploads, isLoading, sort, onSort, onPreview, onDelete, canManage }) {
  if (isLoading) return <TableSkeleton cols={8} rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">معاينة</TableHead>
          <SortableHead field="originalName" sort={sort} onSort={onSort}>اسم الملف</SortableHead>
          <TableHead className="text-right">النوع</TableHead>
          <TableHead className="text-right">التصنيف</TableHead>
          <SortableHead field="size" sort={sort} onSort={onSort}>الحجم</SortableHead>
          <TableHead className="text-right">المزود</TableHead>
          <SortableHead field="createdAt" sort={sort} onSort={onSort}>تاريخ الرفع</SortableHead>
          <TableHead className="text-right">الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {uploads.length === 0 ? (
          <EmptyState />
        ) : (
          uploads.map((upload) => (
            <TableRow key={upload._id}>
              <TableCell>
                <Thumbnail upload={upload} />
              </TableCell>
              <TableCell className="font-medium">{upload.originalName}</TableCell>
              <TableCell className="text-muted-foreground" dir="ltr">{upload.mimeType}</TableCell>
              <TableCell>{CATEGORY_LABELS[upload.category] || upload.category}</TableCell>
              <TableCell className="text-muted-foreground">{formatFileSize(upload.size)}</TableCell>
              <TableCell className="text-muted-foreground">{upload.provider}</TableCell>
              <TableCell className="text-muted-foreground">{formatUploadDate(upload.createdAt)}</TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" onClick={() => onPreview(upload)} title="معاينة">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="فتح / تنزيل"
                    onClick={() => window.open(getAssetUrl(upload), "_blank", "noopener,noreferrer")}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  {canManage && (
                    <Button variant="ghost" size="icon" title="حذف" onClick={() => onDelete(upload)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
