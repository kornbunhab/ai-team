-- Fix RLS policies on api_keys so user upserts work reliably
-- (required because tools read keys server-side)

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users CRUD own keys" ON public.api_keys;

-- Users can read their own key row
CREATE POLICY "Users read own api keys"
ON public.api_keys
FOR SELECT
USING (user_id = auth.uid());

-- Users can insert their own key row
CREATE POLICY "Users insert own api keys"
ON public.api_keys
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Users can update their own key row (needed for upsert)
CREATE POLICY "Users update own api keys"
ON public.api_keys
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Users can delete their own key row (optional but consistent with CRUD)
CREATE POLICY "Users delete own api keys"
ON public.api_keys
FOR DELETE
USING (user_id = auth.uid());