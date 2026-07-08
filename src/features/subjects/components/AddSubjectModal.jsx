import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STAGES = ["المرحلة الأولى", "المرحلة الثانية", "المرحلة الثالثة", "المرحلة الرابعة"];
const DOCTORS = ["د. أحمد سالم", "د. منى طارق", "د. كريم عادل", "د. هبة نبيل"];

export default function AddSubjectModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", stage: STAGES[0], doctor: DOCTORS[0] });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return;
    onAdd(form);
    setForm({ name: "", stage: STAGES[0], doctor: DOCTORS[0] });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة مادة دراسية" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>اسم المادة</Label>
        <Input
          placeholder="أدخل اسم المادة"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>المرحلة</Label>
        <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>المدرس</Label>
        <Select value={form.doctor} onValueChange={(v) => setForm({ ...form, doctor: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DOCTORS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </FormDialog>
  );
}
