import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStageOptions } from "@/hooks/useStageOptions";
import { studentEditDefaultValues, studentValidationRules } from "@/pages/StudentsPage/schema";

export default function EditStudentModal({ student, onClose, onSave, isSubmitting }) {
  const { stages } = useStageOptions();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues: studentEditDefaultValues });

  useEffect(() => {
    if (student) {
      reset({
        name: { ar: student.name?.ar || "", en: student.name?.en || "" },
        description: { ar: student.description?.ar || "", en: student.description?.en || "" },
        stage: student.stage?._id || student.stage || "",
        isActive: student.isActive,
        isVisible: student.isVisible,
      });
    }
  }, [student, reset]);

  const onSubmit = (values) => onSave(values);

  return (
    <FormDialog
      open={!!student}
      onOpenChange={onClose}
      title="تعديل بيانات الطالب"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="حفظ التعديلات"
      isSubmitting={isSubmitting}
    >
      <div className="space-y-2">
        <Label>اسم الطالب (عربي)</Label>
        <Input {...register("name.ar", studentValidationRules["name.ar"])} />
        {errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>اسم الطالب (إنجليزي)</Label>
        <Input {...register("name.en", studentValidationRules["name.en"])} />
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
