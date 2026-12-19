import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MoneyInput } from "@/components/money-input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { invalidateFinanceQueries, saveCommission, saveReceipt, type CommissionEntry, type ReceiptEntry } from "@/lib/finance-data";
import { dateForMonth, formatMonth, numberToInput, parseMoney } from "@/lib/finance";

interface EntryDialogProps {
  kind: "commission" | "receipt";
  userId: string;
  monthKey: string;
  entry?: CommissionEntry | ReceiptEntry;
  trigger: ReactNode;
}

export function EntryDialog({ kind, userId, monthKey, entry, trigger }: EntryDialogProps) {
  const isCommission = kind === "commission";
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(dateForMonth(monthKey));
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;
    setAmount(entry ? numberToInput(entry.amount) : "");
    setDescription(entry?.description ?? "");
    setDate(entry ? ("entryDate" in entry ? entry.entryDate : entry.paymentDate) : dateForMonth(monthKey));
    setErrors({});
  }, [open, entry, monthKey]);

  const parsedAmount = parseMoney(amount);
  const mutation = useMutation({
    mutationFn: async () => {
      const input = {
        ...(entry ? { id: entry.id } : {}),
        amount: parsedAmount,
        description,
        monthKey,
      };
      if (isCommission) await saveCommission(userId, { ...input, entryDate: date });
      else await saveReceipt(userId, { ...input, paymentDate: date });
    },
    onSuccess: async () => {
      await invalidateFinanceQueries(queryClient);
      setOpen(false);
      toast.success(isCommission ? "Comissão salva com sucesso." : "Recebimento salvo com sucesso.");
    },
    onError: () => toast.error("Não foi possível salvar. Revise os dados e tente novamente."),
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: { amount?: string; date?: string } = {};
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 999999999999.99) nextErrors.amount = "Informe um valor maior que zero.";
    if (!date.startsWith(`${monthKey}-`)) nextErrors.date = "A data deve pertencer ao mês selecionado.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) mutation.mutate();
  }

  const [year, month] = monthKey.split("-");
  const lastDay = new Date(Number(year), Number(month), 0).getDate();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{entry ? "Editar" : "Novo"} {isCommission ? "lançamento de comissão" : "recebimento"}</DialogTitle>
          <DialogDescription>{formatMonth(monthKey)} · {isCommission ? "Informe diretamente o valor da comissão que você tem a receber." : "Registre um recebimento integral ou parcial."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={`${kind}-amount`}>{isCommission ? "Valor da comissão" : "Valor recebido"}</Label>
            <MoneyInput id={`${kind}-amount`} value={amount} onValueChange={setAmount} aria-invalid={Boolean(errors.amount)} />
            {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${kind}-description`}>{isCommission ? "Descrição da venda" : "Descrição"} <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Textarea id={`${kind}-description`} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={200} rows={3} placeholder={isCommission ? "Ex.: Venda para cliente..." : "Ex.: Primeira parcela do mês"} />
            <p className="text-right text-[11px] text-muted-foreground">{description.length}/200</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${kind}-date`}>{isCommission ? "Data do lançamento" : "Data do recebimento"}</Label>
            <Input id={`${kind}-date`} type="date" value={date} onChange={(event) => setDate(event.target.value)} min={`${monthKey}-01`} max={`${monthKey}-${String(lastDay).padStart(2, "0")}`} aria-invalid={Boolean(errors.date)} />
            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando..." : entry ? "Salvar alterações" : isCommission ? "Adicionar comissão" : "Registrar recebimento"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
