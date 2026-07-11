import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function PreviewLectureModal({ lecture, onClose, onPreviewFile }) {
  if (!lecture) return null;
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent dir="rtl">
        <DialogHeader className="border-b border-border p-5 text-right"><DialogTitle>{lecture.title?.ar}</DialogTitle></DialogHeader>
        <div className="space-y-4 p-5">
          {lecture.thumbnail?.previewUrl && <img src={lecture.thumbnail.previewUrl} alt={lecture.title?.ar} className="max-h-64 w-full rounded-lg object-cover" />}
          <div><p className="font-medium">{lecture.title?.en}</p><p className="mt-2 text-sm text-muted-foreground">{lecture.description?.ar}</p><p className="mt-1 text-sm text-muted-foreground" dir="ltr">{lecture.description?.en}</p></div>
          {lecture.video?.previewUrl && <video src={lecture.video.previewUrl} controls className="w-full rounded-lg" />}
          {lecture.pdf?.previewUrl && <iframe src={lecture.pdf.previewUrl} title={lecture.pdf.name} className="h-80 w-full rounded-lg border border-border" />}
          <div className="flex flex-wrap gap-2">{(lecture.attachments || []).map((file) => <Button key={file.id} type="button" variant="outline" size="sm" onClick={() => onPreviewFile(file)}>{file.name}</Button>)}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
