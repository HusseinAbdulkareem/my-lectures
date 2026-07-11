import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const booleanOptions = (trueLabel, falseLabel) => [
  { value: "all", label: "الكل" },
  { value: "true", label: trueLabel },
  { value: "false", label: falseLabel },
];

function Filter({ value, onChange, placeholder, options }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-36"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">الكل</SelectItem>
        {options.map((option) => <SelectItem key={option._id || option.value} value={option._id || option.value}>{option.name?.ar || option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export default function LecturesFilters({ stages, subjects, doctors, stage, onStageChange, subject, onSubjectChange, doctor, onDoctorChange, published, onPublishedChange, visible, onVisibleChange, status, onStatusChange }) {
  return (
    <>
      <Filter value={stage} onChange={onStageChange} placeholder="المرحلة" options={stages} />
      <Filter value={subject} onChange={onSubjectChange} placeholder="المادة" options={subjects} />
      <Filter value={doctor} onChange={onDoctorChange} placeholder="المدرس" options={doctors} />
      <Filter value={published} onChange={onPublishedChange} placeholder="النشر" options={booleanOptions("منشورة", "مسودة").slice(1)} />
      <Filter value={visible} onChange={onVisibleChange} placeholder="الظهور" options={booleanOptions("ظاهرة", "مخفية").slice(1)} />
      <Filter value={status} onChange={onStatusChange} placeholder="الحالة" options={booleanOptions("نشطة", "غير نشطة").slice(1)} />
    </>
  );
}
