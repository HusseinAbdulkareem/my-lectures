import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const booleanOptions = (trueLabel, falseLabel) => [
  { value: "all", label: "الكل" },
  { value: "true", label: trueLabel },
  { value: "false", label: falseLabel },
];

function Filter({ value, onChange, placeholder, allLabel, options }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-32"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.map((option) => <SelectItem key={option._id || option.value} value={option._id || option.value}>{option.name?.ar || option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export default function LecturesFilters({ stages, subjects, doctors, stage, onStageChange, subject, onSubjectChange, doctor, onDoctorChange, published, onPublishedChange, visible, onVisibleChange }) {
  return (
    <>
      <Filter value={stage} onChange={onStageChange} placeholder="المرحلة" allLabel="كل المراحل" options={stages} />
      <Filter value={subject} onChange={onSubjectChange} placeholder="المادة" allLabel="كل المواد" options={subjects} />
      <Filter value={doctor} onChange={onDoctorChange} placeholder="المدرس" allLabel="كل المدرسين" options={doctors} />
      <Filter value={published} onChange={onPublishedChange} placeholder="النشر" allLabel="كل حالات النشر" options={booleanOptions("منشورة", "مسودة").slice(1)} />
      <Filter value={visible} onChange={onVisibleChange} placeholder="الظهور" allLabel="كل حالات الظهور" options={booleanOptions("ظاهرة", "مخفية").slice(1)} />
    </>
  );
}
