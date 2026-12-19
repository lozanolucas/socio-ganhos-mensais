import { useState } from "react";
import { Input } from "@/components/ui/input";
import { parseMoney } from "@/lib/finance";

interface MoneyInputProps {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  "aria-invalid"?: boolean;
}

export function MoneyInput({ id, value, onValueChange, placeholder = "0,00", prefix = "R$", ...props }: MoneyInputProps) {
  const [focused, setFocused] = useState(false);
  const parsed = parseMoney(value);
  const displayValue = !focused && value && Number.isFinite(parsed)
    ? new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parsed)
    : value;

  return (
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>}
      <Input
        id={id}
        value={displayValue}
        onChange={(event) => onValueChange(event.target.value.replace(/[^\d.,]/g, ""))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        className={prefix ? "pl-10 text-base font-medium tabular-nums" : "text-base font-medium tabular-nums"}
        aria-invalid={props["aria-invalid"]}
      />
    </div>
  );
}
