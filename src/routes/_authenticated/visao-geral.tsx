import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, CircleDollarSign, HandCoins, Plus, ReceiptText, Wallet } from "lucide-react";
import { z } from "zod";
import { FinancialSummaryCard } from "@/components/financial-summary-card";
import { MetricCard } from "@/components/metric-card";
import { MonthlyRecordForm } from "@/components/monthly-record-form";
import { MonthPicker } from "@/components/month-picker";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { monthDataQuery } from "@/lib/finance-data";
import { calculateFinance, formatCurrency, formatMonth, normalizeMonthKey } from "@/lib/finance";

const searchSchema = z.object({ mes: z.string().default("").catch("") });

export const Route = createFileRoute("/_authenticated/visao-geral")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ monthKey: normalizeMonthKey(search.mes) }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(monthDataQuery(context.auth.user.id, deps.monthKey)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Visão Geral | Painel do Sócio" },
    { name: "description", content: "Acompanhe faturamento, participação, comissões e total a receber no mês." },
    { property: "og:title", content: "Visão Geral | Painel do Sócio" },
    { property: "og:description", content: "Seus ganhos de sócio consolidados em uma visão mensal." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { auth } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const monthKey = normalizeMonthKey(search.mes);
  const { data } = useSuspenseQuery(monthDataQuery(auth.user.id, monthKey));
  const totals = calculateFinance(data.summary);

  return (
    <>
      <PageHeader
        eyebrow="Seu mês em perspectiva"
        title="Visão geral"
        description={`Acompanhe sua remuneração em ${formatMonth(monthKey).toLowerCase()}.`}
        action={<MonthPicker value={monthKey} onChange={(mes) => navigate({ search: (previous) => ({ ...previous, mes }) })} />}
      />

      <Card className="relative overflow-hidden border-primary/20 bg-linear-to-br from-primary/15 via-card to-card">
        <div className="absolute -right-20 -top-24 size-72 rounded-full bg-primary/8 blur-3xl" />
        <CardContent className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-muted-foreground">Total a receber</p>
              <StatusBadge status={totals.status} />
            </div>
            <p className="mt-4 text-4xl font-semibold tracking-tight text-primary tabular-nums sm:text-5xl">{formatCurrency(totals.totalDue)}</p>
            <p className="mt-3 text-sm text-muted-foreground">Participação + comissões de vendas próprias</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/lancamentos" search={{ mes: monthKey }}><Button variant="outline"><Plus className="size-4" />Nova comissão</Button></Link>
            <Link to="/recebimentos" search={{ mes: monthKey }}><Button><HandCoins className="size-4" />Registrar recebimento</Button></Link>
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Faturamento bruto" value={formatCurrency(data.summary.grossRevenue)} detail="Faturamento da empresa no mês" icon={Building2} />
        <MetricCard label="Ganhos sobre faturamento" value={formatCurrency(totals.participationEarnings)} detail={`${data.summary.participationPercentage}% de participação`} icon={CircleDollarSign} tone="positive" />
        <MetricCard label="Comissões de vendas próprias" value={formatCurrency(totals.commissionTotal)} detail={`${data.commissions.length} ${data.commissions.length === 1 ? "lançamento" : "lançamentos"} no mês`} icon={ReceiptText} tone="positive" />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <MonthlyRecordForm userId={auth.user.id} summary={data.summary} compact />
        <FinancialSummaryCard summary={data.summary} />
      </div>

      {data.summary.id === null && data.commissions.length === 0 && (
        <Card className="mt-6 border-dashed">
          <CardContent className="flex flex-col items-center justify-between gap-4 p-5 sm:flex-row">
            <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-secondary"><Wallet className="size-4 text-muted-foreground" /></span><div><p className="text-sm font-medium">Comece preenchendo o faturamento do mês</p><p className="mt-1 text-xs text-muted-foreground">Depois adicione suas comissões e recebimentos.</p></div></div>
            <Link to="/lancamentos" search={{ mes: monthKey }} className="flex items-center gap-2 text-sm font-medium text-primary">Abrir lançamentos<ArrowRight className="size-4" /></Link>
          </CardContent>
        </Card>
      )}
    </>
  );
}
