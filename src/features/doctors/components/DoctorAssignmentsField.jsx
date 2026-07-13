import { Controller, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  doctorValidationRules,
  emptyDoctorAssignment,
} from "@/pages/DoctorsPage/schema";

const getId = (value) => (typeof value === "string" ? value : value?._id || "");

export default function DoctorAssignmentsField({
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
      <div>
        <Label>التكليفات الدراسية</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          اختر المرحلة والمادة لكل تكليف يملكه المدرس.
        </p>
      </div>

      <div className="space-y-3">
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
                  rules={doctorValidationRules.assignmentStage}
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
                  rules={doctorValidationRules.assignmentSubject}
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
                      append({ ...emptyDoctorAssignment });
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
      </div>

      {errors.assignments?.root && (
        <p className="text-xs text-destructive">{errors.assignments.root.message}</p>
      )}
    </div>
  );
}
