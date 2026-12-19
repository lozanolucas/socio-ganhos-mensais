import { describe, expect, it } from "vitest";
import { calculateFinance, emptyMonth, formatCurrency, formatDate } from "@/lib/finance";

describe("cálculos financeiros do sócio", () => {
  it("calcula o exemplo de 4% sobre R$ 150.000 mais R$ 1.500 de comissões", () => {
    const summary = { ...emptyMonth("2026-12"), grossRevenue: 150000, commissionTotal: 1500 };
    const totals = calculateFinance(summary);
    expect(totals.participationEarnings).toBe(6000);
    expect(totals.totalDue).toBe(7500);
  });

  it("mantém o mês pendente quando não há recebimento", () => {
    const summary = { ...emptyMonth("2026-12"), grossRevenue: 150000, receivedTotal: 0 };
    expect(calculateFinance(summary).status).toBe("Pendente");
    expect(calculateFinance(summary).pendingBalance).toBe(6000);
  });

  it("marca recebimento parcial e calcula o saldo restante", () => {
    const summary = { ...emptyMonth("2026-12"), grossRevenue: 150000, commissionTotal: 1500, receivedTotal: 3000 };
    const totals = calculateFinance(summary);
    expect(totals.status).toBe("Parcialmente recebido");
    expect(totals.pendingBalance).toBe(4500);
  });

  it("marca como recebido quando os pagamentos cobrem o total", () => {
    const summary = { ...emptyMonth("2026-12"), grossRevenue: 150000, commissionTotal: 1500, receivedTotal: 7500 };
    const totals = calculateFinance(summary);
    expect(totals.status).toBe("Recebido");
    expect(totals.pendingBalance).toBe(0);
  });

  it("formata valores e datas no padrão brasileiro", () => {
    expect(formatCurrency(7500)).toContain("7.500,00");
    expect(formatDate("2026-12-19")).toBe("19/12/2026");
  });
});
