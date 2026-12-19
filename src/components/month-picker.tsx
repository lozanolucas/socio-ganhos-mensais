import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MONTHS, monthYear } from "@/lib/finance";

interface MonthPickerProps {
  value: string;
  onChange: (monthKey: string) => void;
}

export function MonthPicker({ value, onChange }: MonthPickerProps) {
  const { month, year } = monthYear(value);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, index) => currentYear - 5 + index);
  if (!years.includes(year)) years.push(year);
  years.sort((a, b) => b - a);

  function shiftMonth(amount: number) {
    const next = new Date(year, month - 1 + amount, 1);
    onChange(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
  }

  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
      <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={() => shiftMonth(-1)} aria-label="Mês anterior">
        <ChevronLeft className="size-4" />
      </Button>
      <CalendarDays className="ml-1 size-4 shrink-0 text-muted-foreground" />
      <Select value={String(month)} onValueChange={(nextMonth) => onChange(`${year}-${nextMonth.padStart(2, "0")}`)}>
        <SelectTrigger className="h-8 w-[104px] border-0 bg-transparent px-2 shadow-none focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map((name, index) => <SelectItem key={name} value={String(index + 1)}>{name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={String(year)} onValueChange={(nextYear) => onChange(`${nextYear}-${String(month).padStart(2, "0")}`)}>
        <SelectTrigger className="h-8 w-[78px] border-0 bg-transparent px-2 shadow-none focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((item) => <SelectItem key={item} value={String(item)}>{item}</SelectItem>)}
        </SelectContent>
      </Select>
      <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={() => shiftMonth(1)} aria-label="Próximo mês">
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
