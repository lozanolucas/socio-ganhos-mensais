import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { HandCoins, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EntryDialog } from "@/components/entry-dialog";
import { MetricCard } from "@/components/metric-card";
import { MonthPicker } from "@/components/month-picker";
import { PageHeader } from "@/components/page-header";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteReceipt, invalidateFinanceQueries, monthDataQuery } from "@/lib/finance-data";
import { calculateFinance, formatCurrency, formatDate, normalizeMonthKey } from "@/lib/finance";

const searchSchema = z.object({ mes: z.string().default("").catch("") });

export const Route = createFileRoute("/_authenticated/recebimentos")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ monthKey: normalizeMonthKey(search.mes) }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(monthDataQuery(context.auth.user.id, deps.monthKey)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Recebimentos | Painel do Sócio" },
    { name: "description", content: "Controle recebimentos integrais e parciais e o saldo pendente de cada mês." },
    { property: "og:title", content: "Recebimentos | Painel do Sócio" },
    { property: "og:description", content: "Acompanhe o que já foi recebido e o saldo pendente." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ReceiptsPage,
});

function ReceiptsPage() {
  const { auth } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const monthKey = normalizeMonthKey(search.mes);
  const { data } = useSuspenseQuery(monthDataQuery(auth.user.id, monthKey));
  const totals = calculateFinance(data.summary);
  const progress = totals.totalDue > 0 ? Math.min(totals.totalReceived / totals.totalDue * 100, 100) : 0;
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationFn: (id: string) => deleteReceipt(auth.user.id, id),
    onSuccess: async () => { await invalidateFinanceQueries(queryClient); toast.success("Recebimento excluído."); },
    onError: () => toast.error("Não foi possível excluir o recebimento."),
  });

  return (
    <>
      <PageHeader title="Recebimentos" description="Registre pagamentos integrais ou parciais e acompanhe o saldo do mês." action={<MonthPicker value={monthKey} onChange={(mes) => navigate({ search: (previous) => ({ ...previous, mes }) })} />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Total a receber" value={formatCurrency(totals.totalDue)} detail="Participação + comissões" icon={Wallet} />
        <MetricCard label="Total recebido" value={formatCurrency(totals.totalReceived)} detail={`${data.receipts.length} ${data.receipts.length === 1 ? "pagamento registrado" : "pagamentos registrados"}`} icon={HandCoins} tone="positive" />
        <MetricCard label="Saldo pendente" value={formatCurrency(totals.pendingBalance)} detail={totals.status} icon={HandCoins} tone={totals.pendingBalance > 0 ? "warning" : "positive"} />
      </div>
      <Card className="mt-5">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium">Progresso do recebimento</p><p className="mt-1 text-xs text-muted-foreground">O status muda automaticamente conforme os valores registrados.</p></div><StatusBadge status={totals.status} /></div>
          <Progress value={progress} className="mt-5 h-2" />
          <div className="mt-3 flex justify-between text-xs text-muted-foreground"><span>{Math.round(progress)}% recebido</span><span>{formatCurrency(totals.totalDue)}</span></div>
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><CardTitle className="text-base">Pagamentos registrados</CardTitle><CardDescription className="mt-1.5">Cada lançamento representa um valor efetivamente recebido.</CardDescription></div>
          <EntryDialog kind="receipt" userId={auth.user.id} monthKey={monthKey} trigger={<Button><Plus className="size-4" />Registrar recebimento</Button>} />
        </CardHeader>
        <CardContent>
          {data.receipts.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-5 py-12 text-center">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground"><HandCoins className="size-5" /></span>
              <h3 className="mt-4 text-sm font-medium">Nenhum recebimento registrado</h3>
              <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">Registre inclusive pagamentos parciais para acompanhar o saldo restante.</p>
              <EntryDialog kind="receipt" userId={auth.user.id} monthKey={monthKey} trigger={<Button variant="outline" className="mt-5"><Plus className="size-4" />Registrar primeiro recebimento</Button>} />
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-subtle">
              <Table>
                <TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Descrição</TableHead><TableHead className="text-right">Valor recebido</TableHead><TableHead className="w-24 text-right">Ações</TableHead></TableRow></TableHeader>
                <TableBody>{data.receipts.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(entry.paymentDate)}</TableCell>
                    <TableCell className="max-w-[320px] truncate font-medium">{entry.description || "Recebimento"}</TableCell>
                    <TableCell className="text-right font-semibold text-primary tabular-nums">{formatCurrency(entry.amount)}</TableCell>
                    <TableCell><div className="flex justify-end gap-1">
                      <EntryDialog kind="receipt" userId={auth.user.id} monthKey={monthKey} entry={entry} trigger={<Button variant="ghost" size="icon" className="size-8" aria-label={`Editar recebimento de ${formatCurrency(entry.amount)}`}><Pencil className="size-4" /></Button>} />
                      <ConfirmDialog title="Excluir este recebimento?" description="O saldo pendente será recalculado. Esta ação não pode ser desfeita." loading={deletion.isPending} onConfirm={() => deletion.mutate(entry.id)} trigger={<Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" aria-label={`Excluir recebimento de ${formatCurrency(entry.amount)}`}><Trash2 className="size-4" /></Button>} />
                    </div></TableCell>
                  </TableRow>
                ))}</TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
