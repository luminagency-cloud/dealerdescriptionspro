-- =====================================================
-- DealerDescriptionsPro - Database Schema
-- =====================================================
-- This script is IDEMPOTENT and safe to run multiple times.
-- It will create tables if they don't exist and won't affect existing data.
--
-- Run this in Supabase SQL Editor:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Click "New query"
-- 3. Paste this entire file
-- 4. Click "Run"
-- =====================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- DEALERS TABLE
-- =====================================================
-- Stores dealership information and settings
-- One record per Clerk organization (except admin org)

CREATE TABLE IF NOT EXISTS public.dealers (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  clerk_org_id text NOT NULL UNIQUE,
  dealership_name text NOT NULL,
  closing_paragraph text NOT NULL DEFAULT 'This vehicle is available at [Dealership Name], where we''re committed to providing quality pre-owned vehicles and straightforward pricing. Contact us today to schedule a test drive or learn more about our current inventory.',
  description_length integer NOT NULL DEFAULT 4000,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  logo_url text DEFAULT '',
  language text DEFAULT 'en' CHECK (language = ANY (ARRAY['en', 'es', 'fr', 'de'])),
  status text NOT NULL DEFAULT 'active' CHECK (status = ANY (ARRAY['active', 'inactive', 'suspended'])),
  CONSTRAINT dealers_pkey PRIMARY KEY (id)
);

-- Create index on clerk_org_id for faster lookups
CREATE INDEX IF NOT EXISTS dealers_clerk_org_id_idx ON public.dealers(clerk_org_id);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS dealers_status_idx ON public.dealers(status);

-- =====================================================
-- PROMPTS TABLE
-- =====================================================
-- Stores AI prompt templates for generating descriptions
-- Managed by admins, used globally

CREATE TABLE IF NOT EXISTS public.prompts (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  content text NOT NULL,
  is_active boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT prompts_pkey PRIMARY KEY (id)
);

-- Ensure only one prompt is active at a time (enforced at application level)
CREATE INDEX IF NOT EXISTS prompts_is_active_idx ON public.prompts(is_active) WHERE is_active = true;

-- =====================================================
-- WAITLIST TABLE
-- =====================================================
-- Stores email signups for product launch notifications
-- Public access (no auth required to submit)

CREATE TABLE IF NOT EXISTS public.waitlist (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  first_name text NOT NULL,
  email text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status = ANY (ARRAY['pending', 'contacted', 'converted'])),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT waitlist_pkey PRIMARY KEY (id)
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS waitlist_email_idx ON public.waitlist(email);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS waitlist_status_idx ON public.waitlist(status);

-- =====================================================
-- USAGE_LOGS TABLE
-- =====================================================
-- Tracks all AI generations and usage metrics
-- Used for billing, analytics, and audit trail

