import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSubjectOptions } from "@/hooks/useSubjectOptions";

const STATUSES = ["الكل", "نشط", "غير نشط"];

export default function DoctorsFilters({
  subject,
  onSubjectChange,
  status,
  onStatusChange,
}) {
  const { subjects } = useSubjectOptions();

  return (
    <>
      <Select value={subject} onValueChange={onSubjectChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="المادة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="الكل">الكل</SelectItem>
          {subjects.map((s) => (
            <SelectItem key={s._id} value={s._id}>
              {s.name?.ar}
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
