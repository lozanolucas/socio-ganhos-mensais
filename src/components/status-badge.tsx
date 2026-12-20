import { Check, Clock3, CircleDashed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/lib/finance";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const config = {
    Recebido: { icon: Check, className: "border-success/20 bg-success/10 text-success" },
    Pendente: { icon: CircleDashed, className: "border-warning/20 bg-warning/10 text-warning" },
    "Parcialmente recebido": { icon: Clock3, className: "border-warning/20 bg-warning/10 text-warning" },
  }[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn("gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", config.className)}>
      <Icon className="size-3" />
      {status}
    </Badge>
  );
}
