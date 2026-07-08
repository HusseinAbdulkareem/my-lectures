import { useEffect, useState } from "react";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SUBJECTS = ["الرياضيات", "الفيزياء", "الكيمياء", "الأحياء", "البرمجة"];
const STATUSES = ["منشور", "مسودة"];

export default function EditQuizModal({ quiz, onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    subject: SUBJECTS[0],
    questionsCount: "",
    duration: "",
    status: STATUSES[0],
  });

  useEffect(() => {
    if (quiz) {
      setForm({
        title: quiz.title,
        subject: quiz.subject,
        questionsCount: quiz.questionsCount,
        duration: quiz.duration,
        status: quiz.status,
      });
    }
  }, [quiz]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title) return;
    onSave({
      ...form,
      questionsCount: Number(form.questionsCount) || 0,
      duration: Number(form.duration) || 0,
    });
  };

  return (
    <FormDialog
      open={!!quiz}
      onOpenChange={onClose}
      title="تعديل الاختبار"
      onSubmit={handleSubmit}
      submitLabel="حفظ التعديلات"
    >
      <div className="space-y-2">
        <Label>عنوان الاختبار</Label>
        <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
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
        <Label>عدد الأسئلة</Label>
        <Input
          type="number"
          min="0"
          value={form.questionsCount}
          onChange={(e) => setForm({ ...form, questionsCount: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>المدة (دقيقة)</Label>
        <Input
          type="number"
          min="0"
          value={form.duration}
          onChange={(e) => setForm({ ...form, duration: e.target.value })}
        />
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
