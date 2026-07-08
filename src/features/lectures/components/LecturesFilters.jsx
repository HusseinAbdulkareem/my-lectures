import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SUBJECTS = ["الكل", "الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "البرمجة"];
const STATUSES = ["الكل", "منشور", "مسودة"];

export default function LecturesFilters({ subject, onSubjectChange, status, onStatusChange }) {
  return (
    <>
      <Select value={subject} onValueChange={onSubjectChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="المادة" />
        </SelectTrigger>
        <SelectContent>
          {SUBJECTS.map((s) => (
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
