-- 1) Create is_admin() helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role_id = 1
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 2) Secure profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_admin_only" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_admin_only" ON public.profiles;

CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_admin_only"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "profiles_delete_admin_only"
  ON public.profiles FOR DELETE TO authenticated
  USING (public.is_admin());

-- 3) Secure tables that exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'yachts') THEN
    ALTER TABLE public.yachts ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "yachts_public_select" ON public.yachts;
    DROP POLICY IF EXISTS "yachts_admin_all" ON public.yachts;
    CREATE POLICY "yachts_public_select" ON public.yachts FOR SELECT TO anon, authenticated USING (true);
    CREATE POLICY "yachts_admin_all" ON public.yachts FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'bookings') THEN
    ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "bookings_select_own_or_admin" ON public.bookings;
    DROP POLICY IF EXISTS "bookings_insert_own" ON public.bookings;
    DROP POLICY IF EXISTS "bookings_admin_update" ON public.bookings;
    CREATE POLICY "bookings_select_own_or_admin" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());
    CREATE POLICY "bookings_insert_own" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "bookings_admin_update" ON public.bookings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'vendors') THEN
    ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "vendors_public_select" ON public.vendors;
    DROP POLICY IF EXISTS "vendors_admin_all" ON public.vendors;
    CREATE POLICY "vendors_public_select" ON public.vendors FOR SELECT TO anon, authenticated USING (true);
    CREATE POLICY "vendors_admin_all" ON public.vendors FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'vendor_dispatches') THEN
    ALTER TABLE public.vendor_dispatches ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "vendor_dispatch_admin_all" ON public.vendor_dispatches;
    CREATE POLICY "vendor_dispatch_admin_all" ON public.vendor_dispatches FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'categories') THEN
    ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "categories_public_select" ON public.categories;
    DROP POLICY IF EXISTS "categories_admin_all" ON public.categories;
    CREATE POLICY "categories_public_select" ON public.categories FOR SELECT TO anon, authenticated USING (true);
    CREATE POLICY "categories_admin_all" ON public.categories FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;
END $$;

-- 4) Audit logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id),
  actor_email text,
  action text NOT NULL,
  table_name text,
  record_id text,
  ip text,
  user_agent text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "audit_logs_admin_select" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_no_client_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_select" ON public.audit_logs FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "audit_logs_no_client_insert" ON public.audit_logs FOR INSERT TO authenticated, anon WITH CHECK (false);
