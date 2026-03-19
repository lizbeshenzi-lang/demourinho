
-- =====================================================
-- FIX: Convert all RESTRICTIVE policies to PERMISSIVE
-- and fix insecure bookings INSERT policy
-- =====================================================

-- ai_reports: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can view all ai_reports" ON public.ai_reports;
DROP POLICY IF EXISTS "Users can insert their own reports" ON public.ai_reports;
DROP POLICY IF EXISTS "Users can view their own reports" ON public.ai_reports;

CREATE POLICY "Users can view their own reports" ON public.ai_reports
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all ai_reports" ON public.ai_reports
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can insert their own reports" ON public.ai_reports
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- bookings: Drop and recreate as PERMISSIVE, fix INSERT policy
DROP POLICY IF EXISTS "Admins can update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can insert bookings" ON public.bookings;
DROP POLICY IF EXISTS "Users can view their own bookings" ON public.bookings;

CREATE POLICY "Users can view their own bookings" ON public.bookings
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bookings" ON public.bookings
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can insert bookings" ON public.bookings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update bookings" ON public.bookings
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- course_progress: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can view all progress" ON public.course_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON public.course_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON public.course_progress;
DROP POLICY IF EXISTS "Users can view own progress" ON public.course_progress;

CREATE POLICY "Users can view own progress" ON public.course_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all progress" ON public.course_progress
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can insert own progress" ON public.course_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.course_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- payments: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can update payments" ON public.payments;
DROP POLICY IF EXISTS "Admins can view all payments" ON public.payments;
DROP POLICY IF EXISTS "Users can insert own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;

CREATE POLICY "Users can view own payments" ON public.payments
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all payments" ON public.payments
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can insert own payments" ON public.payments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update payments" ON public.payments
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- profiles: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- subscribers: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can view all subscribers" ON public.subscribers;
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.subscribers;
DROP POLICY IF EXISTS "Anon can subscribe" ON public.subscribers;

CREATE POLICY "Admins can view all subscribers" ON public.subscribers
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can subscribe" ON public.subscribers
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Anon can subscribe" ON public.subscribers
  FOR INSERT TO anon WITH CHECK (true);

-- user_roles: Drop and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON public.user_roles
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
