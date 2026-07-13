import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TeachingAssignmentSelect from "@/components/TeachingAssignmentSelect";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  uploadDefaultValues,
  uploadValidationRules,
} from "@/pages/UploadsPage/schema";

export default function AddUploadModal({
  open,
  onClose,
  onUpload,
  isSubmitting,
  assignments,
  isLoadingAssignments,
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: uploadDefaultValues });

  useEffect(() => {
    if (open) reset(uploadDefaultValues);
  }, [open, reset]);

  return (
    <FormDialog
      open={open}
      onOpenChange={onClose}
      title="رفع ملف"
      onSubmit={handleSubmit(({ assignmentId, file }) =>
        onUpload({ assignmentId, file: file[0] }),
      )}
      submitLabel="رفع الملف"
      isSubmitting={isSubmitting}
    >
      <Controller
        name="assignmentId"
        control={control}
        rules={uploadValidationRules.assignmentId}
        render={({ field }) => (
          <TeachingAssignmentSelect
            value={field.value}
            onValueChange={field.onChange}
            assignments={assignments}
            disabled={isLoadingAssignments}
            error={errors.assignmentId?.message}
          />
        )}
      />

      <div className="space-y-2">
        <Label htmlFor="upload-file">الملف</Label>
        <Input
          id="upload-file"
          type="file"
          {...register("file", uploadValidationRules.file)}
        />
        {errors.file && <p className="text-xs text-destructive">{errors.file.message}</p>}
      </div>
    </FormDialog>
  );
}
