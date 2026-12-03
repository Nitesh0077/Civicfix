-- ==============================================================================
-- CivicFix - Hardened Row-Level Security (RLS) Policies
-- Migration: 20261111_security_rls_hardening.sql
-- ==============================================================================

-- 1. Enable RLS on core tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

-- 2. Security Definier Helper to verify administrator role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE auth_user_id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- 3. PROFILES POLICIES
-- ------------------------------------------------------------------------------

-- SELECT: Users read only their own profile; admins can read any profile
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = auth_user_id OR public.is_admin());

-- INSERT: Authenticated users can insert their own profile with role 'citizen'
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = auth_user_id AND role = 'citizen');

-- UPDATE: Users can update their own profile, but CANNOT change role unless admin
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = auth_user_id OR public.is_admin())
  WITH CHECK (
    (auth.uid() = auth_user_id AND role = (SELECT p.role FROM public.profiles p WHERE p.id = profiles.id))
    OR public.is_admin()
  );

-- Database Trigger to guarantee role cannot be changed by non-admins
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access Denied: You cannot modify user role permissions.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_prevent_profile_role_escalation ON public.profiles;
CREATE TRIGGER trigger_prevent_profile_role_escalation
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- ------------------------------------------------------------------------------
-- 4. COMPLAINTS POLICIES
-- ------------------------------------------------------------------------------

-- SELECT: Citizens read only their own complaints; admins read all complaints
DROP POLICY IF EXISTS "Citizens read own complaints" ON public.complaints;
CREATE POLICY "Citizens read own complaints"
  ON public.complaints FOR SELECT
  TO authenticated
  USING (
    user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    OR public.is_admin()
  );

-- INSERT: Citizens insert only their own complaints
DROP POLICY IF EXISTS "Citizens insert own complaints" ON public.complaints;
CREATE POLICY "Citizens insert own complaints"
  ON public.complaints FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
  );

-- UPDATE (Admin): Admins can update all complaint columns (status, department, etc.)
DROP POLICY IF EXISTS "Admins update all complaints" ON public.complaints;
CREATE POLICY "Admins update all complaints"
  ON public.complaints FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- UPDATE (Citizen): Citizens can update details of their own complaints,
-- but CANNOT change status or department_id
DROP POLICY IF EXISTS "Citizens update own complaints" ON public.complaints;
CREATE POLICY "Citizens update own complaints"
  ON public.complaints FOR UPDATE
  TO authenticated
  USING (
    user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
  )
  WITH CHECK (
    user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    AND status = (SELECT c.status FROM public.complaints c WHERE c.id = complaints.id)
    AND department_id IS NOT DISTINCT FROM (SELECT c.department_id FROM public.complaints c WHERE c.id = complaints.id)
  );

-- ------------------------------------------------------------------------------
-- 5. COMPLAINT ACTIVITY POLICIES
-- ------------------------------------------------------------------------------

-- SELECT: Users read activities for their own complaints; admins read all
DROP POLICY IF EXISTS "Users read relevant complaint activity" ON public.complaint_activity;
CREATE POLICY "Users read relevant complaint activity"
  ON public.complaint_activity FOR SELECT
  TO authenticated
  USING (
    complaint_id IN (
      SELECT c.id FROM public.complaints c
      JOIN public.profiles p ON c.user_id = p.id
      WHERE p.auth_user_id = auth.uid()
    )
    OR public.is_admin()
  );

-- INSERT: Authenticated users can insert activity for complaints they own or if admin
DROP POLICY IF EXISTS "Users insert complaint activity" ON public.complaint_activity;
CREATE POLICY "Users insert complaint activity"
  ON public.complaint_activity FOR INSERT
  TO authenticated
  WITH CHECK (
    actor_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
    OR public.is_admin()
  );

-- ------------------------------------------------------------------------------
-- 6. DEPARTMENTS POLICIES
-- ------------------------------------------------------------------------------

-- SELECT: Readable by all authenticated users
DROP POLICY IF EXISTS "Departments readable by authenticated users" ON public.departments;
CREATE POLICY "Departments readable by authenticated users"
  ON public.departments FOR SELECT
  TO authenticated
  USING (true);

-- INSERT / UPDATE / DELETE: Writable by admins only
DROP POLICY IF EXISTS "Departments writable by admins only" ON public.departments;
CREATE POLICY "Departments writable by admins only"
  ON public.departments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

