import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const getName = (entity) => {
  if (typeof entity?.name === "string") return entity.name;
  return entity?.name?.ar || entity?.name?.en || "-";
};

const getTeachingAssignmentLabel = (assignment) =>
  `${getName(assignment?.stage)} • ${getName(assignment?.subject)}`;

export default function TeachingAssignmentSelect({
  value,
  onValueChange,
  assignments,
  error,
  disabled = false,
  label = "التكليف التدريسي",
  placeholder = "اختر التكليف التدريسي",
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value || ""} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {assignments.map((assignment) => (
            <SelectItem key={assignment._id} value={assignment._id}>
              {getTeachingAssignmentLabel(assignment)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {!disabled && assignments.length === 0 && (
        <p className="text-xs text-muted-foreground">لا توجد تكليفات تدريسية متاحة.</p>
      )}
    </div>
  );
}
