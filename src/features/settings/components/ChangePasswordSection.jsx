import { useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const INITIAL_FORM = { current: "", next: "", confirm: "" };

export default function ChangePasswordSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.current || !form.next || !form.confirm) {
      setError("يرجى تعبئة جميع الحقول");
      return;
    }
    if (form.next !== form.confirm) {
      setError("كلمتا المرور الجديدتان غير متطابقتين");
      return;
    }

    setError("");
    toast.success("تم تغيير كلمة المرور بنجاح");
    setForm(INITIAL_FORM);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>تغيير كلمة المرور</CardTitle>
        <CardDescription>يفضل استخدام كلمة مرور قوية لم تُستخدم من قبل</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="max-w-sm space-y-4">
          <div className="space-y-2">
            <Label>كلمة المرور الحالية</Label>
            <Input
              type="password"
              value={form.current}
              onChange={(e) => setForm({ ...form, current: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>كلمة المرور الجديدة</Label>
            <Input
              type="password"
              value={form.next}
              onChange={(e) => setForm({ ...form, next: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>تأكيد كلمة المرور الجديدة</Label>
            <Input
              type="password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit">تحديث كلمة المرور</Button>
        </form>
      </CardContent>
    </Card>
  );
}
