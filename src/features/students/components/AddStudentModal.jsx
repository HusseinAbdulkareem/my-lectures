import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStageOptions } from "@/hooks/useStageOptions";
import { studentAddDefaultValues, studentValidationRules } from "@/pages/StudentsPage/schema";

export default function AddStudentModal({ open, onClose, onAdd, isSubmitting }) {
  const { stages } = useStageOptions();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues: studentAddDefaultValues });

  useEffect(() => {
    if (open) reset(studentAddDefaultValues);
  }, [open, reset]);

  const onSubmit = (values) => onAdd(values);

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="إضافة طالب جديد"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="إضافة"
      isSubmitting={isSubmitting}
    >
      <div className="rounded-md border border-border p-3">
        <p className="mb-3 text-sm font-semibold text-foreground">بيانات حساب الدخول</p>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>اسم المستخدم</Label>
            <Input placeholder="أدخل اسم المستخدم" {...register("accountName", studentValidationRules.accountName)} />
            {errors.accountName && <p className="text-xs text-destructive">{errors.accountName.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>البريد الإلكتروني</Label>
            <Input type="email" placeholder="example@mail.com" {...register("email", studentValidationRules.email)} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>كلمة المرور</Label>
            <Input type="password" placeholder="8 أحرف على الأقل" {...register("password", studentValidationRules.password)} />
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>اسم الطالب (عربي)</Label>
        <Input placeholder="أدخل الاسم" {...register("name.ar", studentValidationRules["name.ar"])} />
        {errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>اسم الطالب (إنجليزي)</Label>
        <Input placeholder="Full name" {...register("name.en", studentValidationRules["name.en"])} />
        {errors.name?.en && <p className="text-xs text-destructive">{errors.name.en.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>الوصف (عربي)</Label>
        <Textarea {...register("description.ar")} />
      </div>

      <div className="space-y-2">
        <Label>الوصف (إنجليزي)</Label>
        <Textarea {...register("description.en")} />
      </div>

      <div className="space-y-2">
        <Label>المرحلة</Label>
        <Controller
          name="stage"
          control={control}
          rules={studentValidationRules.stage}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder="اختر المرحلة" />
              </SelectTrigger>
              <SelectContent>
                {stages.map((s) => (
                  <SelectItem key={s._id} value={s._id}>{s.name?.ar}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.stage && <p className="text-xs text-destructive">{errors.stage.message}</p>}
      </div>

      <div className="flex items-center justify-between">
        <Label>نشط</Label>
        <Switch checked={watch("isActive")} onCheckedChange={(v) => setValue("isActive", v)} />
      </div>

      <div className="flex items-center justify-between">
        <Label>ظاهر</Label>
        <Switch checked={watch("isVisible")} onCheckedChange={(v) => setValue("isVisible", v)} />
      </div>
    </FormDialog>
  );
}
