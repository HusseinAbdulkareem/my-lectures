import { ArrowRight, Eye, FileText, Film, Image as ImageIcon, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/StatusBadge";
import Error from "@/components/ui-states/Error";
import { useLectureDetails } from "./useLectureDetails";

const getName = (entity) => entity?.name?.ar || entity?.name?.en || "-";

function DetailItem({ label, value, dir }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium" dir={dir}>{value || "-"}</p>
    </div>
  );
}

function FileItem({ label, file, icon, onPreview }) {
  return (
    <div className="flex min-h-20 items-center gap-3 rounded-lg bg-muted/40 p-3">
      {file?.previewUrl && file?.mimeType?.startsWith("image/") ? (
        <img
          src={file.previewUrl}
          alt={file.originalName || label}
          className="h-14 w-16 rounded-md object-cover"
        />
      ) : (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-card text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">
          {file?.originalName || "غير مرفق"}
        </p>
      </div>
      {file?.previewUrl && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onPreview(file)}
          title={`عرض ${label}`}
        >
          <Eye className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export default function LectureDetailsPage() {
  const page = useLectureDetails();

  if (page.isError) {
    return <Error message={page.error?.message} onRetry={page.refetch} />;
  }

  if (page.isLoading || !page.lecture) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { lecture } = page;
  const assignment = lecture.assignment;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>تفاصيل المحاضرة</h1>
          <p className="mt-2 text-sm text-muted-foreground">{lecture.title?.ar}</p>
        </div>
        <Button type="button" variant="outline" onClick={page.goBack}>
          <ArrowRight className="h-4 w-4" />
          العودة إلى المحاضرات
        </Button>
      </div>

      <div className="space-y-8 rounded-xl bg-card p-4 shadow-sm sm:p-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <DetailItem label="العنوان (عربي)" value={lecture.title?.ar} />
          <DetailItem label="العنوان (إنجليزي)" value={lecture.title?.en} dir="ltr" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <DetailItem label="المرحلة" value={getName(assignment?.stage)} />
          <DetailItem label="المادة" value={getName(assignment?.subject)} />
          <DetailItem label="المدرس" value={getName(assignment?.doctor)} />
          <DetailItem label="الترتيب" value={String(lecture.order ?? 0)} />
          <DetailItem
            label="المدة التقديرية"
            value={lecture.estimatedDuration ? `${lecture.estimatedDuration} دقيقة` : "-"}
          />
          <DetailItem
            label="تاريخ الإنشاء"
            value={lecture.createdAt ? new Date(lecture.createdAt).toLocaleDateString("ar-EG") : "-"}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusBadge status={lecture.isPublished ? "منشور" : "مسودة"} />
          <StatusBadge status={lecture.isVisible ? "ظاهر" : "مخفي"} />
          <StatusBadge status={lecture.isActive ? "نشط" : "غير نشط"} />
          <StatusBadge status={lecture.isFree ? "مجانية" : "مدفوعة"} />
          {lecture.isPremium && <StatusBadge status="مميزة" />}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FileItem label="الصورة المصغرة" file={lecture.thumbnail} icon={<ImageIcon className="h-5 w-5" />} onPreview={page.openFile} />
          <FileItem label="الفيديو" file={lecture.video} icon={<Film className="h-5 w-5" />} onPreview={page.openFile} />
          <FileItem label="ملف PDF" file={lecture.pdf} icon={<FileText className="h-5 w-5" />} onPreview={page.openFile} />
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">المرفقات</p>
            {lecture.attachments.length ? lecture.attachments.map((file) => (
              <FileItem key={file.id} label="مرفق" file={file} icon={<Paperclip className="h-5 w-5" />} onPreview={page.openFile} />
            )) : (
              <FileItem label="المرفقات" icon={<Paperclip className="h-5 w-5" />} onPreview={page.openFile} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
