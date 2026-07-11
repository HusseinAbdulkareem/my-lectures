import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { quizValidationRules } from "@/pages/QuizzesPage/schema";

export default function QuizFormFields({ register, control, watch, setValue, errors, stages, subjects, lectures }) {
  const relationField = (name, label, options, optional = false) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Controller name={name} control={control} rules={quizValidationRules[name]} render={({ field }) => (
        <Select value={field.value || "none"} onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
          <SelectTrigger><SelectValue placeholder={`اختر ${label}`} /></SelectTrigger>
          <SelectContent>{optional && <SelectItem value="none">بدون محاضرة</SelectItem>}{options.map((option) => <SelectItem key={option._id} value={option._id}>{option.name?.ar || option.title?.ar}</SelectItem>)}</SelectContent>
        </Select>
      )} />
      {errors[name] && <p className="text-xs text-destructive">{errors[name].message}</p>}
    </div>
  );

  const switchField = (name, label) => <div className="flex items-center justify-between rounded-md border border-border p-3"><Label>{label}</Label><Switch checked={watch(name)} onCheckedChange={(value) => setValue(name, value)} /></div>;

  return <>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2"><Label>العنوان (عربي)</Label><Input {...register("title.ar", quizValidationRules["title.ar"])} />{errors.title?.ar && <p className="text-xs text-destructive">{errors.title.ar.message}</p>}</div>
      <div className="space-y-2"><Label>العنوان (إنجليزي)</Label><Input dir="ltr" {...register("title.en", quizValidationRules["title.en"])} />{errors.title?.en && <p className="text-xs text-destructive">{errors.title.en.message}</p>}</div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>الوصف (عربي)</Label><Textarea {...register("description.ar")} /></div><div className="space-y-2"><Label>الوصف (إنجليزي)</Label><Textarea dir="ltr" {...register("description.en")} /></div></div>
    <div className="grid gap-4 sm:grid-cols-3">{relationField("stage", "المرحلة", stages)}{relationField("subject", "المادة", subjects)}{relationField("lecture", "المحاضرة", lectures, true)}</div>
    <div className="grid gap-4 sm:grid-cols-2">
      {[ ["duration", "المدة (دقيقة)"], ["passingScore", "درجة النجاح (%)"], ["totalMarks", "مجموع الدرجات"], ["maxAttempts", "الحد الأقصى للمحاولات"], ["order", "الترتيب"] ].map(([name, label]) => <div key={name} className="space-y-2"><Label>{label}</Label><Input type="number" {...register(name, quizValidationRules[name])} />{errors[name] && <p className="text-xs text-destructive">{errors[name].message}</p>}</div>)}
      <div className="space-y-2"><Label>تاريخ البدء</Label><Input type="datetime-local" {...register("startDate")} /></div>
      <div className="space-y-2"><Label>تاريخ الانتهاء</Label><Input type="datetime-local" {...register("endDate", { validate: (value) => !value || !watch("startDate") || new Date(value) >= new Date(watch("startDate")) || "تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء" })} />{errors.endDate && <p className="text-xs text-destructive">{errors.endDate.message}</p>}</div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      {switchField("randomizeQuestions", "ترتيب الأسئلة عشوائي")}{switchField("randomizeAnswers", "ترتيب الإجابات عشوائي")}{switchField("showResultImmediately", "عرض النتيجة فوراً")}{switchField("showCorrectAnswers", "عرض الإجابات الصحيحة")}{switchField("isPublished", "منشور")}{switchField("isVisible", "ظاهر")}{switchField("isActive", "نشط")}
    </div>
  </>;
}
