import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES = [
  { value: "all", label: "كل أنواع الحسابات" },
  { value: "admin", label: "إدمن" },
  { value: "doctor", label: "دكتور" },
];

const STATUSES = [
  { value: "all", label: "كل الحالات" },
  { value: "true", label: "نشط" },
  { value: "false", label: "غير نشط" },
];

export default function AdministrativeAccountsFilters({
  role,
  onRoleChange,
  status,
  onStatusChange,
}) {
  return (
    <>
      <Select value={role} onValueChange={onRoleChange}>
        <SelectTrigger className="w-44">
          <SelectValue placeholder="نوع الحساب" />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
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
