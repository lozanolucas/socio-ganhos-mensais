import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, ReceiptText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EntryDialog } from "@/components/entry-dialog";
import { FinancialSummaryCard } from "@/components/financial-summary-card";
import { MonthlyRecordForm } from "@/components/monthly-record-form";
import { MonthPicker } from "@/components/month-picker";
import { PageHeader } from "@/components/page-header";
import { FinanceNotFound, FinanceRouteError } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteCommission, invalidateFinanceQueries, monthDataQuery, type CommissionEntry } from "@/lib/finance-data";
import { formatCurrency, formatDate, normalizeMonthKey } from "@/lib/finance";

const searchSchema = z.object({ mes: z.string().default("").catch("") });

export const Route = createFileRoute("/_authenticated/lancamentos")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ monthKey: normalizeMonthKey(search.mes) }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(monthDataQuery(context.auth.user.id, deps.monthKey)),
  errorComponent: FinanceRouteError,
  notFoundComponent: FinanceNotFound,
  head: () => ({ meta: [
    { title: "Lançamentos | Painel do Sócio" },
    { name: "description", content: "Registre o faturamento e suas comissões de vendas próprias." },
    { property: "og:title", content: "Lançamentos | Painel do Sócio" },
    { property: "og:description", content: "Cadastro e edição de participação e comissões mensais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: EntriesPage,
});

function EntriesPage() {
  const { auth } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const monthKey = normalizeMonthKey(search.mes);
  const { data } = useSuspenseQuery(monthDataQuery(auth.user.id, monthKey));
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationFn: (id: string) => deleteCommission(auth.user.id, id),
    onSuccess: async () => { await invalidateFinanceQueries(queryClient); toast.success("Comissão excluída."); },
    onError: () => toast.error("Não foi possível excluir a comissão."),
  });

  return (
    <>
      <PageHeader title="Lançamentos" description="Registre o faturamento da empresa e as comissões das suas vendas." action={<MonthPicker value={monthKey} onChange={(mes) => navigate({ search: (previous) => ({ ...previous, mes }) })} />} />
      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <MonthlyRecordForm userId={auth.user.id} summary={data.summary} compact />
        <FinancialSummaryCard summary={data.summary} />
      </div>
      <Card className="mt-6">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div><CardTitle className="text-base">Comissões de vendas próprias</CardTitle><CardDescription className="mt-1.5">Informe diretamente o valor que você tem a receber.</CardDescription></div>
          <EntryDialog kind="commission" userId={auth.user.id} monthKey={monthKey} trigger={<Button><Plus className="size-4" />Adicionar comissão</Button>} />
        </CardHeader>
        <CardContent>
          {data.commissions.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-5 py-12 text-center">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground"><ReceiptText className="size-5" /></span>
              <h3 className="mt-4 text-sm font-medium">Nenhuma comissão neste mês</h3>
              <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">Adicione suas comissões para que elas entrem automaticamente no total a receber.</p>
              <EntryDialog kind="commission" userId={auth.user.id} monthKey={monthKey} trigger={<Button variant="outline" className="mt-5"><Plus className="size-4" />Adicionar primeira comissão</Button>} />
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-subtle">
              <Table>
                <TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Descrição</TableHead><TableHead className="text-right">Valor</TableHead><TableHead className="w-24 text-right">Ações</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.commissions.map((entry: CommissionEntry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(entry.entryDate)}</TableCell>
                      <TableCell className="max-w-[320px] truncate font-medium">{entry.description || "Venda própria"}</TableCell>
                      <TableCell className="text-right font-semibold text-primary tabular-nums">{formatCurrency(entry.amount)}</TableCell>
                      <TableCell><div className="flex justify-end gap-1">
                        <EntryDialog kind="commission" userId={auth.user.id} monthKey={monthKey} entry={entry} trigger={<Button variant="ghost" size="icon" className="size-8" aria-label={`Editar comissão de ${formatCurrency(entry.amount)}`}><Pencil className="size-4" /></Button>} />
                        <ConfirmDialog title="Excluir esta comissão?" description="O valor será removido do total do mês. Esta ação não pode ser desfeita." loading={deletion.isPending} onConfirm={() => deletion.mutate(entry.id)} trigger={<Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" aria-label={`Excluir comissão de ${formatCurrency(entry.amount)}`}><Trash2 className="size-4" /></Button>} />
                      </div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm"><span className="text-muted-foreground">Total em comissões</span><span className="font-semibold text-primary tabular-nums">{formatCurrency(data.summary.commissionTotal)}</span></div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
