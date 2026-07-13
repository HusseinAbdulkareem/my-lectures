import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORY_LABELS, formatFileSize, formatUploadDate, getAssetUrl } from "@/pages/UploadsPage/schema";

export default function UploadPreviewModal({ upload, onClose }) {
  if (!upload) return null;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent dir="rtl">
        <DialogHeader className="border-b border-border p-5 text-right">
          <DialogTitle>{upload.originalName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 p-5">
          {upload.category === "image" && (
            <img src={getAssetUrl(upload)} alt={upload.originalName} className="max-h-80 w-full rounded-lg object-contain" />
          )}
          {upload.category === "video" && (
            <video src={getAssetUrl(upload)} controls className="w-full rounded-lg" />
          )}
          {upload.category === "document" && (
            <iframe src={getAssetUrl(upload)} title={upload.originalName} className="h-80 w-full rounded-lg border border-border" />
          )}

          <div className="grid grid-cols-2 gap-2 text-sm">
            <p className="text-muted-foreground">النوع</p>
            <p dir="ltr" className="text-right">{upload.mimeType}</p>
            <p className="text-muted-foreground">التصنيف</p>
            <p>{CATEGORY_LABELS[upload.category] || upload.category}</p>
            <p className="text-muted-foreground">الحجم</p>
            <p>{formatFileSize(upload.size)}</p>
            <p className="text-muted-foreground">المزود</p>
            <p>{upload.provider}</p>
            <p className="text-muted-foreground">تاريخ الرفع</p>
            <p>{formatUploadDate(upload.createdAt)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
