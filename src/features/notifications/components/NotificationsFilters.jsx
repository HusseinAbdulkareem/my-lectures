import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AUDIENCES = ["الكل", "جميع المستخدمين", "الطلاب", "المدرسون"];
const STATUSES = ["الكل", "مرسل", "مجدول", "مسودة"];

export default function NotificationsFilters({ audience, onAudienceChange, status, onStatusChange }) {
  return (
    <>
      <Select value={audience} onValueChange={onAudienceChange}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="الفئة المستهدفة" />
        </SelectTrigger>
        <SelectContent>
          {AUDIENCES.map((a) => (
            <SelectItem key={a} value={a}>
              {a}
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
