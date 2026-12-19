import { ArrowRight, Landmark, ReceiptText, Wallet } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/status-badge";
import { calculateFinance, formatCurrency, type MonthSummary } from "@/lib/finance";

export function FinancialSummaryCard({ summary }: { summary: MonthSummary }) {
  const totals = calculateFinance(summary);
  const progress = totals.totalDue > 0 ? Math.min(totals.totalReceived / totals.totalDue * 100, 100) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div><CardTitle className="text-base">Resumo financeiro</CardTitle><CardDescription className="mt-1.5">Consolidado do mês selecionado</CardDescription></div>
          <StatusBadge status={totals.status} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-sm text-muted-foreground"><Landmark className="size-4" />Sobre o faturamento</span>
            <span className="font-medium tabular-nums">{formatCurrency(totals.participationEarnings)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-sm text-muted-foreground"><ReceiptText className="size-4" />Comissões próprias</span>
            <span className="font-medium tabular-nums">{formatCurrency(totals.commissionTotal)}</span>
          </div>
          <Separator />
          <div className="flex items-end justify-between gap-4">
            <span className="flex items-center gap-2 text-sm font-medium"><Wallet className="size-4 text-primary" />Total geral a receber</span>
            <span className="text-xl font-semibold text-primary tabular-nums">{formatCurrency(totals.totalDue)}</span>
          </div>
        </div>
        <div className="mt-6 rounded-xl bg-secondary/70 p-4">
          <div className="flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">Recebido até agora</span><span className="font-medium">{Math.round(progress)}%</span></div>
          <Progress value={progress} className="mt-3 h-1.5" />
          <div className="mt-3 flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">{formatCurrency(totals.totalReceived)} recebidos</span><span className={totals.pendingBalance > 0 ? "text-warning" : "text-primary"}>{formatCurrency(totals.pendingBalance)} pendentes</span></div>
        </div>
        <Link to="/recebimentos" search={{ mes: summary.monthKey }} className="mt-5 flex items-center justify-between text-sm font-medium text-primary hover:underline">Gerenciar recebimentos<ArrowRight className="size-4" /></Link>
      </CardContent>
    </Card>
  );
}
