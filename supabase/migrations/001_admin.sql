-- ==============================================================================
-- CivicFix - Admin Functional Schema & Migration
-- File: supabase/migrations/001_admin.sql
-- ==============================================================================

-- 1. Departments enhancements (status, description, head_name, contact_email, contact_phone)
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS status TEXT CHECK (status IN ('active', 'inactive')) DEFAULT 'active';
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS head_name TEXT;
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE public.departments ADD COLUMN IF NOT EXISTS contact_phone TEXT;

-- Update existing default departments if needed
UPDATE public.departments SET status = 'active' WHERE status IS NULL;
UPDATE public.departments SET description = 'Handles roads, potholes, sidewalks, and related infrastructure.' WHERE name = 'Roads' AND (description IS NULL OR description = '');
UPDATE public.departments SET description = 'Manages solid waste collection, street sweeping, and sanitation.' WHERE name = 'Sanitation' AND (description IS NULL OR description = '');
UPDATE public.departments SET description = 'Oversees streetlights, illumination poles, and electrical lines.' WHERE name = 'Electrical' AND (description IS NULL OR description = '');
UPDATE public.departments SET description = 'Responsible for clean water supply, pipelines, and leakages.' WHERE name = 'Water' AND (description IS NULL OR description = '');
UPDATE public.departments SET description = 'Maintains storm drains, culverts, sewerage, and flood channels.' WHERE name = 'Drainage' AND (description IS NULL OR description = '');

-- 2. Complaints Priority Column
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium';

-- 3. Complaints Performance Indexes
CREATE INDEX IF NOT EXISTS idx_complaints_status_created_at ON public.complaints(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON public.complaints(user_id);
CREATE INDEX IF NOT EXISTS idx_complaints_department_id ON public.complaints(department_id);
CREATE INDEX IF NOT EXISTS idx_complaints_priority ON public.complaints(priority);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON public.complaints(category);

-- 4. Complaint Notes Table (Admin Internal Notes)
CREATE TABLE IF NOT EXISTS public.complaint_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_complaint_notes_complaint_id ON public.complaint_notes(complaint_id);
CREATE INDEX IF NOT EXISTS idx_complaint_notes_created_at ON public.complaint_notes(created_at DESC);

-- 5. RLS for Complaint Notes (Admin Only)
ALTER TABLE public.complaint_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view complaint notes" ON public.complaint_notes;
CREATE POLICY "Admins can view complaint notes"
  ON public.complaint_notes FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert complaint notes" ON public.complaint_notes;
CREATE POLICY "Admins can insert complaint notes"
  ON public.complaint_notes FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update complaint notes" ON public.complaint_notes;
CREATE POLICY "Admins can update complaint notes"
  ON public.complaint_notes FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete complaint notes" ON public.complaint_notes;
CREATE POLICY "Admins can delete complaint notes"
  ON public.complaint_notes FOR DELETE
  TO authenticated
  USING (public.is_admin());

