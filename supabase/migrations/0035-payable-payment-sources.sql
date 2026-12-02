BEGIN;

ALTER TABLE public.payables
  ADD COLUMN IF NOT EXISTS payment_source text NOT NULL DEFAULT ''
    CHECK (char_length(payment_source) <= 120);

ALTER TABLE public.company_settings
  ADD COLUMN IF NOT EXISTS payment_source_options jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(payment_source_options) = 'array');

CREATE OR REPLACE FUNCTION public.pay_payable_with_source(
  p_company_id uuid,
  p_payable_id uuid,
  p_payment_source text
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_source text := nullif(btrim(coalesce(p_payment_source, '')), '');
  v_options jsonb;
BEGIN
  IF v_source IS NOT NULL AND char_length(v_source) > 120 THEN
    RAISE EXCEPTION 'Local/meio/banco do pagamento excede 120 caracteres.';
  END IF;

  INSERT INTO public.company_settings (company_id)
  VALUES (p_company_id)
  ON CONFLICT (company_id) DO NOTHING;

  SELECT payment_source_options
  INTO v_options
  FROM public.company_settings
  WHERE company_id = p_company_id
  FOR UPDATE;

  IF v_options IS NULL OR jsonb_typeof(v_options) <> 'array' THEN
    v_options := '[]'::jsonb;
  END IF;

  UPDATE public.payables
  SET status = 'PAID',
      payment_source = coalesce(v_source, ''),
      paid_at = now(),
      updated_at = now()
  WHERE company_id = p_company_id
    AND id = p_payable_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF v_source IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM jsonb_array_elements_text(v_options) AS options(value)
    WHERE lower(btrim(options.value)) = lower(v_source)
  ) THEN
    UPDATE public.company_settings
    SET payment_source_options = v_options || jsonb_build_array(v_source)
    WHERE company_id = p_company_id;
  END IF;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.pay_payable_with_source(uuid, uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pay_payable_with_source(uuid, uuid, text) TO service_role;

COMMIT;
