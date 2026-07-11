import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api").replace(/\/api\/?$/, "");
const url = (file) => file?.url?.startsWith("http") ? file.url : `${API_ORIGIN}${file?.url || ""}`;

export default function PreviewLectureModal({ lecture, onClose }) {
  if (!lecture) return null;
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent dir="rtl">
        <DialogHeader className="border-b border-border p-5 text-right"><DialogTitle>{lecture.title?.ar}</DialogTitle></DialogHeader>
        <div className="space-y-4 p-5">
          {lecture.thumbnail?.url && <img src={url(lecture.thumbnail)} alt={lecture.title?.ar} className="max-h-64 w-full rounded-lg object-cover" />}
          <div><p className="font-medium">{lecture.title?.en}</p><p className="mt-2 text-sm text-muted-foreground">{lecture.description?.ar}</p><p className="mt-1 text-sm text-muted-foreground" dir="ltr">{lecture.description?.en}</p></div>
          {lecture.video?.url && <video src={url(lecture.video)} controls className="w-full rounded-lg" />}
          {lecture.pdf?.url && <iframe src={url(lecture.pdf)} title={lecture.pdf.originalName || "PDF"} className="h-80 w-full rounded-lg border border-border" />}
          <div className="flex flex-wrap gap-2">{(lecture.attachments || []).map((file) => <Button key={file.key || file.url} type="button" variant="outline" size="sm" onClick={() => window.open(url(file), "_blank", "noopener,noreferrer")}>{file.originalName || "مرفق"}</Button>)}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