CREATE TABLE IF NOT EXISTS public.usage_logs (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  clerk_user_id text NOT NULL,
  clerk_org_id text NOT NULL,
  dealer_id uuid,
  input_data text,
  output_text text,
  output_length integer,
  tokens_used integer,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT usage_logs_pkey PRIMARY KEY (id),
  CONSTRAINT usage_logs_dealer_id_fkey FOREIGN KEY (dealer_id)
    REFERENCES public.dealers(id) ON DELETE SET NULL
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS usage_logs_dealer_id_idx ON public.usage_logs(dealer_id);
CREATE INDEX IF NOT EXISTS usage_logs_clerk_org_id_idx ON public.usage_logs(clerk_org_id);
CREATE INDEX IF NOT EXISTS usage_logs_created_at_idx ON public.usage_logs(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================
-- These policies ensure data isolation between dealers
-- and proper access control

-- Enable RLS on all tables
ALTER TABLE public.dealers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- DEALERS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies if they exist (idempotent)
DROP POLICY IF EXISTS "Dealers: Service role has full access" ON public.dealers;
DROP POLICY IF EXISTS "Dealers: Users can view own dealer" ON public.dealers;
DROP POLICY IF EXISTS "Dealers: Users can update own dealer" ON public.dealers;

-- Service role (server-side) has full access
CREATE POLICY "Dealers: Service role has full access"
  ON public.dealers
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can view their own dealer record
CREATE POLICY "Dealers: Users can view own dealer"
  ON public.dealers
  FOR SELECT
  TO authenticated
  USING (
    clerk_org_id = current_setting('request.jwt.claims', true)::json->>'org_id'
  );

-- Authenticated users can update their own dealer record
CREATE POLICY "Dealers: Users can update own dealer"
  ON public.dealers
  FOR UPDATE
  TO authenticated
  USING (
    clerk_org_id = current_setting('request.jwt.claims', true)::json->>'org_id'
  )
  WITH CHECK (
    clerk_org_id = current_setting('request.jwt.claims', true)::json->>'org_id'
  );

-- =====================================================
-- PROMPTS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies if they exist (idempotent)
DROP POLICY IF EXISTS "Prompts: Service role has full access" ON public.prompts;
DROP POLICY IF EXISTS "Prompts: Users can view active prompts" ON public.prompts;

-- Service role (server-side) has full access
CREATE POLICY "Prompts: Service role has full access"
  ON public.prompts
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can view active prompts (read-only)
CREATE POLICY "Prompts: Users can view active prompts"
  ON public.prompts
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- =====================================================
-- USAGE_LOGS TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies if they exist (idempotent)
DROP POLICY IF EXISTS "Logs: Service role has full access" ON public.usage_logs;
DROP POLICY IF EXISTS "Logs: Users can view own org logs" ON public.usage_logs;
DROP POLICY IF EXISTS "Logs: Users can insert own org logs" ON public.usage_logs;

-- Service role (server-side) has full access
CREATE POLICY "Logs: Service role has full access"
  ON public.usage_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Authenticated users can view logs from their own organization
CREATE POLICY "Logs: Users can view own org logs"
  ON public.usage_logs
  FOR SELECT
  TO authenticated
  USING (
    clerk_org_id = current_setting('request.jwt.claims', true)::json->>'org_id'
  );

-- Authenticated users can insert logs for their own organization
CREATE POLICY "Logs: Users can insert own org logs"
  ON public.usage_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    clerk_org_id = current_setting('request.jwt.claims', true)::json->>'org_id'
  );

-- =====================================================
-- WAITLIST TABLE RLS POLICIES
-- =====================================================

-- Drop existing policies if they exist (idempotent)
DROP POLICY IF EXISTS "Waitlist: Service role has full access" ON public.waitlist;
DROP POLICY IF EXISTS "Waitlist: Anyone can insert" ON public.waitlist;

-- Service role (server-side) has full access
CREATE POLICY "Waitlist: Service role has full access"
  ON public.waitlist
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Anyone can insert (no auth required for waitlist signup)
CREATE POLICY "Waitlist: Anyone can insert"
  ON public.waitlist
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for dealers table
DROP TRIGGER IF EXISTS update_dealers_updated_at ON public.dealers;
CREATE TRIGGER update_dealers_updated_at
  BEFORE UPDATE ON public.dealers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for prompts table
DROP TRIGGER IF EXISTS update_prompts_updated_at ON public.prompts;
CREATE TRIGGER update_prompts_updated_at
  BEFORE UPDATE ON public.prompts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- DEFAULT DATA
-- =====================================================

-- Insert default prompt if prompts table is empty
INSERT INTO public.prompts (name, content, is_active)
SELECT
  'Master Prompt',
  'You are an expert automotive copywriter specializing in compelling vehicle descriptions for dealerships.

Generate a professional, engaging vehicle description based on the provided details.

Requirements:
- Target length: {{DESCRIPTION_LENGTH}} characters
- Highlight key features and selling points
- Use persuasive but honest language
- Focus on benefits to the buyer
- Maintain a professional yet enthusiastic tone

Closing paragraph:
{{CLOSING_PARAGRAPH}}

Format the description as a single cohesive narrative without bullet points or section headers.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.prompts);

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Display table counts
DO $$
BEGIN
  RAISE NOTICE '===========================================';
  RAISE NOTICE 'Schema installation complete!';
  RAISE NOTICE '===========================================';
  RAISE NOTICE 'Tables created:';
  RAISE NOTICE '  - dealers';
  RAISE NOTICE '  - prompts';
  RAISE NOTICE '  - waitlist';
  RAISE NOTICE '  - usage_logs';
  RAISE NOTICE '';
  RAISE NOTICE 'Row counts:';
  RAISE NOTICE '  - dealers: %', (SELECT COUNT(*) FROM public.dealers);
  RAISE NOTICE '  - prompts: %', (SELECT COUNT(*) FROM public.prompts);
  RAISE NOTICE '  - waitlist: %', (SELECT COUNT(*) FROM public.waitlist);
  RAISE NOTICE '  - usage_logs: %', (SELECT COUNT(*) FROM public.usage_logs);
  RAISE NOTICE '';
  RAISE NOTICE 'RLS enabled on all tables: ✓';
  RAISE NOTICE 'Indexes created: ✓';
  RAISE NOTICE 'Triggers created: ✓';
  RAISE NOTICE '===========================================';
END $$;
