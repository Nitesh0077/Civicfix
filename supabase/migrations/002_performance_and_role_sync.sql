-- =========================================================================
-- 002_performance_and_role_sync.sql
-- 1. Performance Indexes for Complaints and Activity
-- 2. JWT Role Sync: Trigger copying profiles.role into auth.users.raw_app_meta_data
-- =========================================================================

-- 1. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_complaints_status 
  ON public.complaints(status);

CREATE INDEX IF NOT EXISTS idx_complaints_created_at_desc 
  ON public.complaints(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_complaints_user_id 
  ON public.complaints(user_id);

CREATE INDEX IF NOT EXISTS idx_complaints_department_id 
  ON public.complaints(department_id);

CREATE INDEX IF NOT EXISTS idx_complaint_activity_comp_created 
  ON public.complaint_activity(complaint_id, created_at);

-- 2. ROLE SYNC TO JWT CLAIMS (auth.users.raw_app_meta_data)
-- Allows Next.js Edge Middleware to verify admin status directly from user.app_metadata.role
-- without querying the public.profiles database table on every navigation request.

CREATE OR REPLACE FUNCTION public.sync_profile_role_to_app_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update if auth_user_id is not null
  IF NEW.auth_user_id IS NOT NULL THEN
    UPDATE auth.users
    SET raw_app_meta_data = 
      COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', NEW.role)
    WHERE id = NEW.auth_user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on INSERT or UPDATE of role
DROP TRIGGER IF EXISTS trg_sync_profile_role ON public.profiles;
CREATE TRIGGER trg_sync_profile_role
AFTER INSERT OR UPDATE OF role ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_profile_role_to_app_metadata();

-- One-time backfill of existing profiles into auth.users.raw_app_meta_data
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN 
    SELECT auth_user_id, role 
    FROM public.profiles 
    WHERE auth_user_id IS NOT NULL 
  LOOP
    UPDATE auth.users
    SET raw_app_meta_data = 
      COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', rec.role)
    WHERE id = rec.auth_user_id;
  END LOOP;
END $$;

