import { useEffect, useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function EditUserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({ name: "", email: "", role: "مستخدم", status: "نشط" });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email, role: user.role, status: user.status });
    }
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    onSave(form);
  };

  return (
    <FormDialog
      open={!!user}
      onOpenChange={onClose}
      title="تعديل المستخدم"
      onSubmit={handleSubmit}
      submitLabel="حفظ التعديلات"
    >
      <div className="space-y-2">
        <Label>الاسم</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>البريد الإلكتروني</Label>
        <Input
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

      <div className="space-y-2">
        <Label>الحالة</Label>
        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="نشط">نشط</SelectItem>
            <SelectItem value="غير نشط">غير نشط</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </FormDialog>
  );
}
