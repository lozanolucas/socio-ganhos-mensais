import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Calculator, CheckCircle2, Save } from "lucide-react";
import { toast } from "sonner";
import { MoneyInput } from "@/components/money-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { invalidateFinanceQueries, saveMonthlyRecord } from "@/lib/finance-data";
import { formatCurrency, numberToInput, parseMoney, roundMoney, type MonthSummary } from "@/lib/finance";

interface MonthlyRecordFormProps {
  userId: string;
  summary: MonthSummary;
  compact?: boolean;
}

export function MonthlyRecordForm({ userId, summary, compact = false }: MonthlyRecordFormProps) {
  const [grossRevenue, setGrossRevenue] = useState(numberToInput(summary.grossRevenue));
  const [percentage, setPercentage] = useState(String(summary.participationPercentage).replace(".", ","));
  const [errors, setErrors] = useState<{ gross?: string; percentage?: string }>({});
  const queryClient = useQueryClient();

  useEffect(() => {
    setGrossRevenue(numberToInput(summary.grossRevenue));
    setPercentage(String(summary.participationPercentage).replace(".", ","));
    setErrors({});
  }, [summary.monthKey, summary.id]);

  const parsedGross = parseMoney(grossRevenue);
  const parsedPercentage = parseMoney(percentage);
  const earnings = roundMoney((Number.isFinite(parsedGross) ? parsedGross : 0) * (Number.isFinite(parsedPercentage) ? parsedPercentage : 0) / 100);

  const mutation = useMutation({
    mutationFn: () => saveMonthlyRecord(userId, summary.monthKey, parsedGross, parsedPercentage),
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      toast.success("Participação salva com sucesso.");
    },
    onError: () => toast.error("Não foi possível salvar. Revise os valores e tente novamente."),
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: { gross?: string; percentage?: string } = {};
    if (!Number.isFinite(parsedGross) || parsedGross < 0 || parsedGross > 999999999999.99) nextErrors.gross = "Informe um faturamento válido.";
    if (!Number.isFinite(parsedPercentage) || parsedPercentage < 0 || parsedPercentage > 100) nextErrors.percentage = "Use um percentual entre 0 e 100.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) mutation.mutate();
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className={compact ? "pb-4" : "pb-5"}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base"><Calculator className="size-4 text-primary" />Participação no faturamento</CardTitle>
            <CardDescription className="mt-1.5">O valor é calculado enquanto você preenche.</CardDescription>
          </div>
          <span className="rounded-full border border-border bg-secondary px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Automático</span>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className={compact ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
            <div className="space-y-2">
              <Label htmlFor={`gross-${summary.monthKey}`}>Faturamento bruto da empresa</Label>
              <MoneyInput id={`gross-${summary.monthKey}`} value={grossRevenue} onValueChange={setGrossRevenue} aria-invalid={Boolean(errors.gross)} />
              {errors.gross && <p className="text-xs text-destructive">{errors.gross}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor={`percentage-${summary.monthKey}`}>Percentual de participação</Label>
              <div className="relative">
                <Input id={`percentage-${summary.monthKey}`} value={percentage} onChange={(event) => setPercentage(event.target.value.replace(/[^\d.,]/g, ""))} inputMode="decimal" className="pr-9 text-base font-medium tabular-nums" aria-invalid={Boolean(errors.percentage)} />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
              {errors.percentage && <p className="text-xs text-destructive">{errors.percentage}</p>}
            </div>
          </div>
          <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Valor a receber pela participação</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-primary tabular-nums">{formatCurrency(earnings)}</p>
              </div>
              <CheckCircle2 className="size-5 shrink-0 text-primary" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{formatCurrency(Number.isFinite(parsedGross) ? parsedGross : 0)} × {Number.isFinite(parsedPercentage) ? parsedPercentage : 0}%</p>
          </div>
          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            <Save className="size-4" />{mutation.isPending ? "Salvando..." : "Salvar participação"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
