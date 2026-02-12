
-- Fix profiles policies: drop restrictive, recreate as permissive
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins update all profiles" ON public.profiles;

CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING ((id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Admins update all profiles"
  ON public.profiles FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix user_roles policies
DROP POLICY IF EXISTS "Users read own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;

CREATE POLICY "Users read own roles"
  ON public.user_roles FOR SELECT
  USING ((user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage roles"
  ON public.user_roles FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix api_keys policies
DROP POLICY IF EXISTS "Users CRUD own keys" ON public.api_keys;
DROP POLICY IF EXISTS "Admins read all keys" ON public.api_keys;

CREATE POLICY "Users CRUD own keys"
  ON public.api_keys FOR ALL
  USING (user_id = auth.uid());

CREATE POLICY "Admins read all keys"
  ON public.api_keys FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix tool_runs policies
DROP POLICY IF EXISTS "Users read own runs" ON public.tool_runs;
DROP POLICY IF EXISTS "Admins read all runs" ON public.tool_runs;

CREATE POLICY "Users read own runs"
  ON public.tool_runs FOR ALL
  USING (user_id = auth.uid());

CREATE POLICY "Admins read all runs"
  ON public.tool_runs FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Fix smtp_settings policies
DROP POLICY IF EXISTS "Only admins can manage SMTP settings" ON public.smtp_settings;

CREATE POLICY "Only admins can manage SMTP settings"
  ON public.smtp_settings FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));
