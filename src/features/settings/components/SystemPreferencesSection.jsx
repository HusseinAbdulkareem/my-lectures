import { useState } from "react";
import { toast } from "sonner";
import { Sun, Moon, Laptop } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/layout/theme-provider";

const THEME_OPTIONS = [
  { value: "light", label: "فاتح", icon: Sun },
  { value: "dark", label: "داكن", icon: Moon },
  { value: "system", label: "النظام", icon: Laptop },
];

const PAGE_SIZES = ["5", "10", "20", "50"];
const DATE_FORMATS = ["yyyy-mm-dd", "dd-mm-yyyy"];
const DENSITIES = ["مريحة", "مضغوطة"];

export default function SystemPreferencesSection({ onRequestPreview, onRequestReset }) {
  const { theme, setTheme } = useTheme();
  const [preferences, setPreferences] = useState({
    pageSize: PAGE_SIZES[1],
    dateFormat: DATE_FORMATS[0],
    density: DENSITIES[0],
  });

  const handleSave = () => {
    toast.success("تم حفظ إعدادات النظام");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>تفضيلات النظام</CardTitle>
        <CardDescription>تخصيص شكل وسلوك لوحة التحكم</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>المظهر</Label>
          <div className="flex gap-2">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                type="button"
                variant={theme === value ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme(value)}
              >
                {Icon && <Icon className="h-4 w-4 ml-2" />}
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>حجم الصفحة الافتراضي</Label>
            <Select
              value={preferences.pageSize}
              onValueChange={(v) => setPreferences({ ...preferences, pageSize: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>تنسيق التاريخ</Label>
            <Select
              value={preferences.dateFormat}
              onValueChange={(v) => setPreferences({ ...preferences, dateFormat: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_FORMATS.map((f) => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>كثافة الجدول</Label>
            <Select
              value={preferences.density}
              onValueChange={(v) => setPreferences({ ...preferences, density: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DENSITIES.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button onClick={handleSave}>حفظ التغييرات</Button>
          <Button type="button" variant="outline" onClick={onRequestPreview}>
            معاينة المظهر
          </Button>
          <Button type="button" variant="ghost" onClick={onRequestReset}>
            استعادة الإعدادات الافتراضية
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
