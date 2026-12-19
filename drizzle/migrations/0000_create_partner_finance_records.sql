CREATE TABLE public.monthly_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  month_key text NOT NULL,
  gross_revenue numeric(14,2) NOT NULL DEFAULT 0,
  participation_percentage numeric(5,2) NOT NULL DEFAULT 4,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT monthly_records_month_key_format CHECK (month_key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  CONSTRAINT monthly_records_gross_revenue_nonnegative CHECK (gross_revenue >= 0),
  CONSTRAINT monthly_records_participation_range CHECK (participation_percentage >= 0 AND participation_percentage <= 100),
  CONSTRAINT monthly_records_user_month_unique UNIQUE (user_id, month_key)
);

CREATE TABLE public.commission_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  month_key text NOT NULL,
  amount numeric(14,2) NOT NULL,
  description text,
  entry_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT commission_entries_month_key_format CHECK (month_key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  CONSTRAINT commission_entries_amount_positive CHECK (amount > 0),
  CONSTRAINT commission_entries_description_length CHECK (description IS NULL OR char_length(description) <= 200)
);

CREATE TABLE public.receipt_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  month_key text NOT NULL,
  amount numeric(14,2) NOT NULL,
  description text,
  payment_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT receipt_entries_month_key_format CHECK (month_key ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  CONSTRAINT receipt_entries_amount_positive CHECK (amount > 0),
  CONSTRAINT receipt_entries_description_length CHECK (description IS NULL OR char_length(description) <= 200)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.monthly_records TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.commission_entries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipt_entries TO authenticated;
GRANT ALL ON public.monthly_records TO service_role;
GRANT ALL ON public.commission_entries TO service_role;
GRANT ALL ON public.receipt_entries TO service_role;

ALTER TABLE public.monthly_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipt_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own monthly records" ON public.monthly_records FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users manage own commission entries" ON public.commission_entries FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users manage own receipt entries" ON public.receipt_entries FOR ALL TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE INDEX monthly_records_user_month_idx ON public.monthly_records (user_id, month_key DESC);
CREATE INDEX commission_entries_user_month_idx ON public.commission_entries (user_id, month_key, entry_date DESC, id);
CREATE INDEX receipt_entries_user_month_idx ON public.receipt_entries (user_id, month_key, payment_date DESC, id);

CREATE VIEW public.monthly_financial_summary
WITH (security_invoker=on) AS
SELECT
  m.id,
  m.user_id,
  m.month_key,
  m.gross_revenue,
  m.participation_percentage,
  COALESCE(c.commission_total, 0)::numeric(14,2) AS commission_total,
  COALESCE(r.received_total, 0)::numeric(14,2) AS received_total,
  m.updated_at
FROM public.monthly_records m
LEFT JOIN (
  SELECT user_id, month_key, SUM(amount) AS commission_total
  FROM public.commission_entries
  GROUP BY user_id, month_key
) c ON c.user_id = m.user_id AND c.month_key = m.month_key
LEFT JOIN (
  SELECT user_id, month_key, SUM(amount) AS received_total
  FROM public.receipt_entries
  GROUP BY user_id, month_key
) r ON r.user_id = m.user_id AND r.month_key = m.month_key;

GRANT SELECT ON public.monthly_financial_summary TO authenticated;
GRANT ALL ON public.monthly_financial_summary TO service_role;