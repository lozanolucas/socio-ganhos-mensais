import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
  tone?: "default" | "positive" | "warning";
}

export function MetricCard({ label, value, detail, icon: Icon, tone = "default" }: MetricCardProps) {
  return (
    <Card className="group transition-colors hover:border-border/80">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-muted-foreground">{label}</p>
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground", tone === "positive" && "bg-primary/10 text-primary", tone === "warning" && "bg-warning/10 text-warning")}>
            <Icon className="size-4" />
          </span>
        </div>
        <p className={cn("mt-3 truncate text-xl font-semibold tracking-tight text-foreground tabular-nums sm:text-2xl", tone === "positive" && "text-primary", tone === "warning" && "text-warning")} title={value}>{value}</p>
        {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
      </CardContent>
    </Card>
  );
}
