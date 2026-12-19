import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Download, History, Pencil, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { MonthlyRecordForm } from "@/components/monthly-record-form";
import { PageHeader } from "@/components/page-header";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { downloadHistoryCsv, monthlySummariesQuery } from "@/lib/finance-data";
import { calculateFinance, formatCurrency, formatMonth } from "@/lib/finance";

export const Route = createFileRoute("/_authenticated/historico")({
  loader: ({ context }) => context.queryClient.ensureQueryData(monthlySummariesQuery(context.auth.user.id)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Histórico | Painel do Sócio" },
    { name: "description", content: "Consulte, edite e exporte seus resultados financeiros mensais." },
    { property: "og:title", content: "Histórico | Painel do Sócio" },
    { property: "og:description", content: "Todos os seus meses de ganhos e recebimentos." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { auth } = Route.useRouteContext();
  const { data: summaries } = useSuspenseQuery(monthlySummariesQuery(auth.user.id));

  function handleExport() {
    downloadHistoryCsv(summaries);
    toast.success("Histórico exportado em CSV.");
  }

  return (
    <>
      <PageHeader title="Histórico financeiro" description="Consulte cada mês e ajuste seus registros sem alterar os demais períodos." action={<Button variant="outline" onClick={handleExport} disabled={summaries.length === 0}><Download className="size-4" />Exportar CSV</Button>} />
      <Card>
        <CardContent className="p-0">
          {summaries.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-muted-foreground"><History className="size-5" /></span>
              <h2 className="mt-4 text-base font-medium">Seu histórico começa com o primeiro lançamento</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Preencha o faturamento ou adicione uma comissão para criar um registro mensal.</p>
              <Link to="/lancamentos"><Button className="mt-6">Ir para lançamentos</Button></Link>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-subtle">
              <Table>
                <TableHeader><TableRow>
                  <TableHead className="pl-6">Mês e ano</TableHead><TableHead className="text-right">Faturamento</TableHead><TableHead className="text-right">Part.</TableHead><TableHead className="text-right">Sobre faturamento</TableHead><TableHead className="text-right">Comissões</TableHead><TableHead className="text-right">Total a receber</TableHead><TableHead className="text-right">Recebido</TableHead><TableHead className="text-right">Saldo</TableHead><TableHead>Status</TableHead><TableHead className="pr-6 text-right">Ações</TableHead>
                </TableRow></TableHeader>
                <TableBody>{summaries.map((summary) => {
                  const totals = calculateFinance(summary);
                  return (
                    <TableRow key={summary.monthKey}>
                      <TableCell className="whitespace-nowrap pl-6 font-medium">{formatMonth(summary.monthKey)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-muted-foreground tabular-nums">{formatCurrency(summary.grossRevenue)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{summary.participationPercentage}%</TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">{formatCurrency(totals.participationEarnings)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">{formatCurrency(totals.commissionTotal)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right font-semibold text-primary tabular-nums">{formatCurrency(totals.totalDue)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">{formatCurrency(totals.totalReceived)}</TableCell>
                      <TableCell className="whitespace-nowrap text-right text-warning tabular-nums">{formatCurrency(totals.pendingBalance)}</TableCell>
                      <TableCell><StatusBadge status={totals.status} /></TableCell>
                      <TableCell className="pr-6"><div className="flex justify-end gap-1">
                        <Dialog><DialogTrigger asChild><Button variant="ghost" size="icon" className="size-8" aria-label={`Editar ${formatMonth(summary.monthKey)}`}><Pencil className="size-4" /></Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle>Editar {formatMonth(summary.monthKey)}</DialogTitle></DialogHeader><MonthlyRecordForm userId={auth.user.id} summary={summary} /></DialogContent></Dialog>
                        <Link to="/lancamentos" search={{ mes: summary.monthKey }}><Button variant="ghost" size="icon" className="size-8" aria-label={`Ver lançamentos de ${formatMonth(summary.monthKey)}`}><ReceiptText className="size-4" /></Button></Link>
                      </div></TableCell>
                    </TableRow>
                  );
                })}</TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      {summaries.length > 0 && <p className="mt-4 text-xs text-muted-foreground">Para editar comissões e recebimentos, abra os lançamentos do mês desejado.</p>}
    </>
  );
}
