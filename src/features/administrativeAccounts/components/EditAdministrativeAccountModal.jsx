import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import { Skeleton } from "@/components/ui/skeleton";
import AdministrativeAccountFormFields from "./AdministrativeAccountFormFields";
import {
  administrativeAccountEditDefaultValues,
  getAdministrativeAccountEditValues,
  getUpdateAdministrativeAccountPayload,
  validateAdministrativeAccountAssignments,
} from "@/pages/AdministrativeAccountsPage/schema";

export default function EditAdministrativeAccountModal({
  open,
  account,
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
  } = useForm({ defaultValues: administrativeAccountEditDefaultValues });

  useEffect(() => {
    if (account) reset(getAdministrativeAccountEditValues(account));
  }, [account, reset]);

  const onSubmit = (values) => {
    const assignmentsError = validateAdministrativeAccountAssignments(
      values.role,
      values.assignments,
    );
    if (assignmentsError !== true) {
      setError("assignments.root", { type: "validate", message: assignmentsError });
      return;
    }

    onSave(getUpdateAdministrativeAccountPayload(values));
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="تعديل الحساب الإداري"
      onSubmit={handleSubmit(onSubmit)}
      submitLabel="حفظ التغييرات"
      isSubmitting={isSubmitting}
      className="max-w-4xl overflow-hidden"
    >
      {isLoading && !account ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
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
          roleReadOnly
        />
      )}
    </FormDialog>
  );
}
