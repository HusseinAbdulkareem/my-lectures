import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TeachingAssignmentSelect from "@/components/TeachingAssignmentSelect";
import { quizValidationRules } from "@/pages/QuizzesPage/schema";

export default function QuizFormFields({ register, control, watch, setValue, errors, assignments, isLoadingAssignments, getLecturesForAssignment }) {
  const assignmentId = watch("assignmentId");
  const lectures = getLecturesForAssignment(assignmentId);
  const lectureField = (
    <div className="space-y-2">
      <Label>المحاضرة</Label>
      <Controller name="lecture" control={control} rules={quizValidationRules.lecture} render={({ field }) => (
        <Select value={field.value || ""} onValueChange={field.onChange} disabled={!assignmentId}>
          <SelectTrigger><SelectValue placeholder="اختر المحاضرة" /></SelectTrigger>
          <SelectContent>{lectures.map((option) => <SelectItem key={option._id} value={option._id}>{option.title?.ar || option.title?.en}</SelectItem>)}</SelectContent>
        </Select>
      )} />
      {errors.lecture && <p className="text-xs text-destructive">{errors.lecture.message}</p>}
    </div>
  );

  const switchField = (name, label) => <div className="flex items-center justify-between rounded-md border border-border p-3"><Label>{label}</Label><Switch checked={watch(name)} onCheckedChange={(value) => setValue(name, value)} /></div>;

  return <>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2"><Label>العنوان (عربي)</Label><Input {...register("title.ar", quizValidationRules["title.ar"])} />{errors.title?.ar && <p className="text-xs text-destructive">{errors.title.ar.message}</p>}</div>
      <div className="space-y-2"><Label>العنوان (إنجليزي)</Label><Input dir="ltr" {...register("title.en", quizValidationRules["title.en"])} />{errors.title?.en && <p className="text-xs text-destructive">{errors.title.en.message}</p>}</div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>الوصف (عربي)</Label><Textarea {...register("description.ar")} /></div><div className="space-y-2"><Label>الوصف (إنجليزي)</Label><Textarea dir="ltr" {...register("description.en")} /></div></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Controller
        name="assignmentId"
        control={control}
        rules={quizValidationRules.assignmentId}
        render={({ field }) => (
          <TeachingAssignmentSelect
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value);
              setValue("lecture", "", { shouldDirty: true, shouldValidate: true });
            }}
            assignments={assignments}
            disabled={isLoadingAssignments}
            error={errors.assignmentId?.message}
          />
        )}
      />
      {lectureField}
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      {[ ["duration", "المدة (دقيقة)"], ["passingScore", "درجة النجاح (%)"], ["totalMarks", "مجموع الدرجات"], ["maxAttempts", "الحد الأقصى للمحاولات"], ["order", "الترتيب"] ].map(([name, label]) => <div key={name} className="space-y-2"><Label>{label}</Label><Input type="number" {...register(name, quizValidationRules[name])} />{errors[name] && <p className="text-xs text-destructive">{errors[name].message}</p>}</div>)}
      <div className="space-y-2"><Label>تاريخ البدء</Label><Input type="datetime-local" {...register("startDate")} /></div>
      <div className="space-y-2"><Label>تاريخ الانتهاء</Label><Input type="datetime-local" {...register("endDate", { validate: (value) => !value || !watch("startDate") || new Date(value) >= new Date(watch("startDate")) || "تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء" })} />{errors.endDate && <p className="text-xs text-destructive">{errors.endDate.message}</p>}</div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {switchField("randomizeQuestions", "ترتيب الأسئلة عشوائي")}{switchField("randomizeAnswers", "ترتيب الإجابات عشوائي")}{switchField("showResultImmediately", "عرض النتيجة فوراً")}{switchField("showCorrectAnswers", "عرض الإجابات الصحيحة")}{switchField("isPublished", "منشور")}
    </div>
  </>;
}
