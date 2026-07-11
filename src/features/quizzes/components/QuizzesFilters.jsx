import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function Filter({ value, onChange, placeholder, options }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger className="w-36"><SelectValue placeholder={placeholder} /></SelectTrigger><SelectContent><SelectItem value="all">الكل</SelectItem>{options.map((option) => <SelectItem key={option._id || option.value} value={option._id || option.value}>{option.name?.ar || option.title?.ar || option.label}</SelectItem>)}</SelectContent></Select>;
}

const flags = (enabled, disabled) => [{ value: "true", label: enabled }, { value: "false", label: disabled }];

export default function QuizzesFilters({ stages, subjects, lectures, stage, onStageChange, subject, onSubjectChange, lecture, onLectureChange, published, onPublishedChange, visible, onVisibleChange, status, onStatusChange }) {
  return <><Filter value={stage} onChange={onStageChange} placeholder="المرحلة" options={stages} /><Filter value={subject} onChange={onSubjectChange} placeholder="المادة" options={subjects} /><Filter value={lecture} onChange={onLectureChange} placeholder="المحاضرة" options={lectures} /><Filter value={published} onChange={onPublishedChange} placeholder="النشر" options={flags("منشور", "مسودة")} /><Filter value={visible} onChange={onVisibleChange} placeholder="الظهور" options={flags("ظاهر", "مخفي")} /><Filter value={status} onChange={onStatusChange} placeholder="الحالة" options={flags("نشط", "غير نشط")} /></>;
}
