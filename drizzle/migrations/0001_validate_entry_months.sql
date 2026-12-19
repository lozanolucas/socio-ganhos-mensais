CREATE OR REPLACE FUNCTION public.validate_financial_entry_month()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  entry_month text;
BEGIN
  IF TG_TABLE_NAME = 'commission_entries' THEN
    entry_month := to_char(NEW.entry_date, 'YYYY-MM');
  ELSE
    entry_month := to_char(NEW.payment_date, 'YYYY-MM');
  END IF;

  IF entry_month IS NULL OR entry_month <> NEW.month_key THEN
    RAISE EXCEPTION 'A data deve pertencer ao mês do lançamento.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER commission_entries_validate_month
BEFORE INSERT OR UPDATE ON public.commission_entries
FOR EACH ROW EXECUTE FUNCTION public.validate_financial_entry_month();

CREATE TRIGGER receipt_entries_validate_month
BEFORE INSERT OR UPDATE ON public.receipt_entries
FOR EACH ROW EXECUTE FUNCTION public.validate_financial_entry_month();