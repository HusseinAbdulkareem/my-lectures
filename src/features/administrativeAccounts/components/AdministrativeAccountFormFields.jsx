import { Controller, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ACCOUNT_ROLES,
  administrativeAccountValidationRules,
  emptyAdministrativeAssignment,
} from "@/pages/AdministrativeAccountsPage/schema";

const getId = (value) => (typeof value === "string" ? value : value?._id || "");

function AssignmentsFields({
  control,
  errors,
  watch,
  setValue,
  clearErrors,
  stages,
  subjects,
  isLoadingOptions,
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "assignments" });
  const clearAssignmentError = () => clearErrors("assignments.root");

  return (
    <div className="space-y-3">
      <Label>التكليفات التدريسية</Label>

      {fields.map((field, index) => {
        const selectedStage = watch(`assignments.${index}.stage`);
        const availableSubjects = selectedStage
          ? subjects.filter((subject) => getId(subject.stage) === selectedStage)
          : [];

        return (
          <div
            key={field.id}
            className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[1fr_1fr_auto] md:items-end"
          >
            <div className="space-y-2">
              <Label>المرحلة</Label>
              <Controller
                name={`assignments.${index}.stage`}
                control={control}
                rules={administrativeAccountValidationRules.assignmentStage}
                render={({ field: stageField }) => (
                  <Select
                    value={stageField.value}
                    onValueChange={(value) => {
                      stageField.onChange(value);
                      setValue(`assignments.${index}.subject`, "", {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      clearAssignmentError();
                    }}
                    disabled={isLoadingOptions}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المرحلة" />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((stage) => (
                        <SelectItem key={stage._id} value={stage._id}>
                          {stage.name?.ar || stage.name?.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.assignments?.[index]?.stage && (
                <p className="text-xs text-destructive">
                  {errors.assignments[index].stage.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>المادة</Label>
              <Controller
                name={`assignments.${index}.subject`}
                control={control}
                rules={administrativeAccountValidationRules.assignmentSubject}
                render={({ field: subjectField }) => (
                  <Select
                    value={subjectField.value}
                    onValueChange={(value) => {
                      subjectField.onChange(value);
                      clearAssignmentError();
                    }}
                    disabled={!selectedStage || isLoadingOptions}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={selectedStage ? "اختر المادة" : "اختر المرحلة أولاً"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSubjects.map((subject) => (
                        <SelectItem key={subject._id} value={subject._id}>
                          {subject.name?.ar || subject.name?.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.assignments?.[index]?.subject && (
                <p className="text-xs text-destructive">
                  {errors.assignments[index].subject.message}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              {index === fields.length - 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="إضافة تكليف"
                  aria-label="إضافة تكليف"
                  onClick={() => {
                    append({ ...emptyAdministrativeAssignment });
                    clearAssignmentError();
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              )}
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="حذف التكليف"
                  aria-label="حذف التكليف"
                  onClick={() => {
                    remove(index);
                    clearAssignmentError();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>
          </div>
        );
      })}

      {errors.assignments?.root && (
        <p className="text-xs text-destructive">{errors.assignments.root.message}</p>
      )}
    </div>
  );
}

export default function AdministrativeAccountFormFields({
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
  roleReadOnly = false,
}) {
  const role = watch("role");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>الاسم</Label>
          <Input
            placeholder="أدخل الاسم الكامل"
            {...register("name", administrativeAccountValidationRules.name)}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label>البريد الإلكتروني</Label>
          <Input
            type="email"
            dir="ltr"
            placeholder="account@example.com"
            {...register("email", administrativeAccountValidationRules.email)}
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
            {...register("password", administrativeAccountValidationRules.password)}
          />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label>نوع الحساب</Label>
        <Controller
          name="role"
          control={control}
          rules={administrativeAccountValidationRules.role}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                clearErrors("assignments.root");
                setValue(
                  "assignments",
                  value === ACCOUNT_ROLES.DOCTOR ? [{ ...emptyAdministrativeAssignment }] : [],
                  { shouldDirty: true },
                );
              }}
              disabled={roleReadOnly}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع الحساب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ACCOUNT_ROLES.ADMIN}>إدمن</SelectItem>
                <SelectItem value={ACCOUNT_ROLES.DOCTOR}>دكتور</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {roleReadOnly && (
          <p className="text-xs text-muted-foreground">لا يمكن تغيير نوع الحساب بعد إنشائه.</p>
        )}
        {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
      </div>

      {role === ACCOUNT_ROLES.DOCTOR && (
        <AssignmentsFields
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
    </>
  );
}
