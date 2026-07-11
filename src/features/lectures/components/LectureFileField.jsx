import { useRef, useState } from "react";
import { Eye, File, Film, Image, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api").replace(/\/api\/?$/, "");
const fileUrl = (file) => file?.url?.startsWith("http") ? file.url : `${API_ORIGIN}${file?.url || ""}`;
const formatSize = (size = 0) => size >= 1024 * 1024
  ? `${(size / (1024 * 1024)).toFixed(1)} MB`
  : `${Math.max(1, Math.round(size / 1024))} KB`;

export default function LectureFileField({
  label,
  value,
  onChange,
  uploadFile,
  removeUpload,
  accept,
  multiple = false,
}) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const files = multiple ? value || [] : value ? [value] : [];

  const handleFiles = async (selectedFiles) => {
    if (!selectedFiles.length) return;
    setIsUploading(true);
    try {
      const uploaded = [];
      for (const file of selectedFiles) {
        uploaded.push(await uploadFile({ file, onProgress: setProgress }));
      }
      if (multiple) onChange([...(value || []), ...uploaded]);
      else {
        if (value?._id) await removeUpload(value._id);
        onChange(uploaded[0]);
      }
    } catch (error) {
      toast.error(error.message || "فشل رفع الملف");
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeFile = async (file, index) => {
    try {
      if (file._id) await removeUpload(file._id);
      onChange(multiple ? files.filter((_, fileIndex) => fileIndex !== index) : null);
    } catch (error) {
      toast.error(error.message || "فشل حذف الملف");
    }
  };

  const Icon = accept?.startsWith("image") ? Image : accept?.startsWith("video") ? Film : File;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <button
        type="button"
        className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-input bg-muted/30 p-4 text-sm text-muted-foreground hover:border-primary hover:text-foreground"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          handleFiles([...event.dataTransfer.files]);
        }}
        disabled={isUploading}
      >
        <UploadCloud className="h-6 w-6" />
        <span>{isUploading ? `جاري الرفع ${progress}%` : "اسحب الملف هنا أو اضغط للرفع"}</span>
        {isUploading && <span className="h-1.5 w-full overflow-hidden rounded-full bg-muted"><span className="block h-full bg-primary" style={{ width: `${progress}%` }} /></span>}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => handleFiles([...event.target.files])}
      />
      {files.map((file, index) => (
        <div key={`${file.key || file.url}-${index}`} className="flex items-center gap-3 rounded-md border border-border p-3">
          {file.mimeType?.startsWith("image/") ? (
            <img src={fileUrl(file)} alt={file.originalName || label} className="h-12 w-12 rounded object-cover" />
          ) : <Icon className="h-6 w-6 text-muted-foreground" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.originalName || "ملف"}</p>
            <p className="text-xs text-muted-foreground">{formatSize(file.size)} · {file.mimeType || "-"} · {file.provider || "-"}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={() => window.open(fileUrl(file), "_blank", "noopener,noreferrer")}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => removeFile(file, index)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}
    </div>
  );
}
