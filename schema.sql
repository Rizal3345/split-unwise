-- ====================================================================
-- SPLIT UNWISE - DATABASE SCHEMA MIGRATION
-- ====================================================================
-- Jalankan skrip ini di SQL Editor pada Dashboard Supabase Anda
-- untuk mengaktifkan sinkronisasi online sistem split bill.
-- Skrip ini dirancang agar dapat dijalankan berulang kali (Idempotent).
-- ====================================================================

-- 1. Buat tabel groups untuk menyimpan data grup temporal (termasuk list pengeluaran dan anggota)
CREATE TABLE IF NOT EXISTS public.groups (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    creator TEXT NOT NULL,
    members TEXT[] NOT NULL DEFAULT '{}'::text[],
    expenses JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    wallet_balance NUMERIC NOT NULL DEFAULT 0,
    withdrawn_total NUMERIC NOT NULL DEFAULT 0,
    is_collection_active BOOLEAN NOT NULL DEFAULT false
);

-- RLS untuk tabel groups
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

-- Pastikan kebijakan dihapus terlebih dahulu jika sudah ada sebelum dibuat ulang
DROP POLICY IF EXISTS "Allow public read groups" ON public.groups;
DROP POLICY IF EXISTS "Allow public insert groups" ON public.groups;
DROP POLICY IF EXISTS "Allow public update groups" ON public.groups;
DROP POLICY IF EXISTS "Allow public delete groups" ON public.groups;

CREATE POLICY "Allow public read groups" ON public.groups FOR SELECT USING (true);
CREATE POLICY "Allow public insert groups" ON public.groups FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update groups" ON public.groups FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete groups" ON public.groups FOR DELETE USING (true);

-- 2. Buat tabel group_members untuk daftar anggota grup (legacy/tambahan)
CREATE TABLE IF NOT EXISTS public.group_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Inisialisasi daftar anggota default (Opsional)
INSERT INTO public.group_members (name) 
VALUES ('Anda'), ('Budi'), ('Siti') 
ON CONFLICT (name) DO NOTHING;

-- 3. Buat tabel expenses untuk pencatatan pengeluaran patungan (legacy/tambahan)
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    paid_by TEXT NOT NULL,
    category TEXT NOT NULL,
    participants TEXT[] NOT NULL, -- Menyimpan daftar nama yang ikut patungan
    date TEXT, -- Tanggal transaksi dalam format string (opsional)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tambahkan kebijakan RLS (Row Level Security) untuk table legacy
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Pastikan kebijakan legacy dihapus sebelum dibuat ulang
DROP POLICY IF EXISTS "Allow public read group_members" ON public.group_members;
DROP POLICY IF EXISTS "Allow public insert group_members" ON public.group_members;
DROP POLICY IF EXISTS "Allow public delete group_members" ON public.group_members;

DROP POLICY IF EXISTS "Allow public read expenses" ON public.expenses;
DROP POLICY IF EXISTS "Allow public insert expenses" ON public.expenses;
DROP POLICY IF EXISTS "Allow public delete expenses" ON public.expenses;

CREATE POLICY "Allow public read group_members" ON public.group_members FOR SELECT USING (true);
CREATE POLICY "Allow public insert group_members" ON public.group_members FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete group_members" ON public.group_members FOR DELETE USING (true);

CREATE POLICY "Allow public read expenses" ON public.expenses FOR SELECT USING (true);
CREATE POLICY "Allow public insert expenses" ON public.expenses FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete expenses" ON public.expenses FOR DELETE USING (true);
