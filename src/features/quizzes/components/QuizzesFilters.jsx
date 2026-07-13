import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function Filter({ value, onChange, placeholder, allLabel, options }) {
  return <Select value={value} onValueChange={onChange}><SelectTrigger className="w-36"><SelectValue placeholder={placeholder} /></SelectTrigger><SelectContent><SelectItem value="all">{allLabel}</SelectItem>{options.map((option) => <SelectItem key={option._id || option.value} value={option._id || option.value}>{option.name?.ar || option.title?.ar || option.label}</SelectItem>)}</SelectContent></Select>;
}

const flags = (enabled, disabled) => [{ value: "true", label: enabled }, { value: "false", label: disabled }];

export default function QuizzesFilters({ stages, subjects, lectures, stage, onStageChange, subject, onSubjectChange, lecture, onLectureChange, published, onPublishedChange, visible, onVisibleChange }) {
  return <><Filter value={stage} onChange={onStageChange} placeholder="المرحلة" allLabel="كل المراحل" options={stages} /><Filter value={subject} onChange={onSubjectChange} placeholder="المادة" allLabel="كل المواد" options={subjects} /><Filter value={lecture} onChange={onLectureChange} placeholder="المحاضرة" allLabel="كل المحاضرات" options={lectures} /><Filter value={published} onChange={onPublishedChange} placeholder="النشر" allLabel="كل حالات النشر" options={flags("منشور", "مسودة")} /><Filter value={visible} onChange={onVisibleChange} placeholder="الظهور" allLabel="كل حالات الظهور" options={flags("ظاهر", "مخفي")} /></>;
}
