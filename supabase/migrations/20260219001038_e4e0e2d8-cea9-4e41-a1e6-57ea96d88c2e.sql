
-- Fix overly permissive SELECT on subscribers — restrict to authenticated users only
DROP POLICY IF EXISTS "Users can view subscriptions" ON public.subscribers;

CREATE POLICY "Authenticated users can view subscriptions"
  ON public.subscribers FOR SELECT
  TO authenticated
  USING (true);
