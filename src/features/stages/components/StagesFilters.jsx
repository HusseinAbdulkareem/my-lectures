import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUSES = ["الكل", "نشط", "غير نشط"];

export default function StagesFilters({ status, onStatusChange }) {
  return (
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
  );
}
