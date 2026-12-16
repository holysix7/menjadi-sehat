-- Tabel dipindah dari schema public ke schema sesuai kegunaannya.
-- Isi tabel, index, trigger, dan foreign key ikut pindah.

-- Akun dan sesi login
CREATE SCHEMA auth;
ALTER TABLE public.users SET SCHEMA auth;
ALTER TABLE public.sessions SET SCHEMA auth;
ALTER FUNCTION public.set_updated_at() SET SCHEMA auth;

-- Jadwal dan checklist
CREATE SCHEMA workout;
ALTER TABLE public.plan_versions SET SCHEMA workout;
ALTER TABLE public.checks SET SCHEMA workout;
