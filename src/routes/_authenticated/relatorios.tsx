import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Award, BarChart3, CalendarDays, CircleDollarSign, TrendingUp } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { z } from "zod";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { monthlySummariesQuery } from "@/lib/finance-data";
import { calculateFinance, formatCurrency, MONTHS, roundMoney } from "@/lib/finance";

const searchSchema = z.object({ ano: z.string().default("").catch("") });

export const Route = createFileRoute("/_authenticated/relatorios")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ year: Number(search.ano) || new Date().getFullYear() }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(monthlySummariesQuery(context.auth.user.id, deps.year)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Relatórios | Painel do Sócio" },
    { name: "description", content: "Analise a evolução dos seus ganhos e a composição da remuneração anual." },
    { property: "og:title", content: "Relatórios | Painel do Sócio" },
    { property: "og:description", content: "Gráficos e indicadores dos seus ganhos mensais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ReportsPage,
});

const tooltipStyle = {
  backgroundColor: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  color: "var(--popover-foreground)",
  fontSize: "12px",
};

function ReportsPage() {
  const { auth } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const currentYear = new Date().getFullYear();
  const year = Number(search.ano) || currentYear;
  const { data: summaries } = useSuspenseQuery(monthlySummariesQuery(auth.user.id, year));
  const years = Array.from({ length: 7 }, (_, index) => currentYear - 3 + index);
  if (!years.includes(year)) years.push(year);
  years.sort((a, b) => b - a);

  const byMonth = new Map(summaries.map((summary) => [summary.monthKey, summary]));
  const chartData = MONTHS.map((name, index) => {
    const key = `${year}-${String(index + 1).padStart(2, "0")}`;
    const summary = byMonth.get(key);
    const totals = summary ? calculateFinance(summary) : { participationEarnings: 0, commissionTotal: 0, totalDue: 0 };
    return { name: name.slice(0, 3), participacao: totals.participationEarnings, comissoes: totals.commissionTotal, total: totals.totalDue };
  });
  const annualTotal = roundMoney(summaries.reduce((sum, summary) => sum + calculateFinance(summary).totalDue, 0));
  const average = summaries.length > 0 ? roundMoney(annualTotal / summaries.length) : 0;
  const best = summaries.reduce<(typeof summaries)[number] | null>((bestMonth, summary) => {
    if (!bestMonth) return summary;
    return calculateFinance(summary).totalDue > calculateFinance(bestMonth).totalDue ? summary : bestMonth;
  }, null);
  const bestTotals = best ? calculateFinance(best) : null;
  const annualParticipation = roundMoney(summaries.reduce((sum, summary) => sum + calculateFinance(summary).participationEarnings, 0));
  const annualCommissions = roundMoney(summaries.reduce((sum, summary) => sum + summary.commissionTotal, 0));

  return (
    <>
      <PageHeader title="Relatórios" description="Visualize sua evolução e entenda a composição dos seus ganhos no ano." action={
        <Select value={String(year)} onValueChange={(ano) => navigate({ search: (previous) => ({ ...previous, ano }) })}>
          <SelectTrigger className="w-[150px] bg-card"><CalendarDays className="size-4 text-muted-foreground" /><SelectValue /></SelectTrigger>
          <SelectContent>{years.map((item) => <SelectItem key={item} value={String(item)}>{item}</SelectItem>)}</SelectContent>
        </Select>
      } />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label={`Total de ganhos em ${year}`} value={formatCurrency(annualTotal)} detail={`${summaries.length} ${summaries.length === 1 ? "mês registrado" : "meses registrados"}`} icon={CircleDollarSign} tone="positive" />
        <MetricCard label="Média mensal de ganhos" value={formatCurrency(average)} detail="Média dos meses registrados no ano" icon={TrendingUp} />
        <MetricCard label="Melhor mês do ano" value={best ? MONTHS[Number(best.monthKey.split("-")[1]) - 1] ?? "—" : "—"} detail={bestTotals ? formatCurrency(bestTotals.totalDue) : "Nenhum ganho registrado"} icon={Award} tone="positive" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="size-4 text-primary" />Evolução dos ganhos mensais</CardTitle><CardDescription>Total a receber em cada mês de {year}.</CardDescription></CardHeader>
          <CardContent>
            <div className="h-[320px] w-full" aria-label="Gráfico de evolução dos ganhos mensais">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                  <defs><linearGradient id="earningsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.32} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(value) => `R$ ${Number(value) / 1000}k`} width={62} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value) => [formatCurrency(Number(value)), "Total a receber"]} cursor={{ stroke: "var(--border)" }} />
                  <Area type="monotone" dataKey="total" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#earningsFill)" activeDot={{ r: 5, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Composição no ano</CardTitle><CardDescription>Origem dos seus ganhos em {year}.</CardDescription></CardHeader>
          <CardContent>
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-secondary/50 p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-chart-1" />Sobre o faturamento</div><p className="mt-3 text-2xl font-semibold text-primary tabular-nums">{formatCurrency(annualParticipation)}</p><p className="mt-2 text-xs text-muted-foreground">{annualTotal > 0 ? Math.round(annualParticipation / annualTotal * 100) : 0}% do total anual</p></div>
              <div className="rounded-xl border border-border bg-secondary/50 p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-chart-2" />Comissões próprias</div><p className="mt-3 text-2xl font-semibold text-info tabular-nums">{formatCurrency(annualCommissions)}</p><p className="mt-2 text-xs text-muted-foreground">{annualTotal > 0 ? Math.round(annualCommissions / annualTotal * 100) : 0}% do total anual</p></div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="size-4 text-primary" />Faturamento × comissões próprias</CardTitle><CardDescription>Comparação mensal entre as duas fontes de remuneração.</CardDescription></CardHeader>
        <CardContent>
          <div className="mb-5 flex flex-wrap gap-5 text-xs text-muted-foreground"><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-chart-1" />Sobre o faturamento</span><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-chart-2" />Comissões próprias</span></div>
          <div className="h-[280px] w-full" aria-label="Gráfico comparando participação e comissões">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 8, left: 0, bottom: 0 }} barGap={3}>
                <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(value) => `R$ ${Number(value) / 1000}k`} width={62} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [formatCurrency(Number(value)), name === "participacao" ? "Sobre faturamento" : "Comissões próprias"]} cursor={{ fill: "var(--accent)", opacity: 0.35 }} />
                <Bar dataKey="participacao" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Bar dataKey="comissoes" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
