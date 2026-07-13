import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

function Sparkline({ points }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const width = 64;
  const height = 24;
  const stepX = width / (points.length - 1);
  const scaleY = (v) => height - ((v - min) / (max - min || 1)) * height;

  const coords = points.map((v, i) => `${i * stepX},${scaleY(v)}`).join(" ");
  const last = points.length - 1;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-6 w-16 shrink-0">
      <polyline
        points={coords}
        fill="none"
        className="stroke-muted-foreground/40"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={last * stepX}
        cy={scaleY(points[last])}
        r="2.5"
        className="fill-primary"
      />
    </svg>
  );
}

export default function StatCard({ label, value, delta, direction, icon: Icon, trend }) {
  const isUp = direction === "up";
  const hasDelta = delta !== undefined && delta !== null;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold text-foreground">
              {Number(value || 0).toLocaleString("en-US")}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            {Icon && <Icon className="h-4 w-4 text-primary" />}
          </div>
        </div>

        {(hasDelta || trend) && (
          <div className="mt-3 flex items-center justify-between">
            {hasDelta && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  isUp ? "text-success" : "text-destructive"
                }`}
              >
                {isUp ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {Math.abs(delta)}%
              </span>
            )}
            {trend && <Sparkline points={trend} />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
