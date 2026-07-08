import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PLANS = ["الكل", "أساسية", "مميزة", "احترافية"];
const STATUSES = ["الكل", "نشط", "منتهي", "ملغى"];

export default function SubscriptionsFilters({ plan, onPlanChange, status, onStatusChange }) {
  return (
    <>
      <Select value={plan} onValueChange={onPlanChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="الباقة" />
        </SelectTrigger>
        <SelectContent>
          {PLANS.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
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
