import { Controller } from "react-hook-form";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Error from "@/components/ui-states/Error";
import {
  APPLICATION_FIELDS,
  MOBILE_FIELDS,
  MOBILE_TOGGLES,
  FEATURE_FLAGS,
  GENERAL_TEXT_FIELDS,
  GENERAL_TOGGLES,
  LANGUAGE_OPTIONS,
  MEDIA_FIELDS,
  settingsValidationRules,
} from "@/pages/SettingsPage/schema";

function TextField({ field, register, errors, disabled }) {
  const rules = settingsValidationRules[field.key];
  const Component = field.type === "textarea" ? Textarea : Input;

  return (
    <div className="space-y-2">
      <Label>{field.label}</Label>
      <Component type={field.type !== "textarea" ? field.type : undefined} disabled={disabled} {...register(field.key, rules)} />
      {errors[field.key] && <p className="text-xs text-destructive">{errors[field.key].message}</p>}
    </div>
  );
}

function ToggleField({ field, control, disabled }) {
  return (
    <Controller
      name={field.key}
      control={control}
      render={({ field: { value, onChange } }) => (
        <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
          <div>
            <p className="text-sm font-medium">{field.label}</p>
            {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
          </div>
          <Switch checked={value} onCheckedChange={onChange} disabled={disabled} />
        </div>
      )}
    />
  );
}

function FileField({ field, control, disabled, isUploading, onUpload, onRemove }) {
  return (
    <Controller
      name={field.key}
      control={control}
      render={({ field: { value } }) => (
        <div className="space-y-2">
          <Label>{field.label}</Label>
          <Input
            type="file"
            accept="image/*"
            disabled={disabled || isUploading}
            onChange={(event) => onUpload(field.key, event.target.files?.[0])}
          />
          {value && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{value.originalName || "ملف مرفوع"}</span>
              {!disabled && (
                <button type="button" className="text-destructive" onClick={() => onRemove(field.key)}>
                  إزالة
                </button>
              )}
            </div>
          )}
        </div>
      )}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-64" />
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((__, j) => (
              <div key={j} className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ApplicationSettingsSection({
  isLoading,
  isError,
  error,
  onRetry,
  isEmpty,
  canEdit,
  register,
  control,
  errors,
  isDirty,
  isSubmitting,
  onSubmit,
  uploadFile,
  removeFile,
  uploadState,
}) {
  if (isLoading) return <FormSkeleton />;
  if (isError) return <Error message={error?.message} onRetry={onRetry} />;
  if (isEmpty) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          لا توجد إعدادات بعد.
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {!canEdit && (
        <div className="rounded-md border border-border bg-muted p-3 text-xs text-muted-foreground">
          لديك صلاحية عرض إعدادات التطبيق فقط. التعديل متاح للإدمن فقط.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>التطبيق</CardTitle>
          <CardDescription>الهوية الأساسية للتطبيق</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {APPLICATION_FIELDS.map((field) => (
            <div key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
              <TextField field={field} register={register} errors={errors} disabled={!canEdit} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>تطبيق الجوال</CardTitle>
          <CardDescription>إصدار التطبيق ووضع الصيانة</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {MOBILE_FIELDS.map((field) => (
              <div key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
                <TextField field={field} register={register} errors={errors} disabled={!canEdit} />
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {MOBILE_TOGGLES.map((field) => (
              <ToggleField key={field.key} field={field} control={control} disabled={!canEdit} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الميزات</CardTitle>
          <CardDescription>تفعيل أو تعطيل ميزات التطبيق</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {FEATURE_FLAGS.map((field) => (
            <ToggleField key={field.key} field={field} control={control} disabled={!canEdit} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الإعدادات العامة</CardTitle>
          <CardDescription>اللغة والمنطقة الزمنية والعملة</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Controller
              name="defaultLanguage"
              control={control}
              render={({ field: { value, onChange } }) => (
                <div className="space-y-2">
                  <Label>اللغة الافتراضية</Label>
                  <Select value={value} onValueChange={onChange} disabled={!canEdit}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            />
            {GENERAL_TEXT_FIELDS.map((field) => (
              <TextField key={field.key} field={field} register={register} errors={errors} disabled={!canEdit} />
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {GENERAL_TOGGLES.map((field) => (
              <ToggleField key={field.key} field={field} control={control} disabled={!canEdit} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الوسائط</CardTitle>
          <CardDescription>شعار التطبيق وصوره الأساسية</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {MEDIA_FIELDS.map((field) => (
            <FileField
              key={field.key}
              field={field}
              control={control}
              disabled={!canEdit}
              isUploading={Boolean(uploadState[field.key])}
              onUpload={uploadFile}
              onRemove={removeFile}
            />
          ))}
        </CardContent>
      </Card>

      {canEdit && (
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "جاري الحفظ..." : "حفظ التغييرات"}
          </Button>
          {isDirty && <span className="text-xs text-muted-foreground">لديك تغييرات غير محفوظة</span>}
        </div>
      )}
    </form>
  );
}
