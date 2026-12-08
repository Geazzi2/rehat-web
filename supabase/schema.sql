-- ============================================================================
-- REHAT (Rekayasa Halaman & Tampilan) — Skema Database PostgreSQL Supabase
-- Jalankan seluruh skrip ini di Supabase SQL Editor (idempoten / aman dijalankan ulang).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tabel Pesanan (public.orders)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  order_code TEXT PRIMARY KEY,
  sku TEXT NOT NULL,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  base_price INTEGER NOT NULL DEFAULT 0,
  selected_addons JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_price INTEGER NOT NULL DEFAULT 0,
  final_sla_hours INTEGER NOT NULL DEFAULT 24,
  is_express BOOLEAN NOT NULL DEFAULT false,
  total_revisions INTEGER NOT NULL DEFAULT 1,
  active_months INTEGER,
  has_watermark BOOLEAN NOT NULL DEFAULT false,
  customer_name TEXT NOT NULL,
  customer_wa TEXT NOT NULL,
  brief_text TEXT NOT NULL,
  asset_link TEXT NOT NULL DEFAULT '',
  web_recipient_name TEXT NOT NULL DEFAULT '',
  web_event_title TEXT NOT NULL DEFAULT '',
  attachment_name TEXT NOT NULL DEFAULT '',
  payment_proof_data_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'menunggu_pembayaran'
    CHECK (
      status IN (
        'menunggu_pembayaran',
        'menunggu_verifikasi',
        'diproses',
        'preview_revisi',
        'selesai'
      )
    ),
  deliverable_url TEXT NOT NULL DEFAULT '',
  web_slug TEXT NOT NULL DEFAULT '',
  admin_notes TEXT NOT NULL DEFAULT '',
  client_updates JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS orders_status_idx ON public.orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_web_slug_idx ON public.orders (web_slug);

-- Migrasi idempoten untuk database produksi yang sudah berjalan:
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS client_updates JSONB NOT NULL DEFAULT '[]'::jsonb;

-- ----------------------------------------------------------------------------
-- 2. Tabel Proyek Halaman Web Interaktif (public.web_projects)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.web_projects (
  slug TEXT PRIMARY KEY,
  order_code TEXT NOT NULL DEFAULT '',
  template_type TEXT NOT NULL DEFAULT 'WEB-CRD-01',
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  sender_name TEXT NOT NULL DEFAULT '',
  message_body TEXT NOT NULL DEFAULT '',
  event_date_iso TEXT NOT NULL DEFAULT '',
  event_location TEXT NOT NULL DEFAULT '',
  maps_url TEXT NOT NULL DEFAULT '',
  photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  timeline_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  whatsapp_number TEXT NOT NULL DEFAULT '',
  music_label TEXT NOT NULL DEFAULT '',
  music_url TEXT NOT NULL DEFAULT '',
  remove_watermark BOOLEAN NOT NULL DEFAULT false,
  enable_rsvp BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS web_projects_order_code_idx ON public.web_projects (order_code);
CREATE INDEX IF NOT EXISTS web_projects_updated_at_idx ON public.web_projects (updated_at DESC);

-- ----------------------------------------------------------------------------
-- 3. Tabel RSVP & Buku Ucapan (public.rsvp_entries)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rsvp_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL DEFAULT 'hadir'
    CHECK (attendance IN ('hadir', 'berhalangan')),
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rsvp_entries_slug_created_idx
  ON public.rsvp_entries (slug, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Izin Akses Schema & Tabel (GRANT eksplisit untuk Supabase Data API)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE
  ON TABLE public.orders, public.web_projects
  TO anon, authenticated;

GRANT SELECT, INSERT
  ON TABLE public.rsvp_entries
  TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) — Kebijakan MVP
-- Catatan pasca-MVP: bila admin dipindahkan ke Supabase Auth penuh,
-- batasi kebijakan UPDATE/admin khusus ke peran authenticated / custom claim admin.
-- ----------------------------------------------------------------------------
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvp_entries ENABLE ROW LEVEL SECURITY;

-- Kebijakan orders
DROP POLICY IF EXISTS "orders_select_mvp" ON public.orders;
CREATE POLICY "orders_select_mvp"
  ON public.orders
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "orders_insert_mvp" ON public.orders;
CREATE POLICY "orders_insert_mvp"
  ON public.orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "orders_update_mvp" ON public.orders;
CREATE POLICY "orders_update_mvp"
  ON public.orders
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Kebijakan web_projects
DROP POLICY IF EXISTS "web_projects_select_mvp" ON public.web_projects;
CREATE POLICY "web_projects_select_mvp"
  ON public.web_projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "web_projects_insert_mvp" ON public.web_projects;
CREATE POLICY "web_projects_insert_mvp"
  ON public.web_projects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "web_projects_update_mvp" ON public.web_projects;
CREATE POLICY "web_projects_update_mvp"
  ON public.web_projects
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Kebijakan rsvp_entries
DROP POLICY IF EXISTS "rsvp_entries_select_mvp" ON public.rsvp_entries;
CREATE POLICY "rsvp_entries_select_mvp"
  ON public.rsvp_entries
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "rsvp_entries_insert_mvp" ON public.rsvp_entries;
CREATE POLICY "rsvp_entries_insert_mvp"
  ON public.rsvp_entries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- =============================================================================
-- 6. Supabase Storage: Bucket Publik `deliverables` (Idempoten)
--    Dipakai oleh Admin Studio (/admin) untuk unggah langsung hasil pengerjaan
--    (PDF, PPTX, DOCX, ZIP, Gambar) yang otomatis mengisi kolom `deliverable_url`.
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('deliverables', 'deliverables', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "deliverables_public_read" ON storage.objects;
CREATE POLICY "deliverables_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'deliverables');

DROP POLICY IF EXISTS "deliverables_upload_mvp" ON storage.objects;
CREATE POLICY "deliverables_upload_mvp"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'deliverables');

DROP POLICY IF EXISTS "deliverables_update_mvp" ON storage.objects;
CREATE POLICY "deliverables_update_mvp"
  ON storage.objects
  FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'deliverables')
  WITH CHECK (bucket_id = 'deliverables');
