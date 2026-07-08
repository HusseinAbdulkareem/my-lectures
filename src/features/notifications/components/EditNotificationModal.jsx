import { useEffect, useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const AUDIENCES = ["جميع المستخدمين", "الطلاب", "المدرسون"];
const STATUSES = ["مرسل", "مجدول", "مسودة"];

export default function EditNotificationModal({ notification, onClose, onSave }) {
  const [form, setForm] = useState({ title: "", audience: AUDIENCES[0], date: "", status: STATUSES[0] });

  useEffect(() => {
    if (notification) {
      setForm({
        title: notification.title,
        audience: notification.audience,
        date: notification.date,
        status: notification.status,
      });
    }
  }, [notification]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.date) return;
    onSave(form);
  };

  return (
    <FormDialog
      open={!!notification}
      onOpenChange={onClose}
      title="تعديل الإشعار"
      onSubmit={handleSubmit}
      submitLabel="حفظ التعديلات"
    >
      <div className="space-y-2">
        <Label>عنوان الإشعار</Label>
        <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>

      <div className="space-y-2">
        <Label>الفئة المستهدفة</Label>
        <Select value={form.audience} onValueChange={(v) => setForm({ ...form, audience: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AUDIENCES.map((a) => (
              <SelectItem key={a} value={a}>{a}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>تاريخ الإرسال</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
      </div>

      <div className="space-y-2">
        <Label>الحالة</Label>
        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </FormDialog>
  );
}
