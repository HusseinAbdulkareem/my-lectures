import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function WeeklyActivityChart({
  data,
  title = "النشاط الأسبوعي",
  description = "عدد التسجيلات الجديدة خلال آخر ٧ أيام",
}) {
  if (!data?.length) return null;

  const max = Math.max(...data.map((d) => d.value));
  const peakIndex = data.reduce((best, d, i, arr) => (d.value > arr[best].value ? i : best), 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex h-36 items-end justify-between gap-2 pt-6 sm:gap-3">
          {data.map((d, i) => (
            <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
              <div className="relative flex h-28 w-full items-end justify-center">
                {i === peakIndex && (
                  <span className="absolute -top-5 text-xs font-medium text-foreground">
                    {d.value}
                  </span>
                )}
                <div
                  className={`w-full max-w-[28px] rounded-t-md ${
                    i === peakIndex ? "bg-primary" : "bg-primary/35"
                  }`}
                  style={{ height: `${(d.value / max) * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
