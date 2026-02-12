
-- Create payment_logs table for KHQR transactions
CREATE TABLE public.payment_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  tran_id TEXT NOT NULL,
  qr_string TEXT NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  client_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  request_time TEXT NOT NULL,
  hash TEXT NOT NULL,
  status INTEGER NOT NULL DEFAULT 1, -- 1=pending, 2=paid
  status_text TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payment_logs ENABLE ROW LEVEL SECURITY;

-- Users can read their own payment logs
CREATE POLICY "Users read own payments"
  ON public.payment_logs FOR SELECT
  USING (user_id = auth.uid());

-- Allow insert from edge functions (service role) - users can see their own
CREATE POLICY "Users insert own payments"
  ON public.payment_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can read all
CREATE POLICY "Admins read all payments"
  ON public.payment_logs FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow update from service role (for status updates)
CREATE POLICY "Service role updates payments"
  ON public.payment_logs FOR UPDATE
  USING (user_id = auth.uid());

-- Trigger for updated_at
CREATE TRIGGER update_payment_logs_updated_at
  BEFORE UPDATE ON public.payment_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
