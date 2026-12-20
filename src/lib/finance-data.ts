import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { calculateFinance, emptyMonth, formatCurrency, formatDate, formatMonth, type MonthSummary } from "@/lib/finance";

export interface CommissionEntry {
  id: string;
  amount: number;
  description: string | null;
  entryDate: string;
  monthKey: string;
}

export interface ReceiptEntry {
  id: string;
  amount: number;
  description: string | null;
  paymentDate: string;
  monthKey: string;
}

export interface MonthData {
  summary: MonthSummary;
  commissions: CommissionEntry[];
  receipts: ReceiptEntry[];
}

interface SummaryRow {
  id: string | null;
  month_key: string | null;
  gross_revenue: number | null;
  participation_percentage: number | null;
  commission_total: number | null;
  received_total: number | null;
}

function mapSummary(row: SummaryRow, fallbackMonth?: string): MonthSummary {
  return {
    id: row.id,
    monthKey: row.month_key ?? fallbackMonth ?? "",
    grossRevenue: Number(row.gross_revenue ?? 0),
    participationPercentage: Number(row.participation_percentage ?? 4),
    commissionTotal: Number(row.commission_total ?? 0),
    receivedTotal: Number(row.received_total ?? 0),
  };
}

async function fetchAllCommissions(userId: string, monthKey: string) {
  const rows = [];
  let offset = 0;
  while (true) {
    const { data, error } = await supabase.from("commission_entries").select("*").eq("user_id", userId).eq("month_key", monthKey).order("entry_date", { ascending: false }).order("id").range(offset, offset + 499);
    if (error) throw error;
    if (data.length === 0) break;
    rows.push(...data);
    offset += data.length;
  }
  return rows;
}

async function fetchAllReceipts(userId: string, monthKey: string) {
  const rows = [];
  let offset = 0;
  while (true) {
    const { data, error } = await supabase.from("receipt_entries").select("*").eq("user_id", userId).eq("month_key", monthKey).order("payment_date", { ascending: false }).order("id").range(offset, offset + 499);
    if (error) throw error;
    if (data.length === 0) break;
    rows.push(...data);
    offset += data.length;
  }
  return rows;
}

export async function fetchMonthData(userId: string, monthKey: string): Promise<MonthData> {
  const [summaryResult, commissionsResult, receiptsResult] = await Promise.all([
    supabase.from("monthly_financial_summary").select("*").eq("user_id", userId).eq("month_key", monthKey).maybeSingle(),
    fetchAllCommissions(userId, monthKey),
    fetchAllReceipts(userId, monthKey),
  ]);

  if (summaryResult.error) throw summaryResult.error;

  return {
    summary: summaryResult.data ? mapSummary(summaryResult.data, monthKey) : emptyMonth(monthKey),
    commissions: commissionsResult.map((row) => ({
      id: row.id,
      amount: Number(row.amount),
      description: row.description,
      entryDate: row.entry_date,
      monthKey: row.month_key,
    })),
    receipts: receiptsResult.map((row) => ({
      id: row.id,
      amount: Number(row.amount),
      description: row.description,
      paymentDate: row.payment_date,
      monthKey: row.month_key,
    })),
  };
}

export function monthDataQuery(userId: string, monthKey: string) {
  return queryOptions({
    queryKey: ["finance", userId, monthKey],
    queryFn: () => fetchMonthData(userId, monthKey),
  });
}

export async function fetchMonthlySummaries(userId: string, year?: number): Promise<MonthSummary[]> {
  const summaries: MonthSummary[] = [];
  let offset = 0;
  while (true) {
    let query = supabase.from("monthly_financial_summary").select("*").eq("user_id", userId);
    if (year) query = query.gte("month_key", `${year}-01`).lte("month_key", `${year}-12`);
    const { data, error } = await query.order("month_key", { ascending: false }).range(offset, offset + 499);
    if (error) throw error;
    if (data.length === 0) break;
    summaries.push(...data.map((row) => mapSummary(row)));
    offset += data.length;
  }
  return summaries;
}

