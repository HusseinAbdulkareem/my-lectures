import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStageOptions } from "@/hooks/useStageOptions";
import { subjectDefaultValues, subjectValidationRules } from "@/pages/SubjectsPage/schema";

export default function EditSubjectModal({ subject, onClose, onSave, isSubmitting }) {
  const { stages } = useStageOptions();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues: subjectDefaultValues });

  useEffect(() => {
    if (subject) {
      reset({
        name: { ar: subject.name?.ar || "", en: subject.name?.en || "" },
        description: { ar: subject.description?.ar || "", en: subject.description?.en || "" },
        stage: subject.stage?._id || subject.stage || "",
        isActive: subject.isActive,
        isVisible: subject.isVisible,
      });
    }
  }, [subject, reset]);

  const onSubmit = (values) => onSave(values);

  return (
    <FormDialog
      open={!!subject}
      onOpenChange={onClose}
      title="تعديل المادة الدراسية"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="حفظ التعديلات"
      isSubmitting={isSubmitting}
    >
      <div className="space-y-2">
        <Label>اسم المادة (عربي)</Label>
        <Input {...register("name.ar", subjectValidationRules["name.ar"])} />
        {errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>اسم المادة (إنجليزي)</Label>
        <Input {...register("name.en", subjectValidationRules["name.en"])} />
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
          rules={subjectValidationRules.stage}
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
