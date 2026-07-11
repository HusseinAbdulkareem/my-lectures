import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStageOptions } from "@/hooks/useStageOptions";

const STATUSES = ["الكل", "نشط", "غير نشط"];

export default function StudentsFilters({ stage, onStageChange, status, onStatusChange }) {
  const { stages } = useStageOptions();

  return (
    <>
      <Select value={stage} onValueChange={onStageChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="المرحلة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="الكل">الكل</SelectItem>
          {stages.map((s) => (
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
