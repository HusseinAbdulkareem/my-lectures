import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SPECIALIZATIONS = ["الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "البرمجة"];

export default function AddDoctorModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", specialization: SPECIALIZATIONS[0] });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    onAdd(form);
    setForm({ name: "", email: "", phone: "", specialization: SPECIALIZATIONS[0] });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة مدرس جديد" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>الاسم</Label>
        <Input
          placeholder="أدخل الاسم"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>البريد الإلكتروني</Label>
        <Input
          placeholder="أدخل البريد"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>الهاتف</Label>
        <Input
          placeholder="أدخل رقم الهاتف"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>التخصص</Label>
        <Select value={form.specialization} onValueChange={(v) => setForm({ ...form, specialization: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SPECIALIZATIONS.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </FormDialog>
  );
}
