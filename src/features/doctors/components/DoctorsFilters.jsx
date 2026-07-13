import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUSES = [
  { value: "all", label: "كل الحالات" },
  { value: "true", label: "نشط" },
  { value: "false", label: "غير نشط" },
];

export default function DoctorsFilters({
  stages,
  subjects,
  stage,
  onStageChange,
  subject,
  onSubjectChange,
  status,
  onStatusChange,
}) {
  return (
    <>
      <Select value={stage} onValueChange={onStageChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="المرحلة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">كل المراحل</SelectItem>
          {stages.map((item) => (
            <SelectItem key={item._id} value={item._id}>
              {item.name?.ar || item.name?.en}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={subject} onValueChange={onSubjectChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="المادة" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">كل المواد</SelectItem>
          {subjects.map((item) => (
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
          {STATUSES.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
