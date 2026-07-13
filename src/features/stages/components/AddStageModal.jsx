import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { stageValidationRules } from "@/pages/StagesPage/schema";

const addStageDefaultValues = {
  name: { ar: "", en: "" },
  isActive: true,
  isVisible: true,
};

export default function AddStageModal({ open, onClose, onAdd, isSubmitting }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: addStageDefaultValues });

  useEffect(() => {
    if (open) reset(addStageDefaultValues);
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
