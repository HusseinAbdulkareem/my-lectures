import { useRef } from "react";
import { Eye, File, Film, Image, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function LectureFileField({
  label,
  files,
  onUpload,
  onRemove,
  onPreview,
  isUploading,
  progress,
  accept,
  multiple = false,
}) {
  const inputRef = useRef(null);
  const Icon = accept?.startsWith("image") ? Image : accept?.startsWith("video") ? Film : File;

  const selectFiles = async (selectedFiles) => {
    try {
      await onUpload(selectedFiles);
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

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
          selectFiles([...event.dataTransfer.files]);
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
        onChange={(event) => selectFiles([...event.target.files])}
      />
      {files.map((file) => (
        <div key={file.id} className="flex items-center gap-3 rounded-md border border-border p-3">
          {file.isImage ? (
            <img src={file.previewUrl} alt={file.name || label} className="h-12 w-12 rounded object-cover" />
          ) : <Icon className="h-6 w-6 text-muted-foreground" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{file.details}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={() => onPreview(file)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => onRemove(file)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}
    </div>
  );
}
