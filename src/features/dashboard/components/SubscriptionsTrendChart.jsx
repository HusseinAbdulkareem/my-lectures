import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

function TrendSvg({ data }) {
  const values = data.map((d) => d.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const width = 280;
  const height = 96;
  const stepX = width / (data.length - 1);
  const scaleY = (v) => height - 8 - ((v - min) / (max - min || 1)) * (height - 16);

  const points = data.map((d, i) => ({ x: i * stepX, y: scaleY(d.value) }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const last = points[points.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full" preserveAspectRatio="none">
      <path d={areaPath} className="fill-primary/10" />
      <path
        d={linePath}
        className="stroke-primary"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="4" className="fill-primary stroke-card" strokeWidth="2" />
    </svg>
  );
}

export default function SubscriptionsTrendChart({
  data,
  title = "اتجاه الاشتراكات",
  description = "عدد الاشتراكات النشطة خلال آخر ٦ أشهر",
}) {
  if (!data?.length) return null;

  const current = data[data.length - 1];
  const previous = data[data.length - 2];
  const delta = previous ? Math.round(((current.value - previous.value) / previous.value) * 100) : 0;
  const isUp = delta >= 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-baseline gap-2">
          <span className="text-2xl font-semibold">{current.value.toLocaleString("en-US")}</span>
          <span className={`text-xs font-medium ${isUp ? "text-success" : "text-destructive"}`}>
            {isUp ? "+" : ""}
            {delta}% منذ الشهر الماضي
          </span>
        </div>
        <TrendSvg data={data} />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>{data[0].label}</span>
          <span>{data[data.length - 1].label}</span>
        </div>
      </CardContent>
    </Card>
  );
}
