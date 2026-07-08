import { useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LANGUAGES = ["العربية", "English"];
const TIMEZONES = ["توقيت بغداد (GMT+3)", "توقيت مكة (GMT+3)", "توقيت غرينتش (GMT+0)"];

export default function AccountSettingsSection({ onRequestDeactivate }) {
  const [form, setForm] = useState({
    username: "ahmed.ali",
    language: LANGUAGES[0],
    timezone: TIMEZONES[0],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success("تم حفظ إعدادات الحساب");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>إعدادات الحساب</CardTitle>
          <CardDescription>التفضيلات العامة لحسابك</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>اسم المستخدم</Label>
                <Input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>اللغة</Label>
                <Select value={form.language} onValueChange={(v) => setForm({ ...form, language: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>المنطقة الزمنية</Label>
                <Select value={form.timezone} onValueChange={(v) => setForm({ ...form, timezone: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit">حفظ التغييرات</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">منطقة الخطر</CardTitle>
          <CardDescription>إلغاء تفعيل حسابك سيمنعك من الدخول حتى يتم تفعيله مجدداً</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={onRequestDeactivate}>
            إلغاء تفعيل الحساب
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
