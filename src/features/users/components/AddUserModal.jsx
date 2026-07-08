import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AddUserModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", email: "", role: "مستخدم" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    onAdd(form);
    setForm({ name: "", email: "", role: "مستخدم" });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة مستخدم جديد" onSubmit={handleSubmit} submitLabel="إضافة">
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
        <Label>الصلاحية</Label>
        <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="مدير">مدير</SelectItem>
            <SelectItem value="محلل">محلل</SelectItem>
            <SelectItem value="مستخدم">مستخدم</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </FormDialog>
  );
}
