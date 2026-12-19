export const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

export type PaymentStatus = "Pendente" | "Parcialmente recebido" | "Recebido";

export interface MonthSummary {
  id: string | null;
  monthKey: string;
  grossRevenue: number;
  participationPercentage: number;
  commissionTotal: number;
  receivedTotal: number;
}

export interface FinanceTotals {
  participationEarnings: number;
  commissionTotal: number;
  totalDue: number;
  totalReceived: number;
  pendingBalance: number;
  status: PaymentStatus;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateFinance(summary: MonthSummary): FinanceTotals {
  const participationEarnings = roundMoney(
    summary.grossRevenue * summary.participationPercentage / 100,
  );
  const commissionTotal = roundMoney(summary.commissionTotal);
  const totalDue = roundMoney(participationEarnings + commissionTotal);
  const totalReceived = roundMoney(summary.receivedTotal);
  const pendingBalance = roundMoney(Math.max(totalDue - totalReceived, 0));
  const status: PaymentStatus = totalReceived <= 0
    ? "Pendente"
    : pendingBalance <= 0
      ? "Recebido"
      : "Parcialmente recebido";

  return { participationEarnings, commissionTotal, totalDue, totalReceived, pendingBalance, status };
}

export function emptyMonth(monthKey: string): MonthSummary {
  return {
    id: null,
    monthKey,
    grossRevenue: 0,
    participationPercentage: 4,
    commissionTotal: 0,
    receivedTotal: 0,
  };
}

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function normalizeMonthKey(value: string | undefined): string {
  return value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : currentMonthKey();
}

export function formatMonth(monthKey: string, short = false): string {
  const [year, month] = monthKey.split("-");
  const monthName = MONTHS[Number(month) - 1] ?? "";
  return `${short ? monthName.slice(0, 3) : monthName} ${short ? "" : "de "}${year}`.trim();
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day ?? ""}/${month ?? ""}/${year ?? ""}`;
}

export function parseMoney(value: string): number {
  const clean = value.replace(/[^\d.,-]/g, "").trim();
  if (!clean) return 0;
  let normalized = clean;
  if (clean.includes(",")) {
    normalized = clean.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(clean)) {
    normalized = clean.replace(/\./g, "");
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function numberToInput(value: number): string {
  return value === 0 ? "" : value.toFixed(2).replace(".", ",");
}

export function dateForMonth(monthKey: string): string {
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  if (todayKey === monthKey) {
    return `${monthKey}-${String(today.getDate()).padStart(2, "0")}`;
  }
  return `${monthKey}-01`;
}

export function monthYear(monthKey: string): { month: number; year: number } {
  const [year, month] = monthKey.split("-");
  return { year: Number(year), month: Number(month) };
}
