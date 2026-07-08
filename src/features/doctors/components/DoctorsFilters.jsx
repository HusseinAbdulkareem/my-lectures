import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SPECIALIZATIONS = ["الكل", "الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "البرمجة"];
const STATUSES = ["الكل", "نشط", "إجازة", "غير نشط"];

export default function DoctorsFilters({
  specialization,
  onSpecializationChange,
  status,
  onStatusChange,
}) {
  return (
    <>
      <Select value={specialization} onValueChange={onSpecializationChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="التخصص" />
        </SelectTrigger>
        <SelectContent>
          {SPECIALIZATIONS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="الحالة" />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
