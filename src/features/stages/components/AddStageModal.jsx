import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AddStageModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ name: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return;
    onAdd(form);
    setForm({ name: "" });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة مرحلة دراسية" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>اسم المرحلة</Label>
        <Input
          placeholder="مثال: المرحلة الأولى"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
    </FormDialog>
  );
}
