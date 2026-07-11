import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useSubjectOptions } from "@/hooks/useSubjectOptions";
import { doctorDefaultValues, doctorValidationRules } from "@/pages/DoctorsPage/schema";

export default function EditDoctorModal({ doctor, onClose, onSave, isSubmitting }) {
  const { subjects } = useSubjectOptions();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues: doctorDefaultValues });

  useEffect(() => {
    if (doctor) {
      reset({
        name: { ar: doctor.name?.ar || "", en: doctor.name?.en || "" },
        description: { ar: doctor.description?.ar || "", en: doctor.description?.en || "" },
        subjects: (doctor.subjects || []).map((s) => (typeof s === "string" ? s : s._id)),
        isActive: doctor.isActive,
        isVisible: doctor.isVisible,
      });
    }
  }, [doctor, reset]);

  const onSubmit = (values) => onSave(values);

  return (
    <FormDialog
      open={!!doctor}
      onOpenChange={onClose}
      title="تعديل بيانات المدرس"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="حفظ التعديلات"
      isSubmitting={isSubmitting}
    >
      <div className="space-y-2">
        <Label>الاسم (عربي)</Label>
        <Input {...register("name.ar", doctorValidationRules["name.ar"])} />
        {errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>الاسم (إنجليزي)</Label>
        <Input {...register("name.en", doctorValidationRules["name.en"])} />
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
        <Label>المواد الدراسية</Label>
        <Controller
          name="subjects"
          control={control}
          render={({ field }) => (
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border border-border p-3">
              {subjects.length === 0 && (
                <p className="text-xs text-muted-foreground">لا توجد مواد دراسية بعد</p>
              )}
              {subjects.map((subject) => {
                const checked = field.value.includes(subject._id);
                return (
                  <div key={subject._id} className="flex items-center justify-between">
                    <span className="text-sm">{subject.name?.ar}</span>
                    <Switch
                      checked={checked}
                      onCheckedChange={(v) =>
                        field.onChange(
                          v
                            ? [...field.value, subject._id]
                            : field.value.filter((id) => id !== subject._id),
                        )
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}
        />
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
