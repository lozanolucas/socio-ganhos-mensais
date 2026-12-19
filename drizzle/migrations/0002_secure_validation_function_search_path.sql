CREATE OR REPLACE FUNCTION public.validate_financial_entry_month()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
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