-- Lar et prosjekt høre til både VG1 og VG2.
-- Lim inn i Supabase → SQL Editor → Run. Kjøres én gang. Prosjektene dine endres ikke.
alter table public.prosjekter drop constraint if exists prosjekter_trinn_check;
alter table public.prosjekter add constraint prosjekter_trinn_check
  check (trinn in ('', 'Vg1', 'Vg2', 'Vg1 og Vg2'));
