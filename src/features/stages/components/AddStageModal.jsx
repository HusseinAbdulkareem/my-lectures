import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { stageDefaultValues, stageValidationRules } from "@/pages/StagesPage/schema";

export default function AddStageModal({ open, onClose, onAdd, isSubmitting }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: stageDefaultValues });

  useEffect(() => {
    if (open) reset(stageDefaultValues);
  }, [open, reset]);

  const onSubmit = (values) => onAdd(values);

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="إضافة مرحلة دراسية"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="إضافة"
      isSubmitting={isSubmitting}
    >
      <div className="space-y-2">
        <Label>اسم المرحلة (عربي)</Label>
        <Input placeholder="مثال: المرحلة الأولى" {...register("name.ar", stageValidationRules["name.ar"])} />
        {errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>اسم المرحلة (إنجليزي)</Label>
        <Input placeholder="e.g. Stage One" {...register("name.en", stageValidationRules["name.en"])} />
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
        <Label>الترتيب</Label>
        <Input type="number" {...register("order", stageValidationRules.order)} />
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
