import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Skeleton } from "@/components/ui/skeleton";
import DoctorFormFields from "./DoctorFormFields";
import {
  doctorEditDefaultValues,
  getDoctorEditValues,
  getUpdateDoctorPayload,
  validateDoctorAssignments,
} from "@/pages/DoctorsPage/schema";

export default function EditDoctorModal({
  open,
  doctor,
  onClose,
  onSave,
  isLoading,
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
  } = useForm({ defaultValues: doctorEditDefaultValues });

  useEffect(() => {
    if (doctor) reset(getDoctorEditValues(doctor));
  }, [doctor, reset]);

  const onSubmit = (values) => {
    const assignmentsError = validateDoctorAssignments(values.assignments);
    if (assignmentsError !== true) {
      setError("assignments.root", { type: "validate", message: assignmentsError });
      return;
    }

    onSave(getUpdateDoctorPayload(values));
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="تعديل بيانات المدرس"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="حفظ التعديلات"
      isSubmitting={isSubmitting || isLoading}
      className="max-w-4xl overflow-hidden"
    >
      {isLoading && !doctor ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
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
        />
      )}
    </FormDialog>
  );
}
