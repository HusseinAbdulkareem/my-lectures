import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SUBJECTS = ["الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "البرمجة"];
const DOCTORS = ["د. أحمد سالم", "د. منى طارق", "د. كريم عادل", "د. هبة نبيل"];

export default function AddLectureModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ title: "", subject: SUBJECTS[0], doctor: DOCTORS[0], date: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.date) return;
    onAdd(form);
    setForm({ title: "", subject: SUBJECTS[0], doctor: DOCTORS[0], date: "" });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة محاضرة جديدة" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>عنوان المحاضرة</Label>
        <Input
          placeholder="أدخل عنوان المحاضرة"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>المادة</Label>
        <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUBJECTS.map((s) => (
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

      <div className="space-y-2">
        <Label>التاريخ</Label>
        <Input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
      </div>
    </FormDialog>
  );
}
