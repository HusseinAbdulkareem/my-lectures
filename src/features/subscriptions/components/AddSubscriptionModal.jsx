import { useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PLANS = ["أساسية", "مميزة", "احترافية"];

export default function AddSubscriptionModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ studentName: "", plan: PLANS[0], startDate: "", endDate: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.studentName || !form.startDate || !form.endDate) return;
    onAdd(form);
    setForm({ studentName: "", plan: PLANS[0], startDate: "", endDate: "" });
  };

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة اشتراك جديد" onSubmit={handleSubmit} submitLabel="إضافة">
      <div className="space-y-2">
        <Label>اسم الطالب</Label>
        <Input
          placeholder="أدخل اسم الطالب"
          value={form.studentName}
          onChange={(e) => setForm({ ...form, studentName: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>الباقة</Label>
        <Select value={form.plan} onValueChange={(v) => setForm({ ...form, plan: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLANS.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>تاريخ البدء</Label>
        <Input
          type="date"
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>تاريخ الانتهاء</Label>
        <Input
          type="date"
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
        />
      </div>
    </FormDialog>
  );
}
