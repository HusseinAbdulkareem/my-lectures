import { Badge } from "@/components/ui/badge";

const getName = (value) => {
  if (typeof value?.name === "string") return value.name;
  return value?.name?.ar || value?.name?.en || "-";
};

export default function DoctorAssignmentsPreview({ assignments = [], limit }) {
  if (assignments.length === 0) {
    return <span className="text-muted-foreground">-</span>;
  }

  const visibleAssignments = limit ? assignments.slice(0, limit) : assignments;
  const remaining = limit ? Math.max(0, assignments.length - limit) : 0;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visibleAssignments.map((assignment, index) => (
        <Badge
          key={assignment._id || `${assignment.stage?._id}-${assignment.subject?._id}-${index}`}
          variant="outline"
          className="whitespace-nowrap"
        >
          {getName(assignment.stage)} • {getName(assignment.subject)}
        </Badge>
      ))}
      {remaining > 0 && <Badge variant="secondary">+{remaining} إضافية</Badge>}
    </div>
  );
}
