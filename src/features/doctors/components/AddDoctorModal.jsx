import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import DoctorFormFields from "./DoctorFormFields";
import {
  doctorCreateDefaultValues,
  getCreateDoctorPayload,
  validateDoctorAssignments,
} from "@/pages/DoctorsPage/schema";

export default function AddDoctorModal({
  open,
  onClose,
  onAdd,
  isSubmitting,
  stages,
  subjects,
  isLoadingOptions,
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({ defaultValues: doctorCreateDefaultValues });

  useEffect(() => {
    if (open) reset(doctorCreateDefaultValues);
  }, [open, reset]);

  const onSubmit = (values) => {
    const assignmentsError = validateDoctorAssignments(values.assignments);
    if (assignmentsError !== true) {
      setError("assignments.root", { type: "validate", message: assignmentsError });
      return;
    }

    onAdd(getCreateDoctorPayload(values));
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="إضافة مدرس جديد"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="إضافة المدرس"
      isSubmitting={isSubmitting}
      className="max-w-4xl overflow-hidden"
    >
      <DoctorFormFields
        register={register}
        control={control}
        errors={errors}
        watch={watch}
        setValue={setValue}
        clearErrors={clearErrors}
        stages={stages}
        subjects={subjects}
        isLoadingOptions={isLoadingOptions}
        includePassword
      />
    </FormDialog>
  );
}
