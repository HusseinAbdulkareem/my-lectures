import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import AdministrativeAccountFormFields from "./AdministrativeAccountFormFields";
import {
  administrativeAccountCreateDefaultValues,
  getCreateAdministrativeAccountPayload,
  validateAdministrativeAccountAssignments,
} from "@/pages/AdministrativeAccountsPage/schema";

export default function AddAdministrativeAccountModal({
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
  } = useForm({ defaultValues: administrativeAccountCreateDefaultValues });

  useEffect(() => {
    if (open) reset(administrativeAccountCreateDefaultValues);
  }, [open, reset]);

  const onSubmit = (values) => {
    const assignmentsError = validateAdministrativeAccountAssignments(
      values.role,
      values.assignments,
    );
    if (assignmentsError !== true) {
      setError("assignments.root", { type: "validate", message: assignmentsError });
      return;
    }

    onAdd(getCreateAdministrativeAccountPayload(values));
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="إضافة حساب إداري"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="إضافة الحساب"
      isSubmitting={isSubmitting}
      className="max-w-4xl overflow-hidden"
    >
      <AdministrativeAccountFormFields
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
