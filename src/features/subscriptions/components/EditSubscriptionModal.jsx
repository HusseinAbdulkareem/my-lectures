import { useEffect, useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PLANS = ["أساسية", "مميزة", "احترافية"];
const STATUSES = ["نشط", "منتهي", "ملغى"];

export default function EditSubscriptionModal({ subscription, onClose, onSave }) {
  const [form, setForm] = useState({
    studentName: "",
    plan: PLANS[0],
    startDate: "",
    endDate: "",
    status: STATUSES[0],
  });

  useEffect(() => {
    if (subscription) {
      setForm({
        studentName: subscription.studentName,
        plan: subscription.plan,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        status: subscription.status,
      });
    }
  }, [subscription]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.studentName || !form.startDate || !form.endDate) return;
    onSave(form);
  };

  return (
    <FormDialog
      open={!!subscription}
      onOpenChange={onClose}
      title="تعديل الاشتراك"
      onSubmit={handleSubmit}
      submitLabel="حفظ التعديلات"
    >
      <div className="space-y-2">
        <Label>اسم الطالب</Label>
        <Input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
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
        <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
      </div>

      <div className="space-y-2">
        <Label>تاريخ الانتهاء</Label>
        <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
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
