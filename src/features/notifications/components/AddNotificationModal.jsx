import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const AUDIENCES = ["جميع المستخدمين", "الطلاب", "المدرسون"];

export default function AddNotificationModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ title: "", audience: AUDIENCES[0], date: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.date) return;
    onAdd(form);
    setForm({ title: "", audience: AUDIENCES[0], date: "" });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة إشعار جديد" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>عنوان الإشعار</Label>
        <Input
          placeholder="أدخل عنوان الإشعار"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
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
        <Input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
      </div>
    </FormDialog>
  );
}
