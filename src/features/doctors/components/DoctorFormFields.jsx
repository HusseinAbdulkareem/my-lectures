import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DoctorAssignmentsField from "./DoctorAssignmentsField";
import { doctorValidationRules } from "@/pages/DoctorsPage/schema";

export default function DoctorFormFields({
  register,
  control,
  errors,
  watch,
  setValue,
  clearErrors,
  stages,
  subjects,
  isLoadingOptions,
  includePassword = false,
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>اسم المدرس</Label>
          <Input placeholder="أدخل اسم المدرس" {...register("name", doctorValidationRules.name)} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label>البريد الإلكتروني</Label>
          <Input
            type="email"
            dir="ltr"
            placeholder="doctor@example.com"
            {...register("email", doctorValidationRules.email)}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
      </div>

      {includePassword && (
        <div className="space-y-2">
          <Label>كلمة المرور</Label>
          <Input
            type="password"
            dir="ltr"
            autoComplete="new-password"
            placeholder="8 أحرف على الأقل"
            {...register("password", doctorValidationRules.password)}
          />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>
      )}

      <DoctorAssignmentsField
        control={control}
        errors={errors}
        watch={watch}
        setValue={setValue}
        clearErrors={clearErrors}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
      />
    </>
  );
}