export function monthlySummariesQuery(userId: string, year?: number) {
  return queryOptions({
    queryKey: year ? ["reports", userId, year] : ["history", userId],
    queryFn: () => fetchMonthlySummaries(userId, year),
  });
}

export async function invalidateFinanceQueries(queryClient: { invalidateQueries: (options: { queryKey: string[] }) => Promise<void> }) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["finance"] }),
    queryClient.invalidateQueries({ queryKey: ["history"] }),
    queryClient.invalidateQueries({ queryKey: ["reports"] }),
  ]);
}

export async function saveMonthlyRecord(userId: string, monthKey: string, grossRevenue: number, participationPercentage: number) {
  const { error } = await supabase.from("monthly_records").upsert({
    user_id: userId,
    month_key: monthKey,
    gross_revenue: grossRevenue,
    participation_percentage: participationPercentage,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,month_key" });
  if (error) throw error;
}

async function ensureMonthlyRecord(userId: string, monthKey: string) {
  const { error } = await supabase.from("monthly_records").upsert(
    { user_id: userId, month_key: monthKey },
    { onConflict: "user_id,month_key", ignoreDuplicates: true },
  );
  if (error) throw error;
}

export async function saveCommission(userId: string, input: { id?: string; amount: number; description: string; entryDate: string; monthKey: string }) {
  await ensureMonthlyRecord(userId, input.monthKey);
  const values = {
    user_id: userId,
    amount: input.amount,
    description: input.description.trim() || null,
    entry_date: input.entryDate,
    month_key: input.monthKey,
    updated_at: new Date().toISOString(),
  };
  const result = input.id
    ? await supabase.from("commission_entries").update(values).eq("id", input.id).eq("user_id", userId)
    : await supabase.from("commission_entries").insert(values);
  if (result.error) throw result.error;
}

export async function deleteCommission(userId: string, id: string) {
  const { error } = await supabase.from("commission_entries").delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
}

export async function saveReceipt(userId: string, input: { id?: string; amount: number; description: string; paymentDate: string; monthKey: string }) {
  await ensureMonthlyRecord(userId, input.monthKey);
  const values = {
    user_id: userId,
    amount: input.amount,
    description: input.description.trim() || null,
    payment_date: input.paymentDate,
    month_key: input.monthKey,
    updated_at: new Date().toISOString(),
  };
  const result = input.id
    ? await supabase.from("receipt_entries").update(values).eq("id", input.id).eq("user_id", userId)
    : await supabase.from("receipt_entries").insert(values);
  if (result.error) throw result.error;
}

export async function deleteReceipt(userId: string, id: string) {
  const { error } = await supabase.from("receipt_entries").delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
}

function csvCell(value: string | number): string {
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
}

export function createHistoryCsv(summaries: MonthSummary[]): string {
  const header = ["Mês e ano", "Faturamento bruto", "Participação (%)", "Ganhos sobre faturamento", "Comissões", "Total a receber", "Valor recebido", "Saldo pendente", "Status"];
  const rows = summaries.map((summary) => {
    const totals = calculateFinance(summary);
    return [
      formatMonth(summary.monthKey),
      summary.grossRevenue.toFixed(2).replace(".", ","),
      summary.participationPercentage.toFixed(2).replace(".", ","),
      totals.participationEarnings.toFixed(2).replace(".", ","),
      totals.commissionTotal.toFixed(2).replace(".", ","),
      totals.totalDue.toFixed(2).replace(".", ","),
      totals.totalReceived.toFixed(2).replace(".", ","),
      totals.pendingBalance.toFixed(2).replace(".", ","),
      totals.status,
    ];
  });
  return `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n")}`;
}

export function downloadHistoryCsv(summaries: MonthSummary[]) {
  const blob = new Blob([createHistoryCsv(summaries)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `historico-financeiro-${new Date().getFullYear()}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function describeEntry(description: string | null, fallback: string) {
  return description?.trim() || fallback;
}

export { formatCurrency, formatDate, formatMonth };
