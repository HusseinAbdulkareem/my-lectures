import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALL,
  STATUS_OPTIONS,
  VISIBILITY_OPTIONS,
} from "@/pages/MyStudentsPage/schema";

export default function MyStudentsFilters({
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
          <SelectItem value={ALL}>كل المراحل</SelectItem>
          {stages.map((item) => (
            <SelectItem key={item._id} value={item._id}>
              {item.name?.ar || item.name?.en}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="الحالة" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={visibility} onValueChange={onVisibilityChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="الظهور" />
        </SelectTrigger>
        <SelectContent>
          {VISIBILITY_OPTIONS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
