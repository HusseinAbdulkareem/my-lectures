import { useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

const NOTIFICATION_OPTIONS = [
  { key: "email", label: "إشعارات البريد الإلكتروني", description: "استلام تحديثات مهمة عبر البريد" },
  { key: "push", label: "الإشعارات الفورية", description: "إشعارات فورية داخل المتصفح" },
  { key: "sms", label: "رسائل SMS", description: "تنبيهات نصية للأحداث الحرجة" },
  { key: "digest", label: "التقرير الأسبوعي", description: "ملخص أسبوعي بالنشاط والإحصائيات" },
];

export default function NotificationSettingsSection() {
  const [preferences, setPreferences] = useState({
    email: true,
    push: true,
    sms: false,
    digest: true,
  });

  const toggle = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    toast.success("تم حفظ إعدادات الإشعارات");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات الإشعارات</CardTitle>
        <CardDescription>تحكم في القنوات التي تصلك من خلالها الإشعارات</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {NOTIFICATION_OPTIONS.map((option) => (
          <div key={option.key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">{option.label}</p>
              <p className="text-xs text-muted-foreground">{option.description}</p>
            </div>
            <Switch
              checked={preferences[option.key]}
              onCheckedChange={() => toggle(option.key)}
            />
          </div>
        ))}

        <Button onClick={handleSave}>حفظ التغييرات</Button>
      </CardContent>
    </Card>
  );
}
