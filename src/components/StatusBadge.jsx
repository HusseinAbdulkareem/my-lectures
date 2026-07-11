import { Badge } from "@/components/ui/badge";

const STATUS_VARIANTS = {
  "نشط": "success",
  "منشور": "success",
  "مرسل": "success",
  Published: "success",
  "غير نشط": "secondary",
  "مسودة": "warning",
  Draft: "warning",
  "مجدول": "info",
  "إجازة": "secondary",
  "موقوف": "destructive",
  "منتهي": "destructive",
  "ملغى": "destructive",
  "محذوف": "destructive",
  Deleted: "destructive",
  "مؤرشف": "secondary",
  Archived: "secondary",
  "ظاهر": "success",
  "مخفي": "secondary",
};

export default function StatusBadge({ status }) {
  return <Badge variant={STATUS_VARIANTS[status] || "outline"}>{status}</Badge>;
}
