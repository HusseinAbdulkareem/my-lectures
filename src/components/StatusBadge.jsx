import { Badge } from "@/components/ui/badge";

const STATUS_VARIANTS = {
  "نشط": "default",
  "منشور": "default",
  "مرسل": "default",
  "غير نشط": "secondary",
  "مسودة": "secondary",
  "مجدول": "secondary",
  "إجازة": "secondary",
  "موقوف": "destructive",
  "منتهي": "destructive",
  "ملغى": "destructive",
};

export default function StatusBadge({ status }) {
  return <Badge variant={STATUS_VARIANTS[status] || "outline"}>{status}</Badge>;
}
