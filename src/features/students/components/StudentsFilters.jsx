import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
const STATUSES = ["الكل", "نشط", "غير نشط"];
const VISIBILITIES = ["الكل", "ظاهر", "مخفي"];

export default function StudentsFilters({
  stages,
  stage,
  onStageChange,
  status,
  onStatusChange,
  visibility,
  onVisibilityChange,
}) {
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

      <Select value={visibility} onValueChange={onVisibilityChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="الظهور" />
        </SelectTrigger>
        <SelectContent>
          {VISIBILITIES.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
