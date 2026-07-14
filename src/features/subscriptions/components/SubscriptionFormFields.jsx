import { Controller, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { featureDefaultValue, subscriptionValidationRules } from "@/pages/SubscriptionsPage/schema";

export default function SubscriptionFormFields({ register, control, watch, setValue, errors, onUploadImage, getImageLabel, isUploadingImage }) {
  const { fields, append, remove } = useFieldArray({ control, name: "features" });
  const toggle = (name, label) => <div className="flex items-center justify-between rounded-md border border-border p-3"><Label>{label}</Label><Switch checked={watch(name)} onCheckedChange={(value) => setValue(name, value)} /></div>;
  return <>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>الاسم (عربي)</Label><Input {...register("name.ar", subscriptionValidationRules["name.ar"])} />{errors.name?.ar && <p className="text-xs text-destructive">{errors.name.ar.message}</p>}</div><div className="space-y-2"><Label>الاسم (إنجليزي)</Label><Input dir="ltr" {...register("name.en", subscriptionValidationRules["name.en"])} />{errors.name?.en && <p className="text-xs text-destructive">{errors.name.en.message}</p>}</div></div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>الوصف (عربي)</Label><Textarea {...register("description.ar")} /></div><div className="space-y-2"><Label>الوصف (إنجليزي)</Label><Textarea dir="ltr" {...register("description.en")} /></div></div>
    <div className="grid gap-4 sm:grid-cols-2">{[["price", "السعر", "number"], ["currency", "العملة", "text"], ["durationInDays", "المدة بالأيام", "number"], ["displayOrder", "ترتيب العرض", "number"], ["color", "اللون", "text"], ["badge", "الشارة", "text"]].map(([name, label, type]) => <div key={name} className="space-y-2"><Label>{label}</Label><Input type={type} {...register(name, subscriptionValidationRules[name])} />{errors[name] && <p className="text-xs text-destructive">{errors[name].message}</p>}</div>)}</div>
    <div className="space-y-3"><div className="flex items-center justify-between"><Label>المميزات</Label><Button type="button" size="sm" variant="outline" onClick={() => append(featureDefaultValue)}><Plus className="h-4 w-4" />إضافة ميزة</Button></div>{fields.map((field, index) => <div key={field.id} className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-[1fr_1fr_auto]"><Input placeholder="الميزة بالعربية" {...register(`features.${index}.ar`, { required: "النص العربي مطلوب" })} /><Input dir="ltr" placeholder="English feature" {...register(`features.${index}.en`, { required: "النص الإنجليزي مطلوب" })} /><Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>{errors.features?.[index]?.ar && <p className="text-xs text-destructive">{errors.features[index].ar.message}</p>}{errors.features?.[index]?.en && <p className="text-xs text-destructive">{errors.features[index].en.message}</p>}</div>)}</div>
    <div className="grid gap-3 sm:grid-cols-3">{toggle("isRecommended", "موصى به")}{toggle("isVisible", "ظاهر")}{toggle("isActive", "نشط")}</div>
    <Controller name="image" control={control} render={({ field }) => <div className="space-y-2"><Label>صورة الاشتراك</Label><Input type="file" accept="image/*" disabled={isUploadingImage} onChange={(event) => onUploadImage(event.target.files?.[0], field.onChange, field.value)} />{field.value && <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{getImageLabel(field.value)}</span><button type="button" className="text-destructive" onClick={() => field.onChange(null)}>إزالة</button></div>}</div>} />
  </>;
}
