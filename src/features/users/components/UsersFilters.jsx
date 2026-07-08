import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES = ["الكل", "مدير", "محلل", "مستخدم"];
const STATUSES = ["الكل", "نشط", "غير نشط"];

export default function UsersFilters({ role, onRoleChange, status, onStatusChange }) {
  return (
    <>
      <Select value={role} onValueChange={onRoleChange}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="الصلاحية" />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {r}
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
