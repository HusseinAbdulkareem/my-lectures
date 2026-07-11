import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LectureFileField from "./LectureFileField";
import { lectureValidationRules } from "@/pages/LecturesPage/schema";

export default function LectureFormFields({ register, control, watch, setValue, errors, stages, subjects, doctors, getFiles, onUpload, onRemove, onPreview, uploadState }) {
  const select = (name, label, options, getLabel) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Controller
        name={name}
        control={control}
        rules={lectureValidationRules[name]}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger><SelectValue placeholder={`اختر ${label}`} /></SelectTrigger>
            <SelectContent>{options.map((option) => <SelectItem key={option._id} value={option._id}>{getLabel(option)}</SelectItem>)}</SelectContent>
          </Select>
        )}
      />
      {errors[name] && <p className="text-xs text-destructive">{errors[name].message}</p>}
    </div>
  );
  const fileField = (name, label, accept, multiple = false) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <LectureFileField
          label={label}
          files={getFiles(field.value, multiple)}
          onUpload={(files) => onUpload({ field: name, files, value: field.value, multiple, onChange: field.onChange })}
          onRemove={(item) => onRemove({ item, value: field.value, multiple, onChange: field.onChange })}
          onPreview={onPreview}
          isUploading={uploadState[name]?.isUploading || false}
          progress={uploadState[name]?.progress || 0}
          accept={accept}
          multiple={multiple}
        />
      )}
    />
  );

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>العنوان (عربي)</Label><Input {...register("title.ar", lectureValidationRules["title.ar"])} />{errors.title?.ar && <p className="text-xs text-destructive">{errors.title.ar.message}</p>}</div>
        <div className="space-y-2"><Label>العنوان (إنجليزي)</Label><Input dir="ltr" {...register("title.en", lectureValidationRules["title.en"])} />{errors.title?.en && <p className="text-xs text-destructive">{errors.title.en.message}</p>}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>الوصف (عربي)</Label><Textarea {...register("description.ar")} /></div>
        <div className="space-y-2"><Label>الوصف (إنجليزي)</Label><Textarea dir="ltr" {...register("description.en")} /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {select("stage", "المرحلة", stages, (item) => item.name?.ar)}
        {select("subject", "المادة", subjects, (item) => item.name?.ar)}
        {select("doctor", "المدرس", doctors, (item) => item.name?.ar)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>الترتيب</Label><Input type="number" {...register("order", lectureValidationRules.order)} /></div>
        <div className="space-y-2"><Label>المدة التقديرية (دقيقة)</Label><Input type="number" min="0" {...register("estimatedDuration", lectureValidationRules.estimatedDuration)} /></div>
      </div>
      {fileField("thumbnail", "الصورة المصغرة", "image/*")}
      {fileField("video", "الفيديو", "video/*")}
      {fileField("pdf", "ملف PDF", "application/pdf")}
      {fileField("attachments", "المرفقات", "image/*,video/*,application/pdf", true)}
      <div className="grid gap-3 sm:grid-cols-2">
        {[["isFree", "مجانية"], ["isPremium", "مميزة"], ["isPublished", "منشورة"], ["isVisible", "ظاهرة"], ["isActive", "نشطة"]].map(([name, label]) => (
          <div key={name} className="flex items-center justify-between rounded-md border border-border p-3"><Label>{label}</Label><Switch checked={watch(name)} onCheckedChange={(value) => setValue(name, value)} /></div>
        ))}
      </div>
    </>
  );
}
