import { useEffect, useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUSES = ["نشط", "غير نشط"];

export default function EditStageModal({ stage, onClose, onSave }) {
  const [form, setForm] = useState({ name: "", status: STATUSES[0] });

  useEffect(() => {
    if (stage) setForm({ name: stage.name, status: stage.status });
  }, [stage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) return;
    onSave(form);
  };

  return (
    <FormDialog
      open={!!stage}
      onOpenChange={onClose}
      title="تعديل المرحلة الدراسية"
      onSubmit={handleSubmit}
      submitLabel="حفظ التعديلات"
    >
      <div className="space-y-2">
        <Label>اسم المرحلة</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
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
