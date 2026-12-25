-- =====================================================================
-- OPPSETT.SQL – databasen til IM-LINJA
-- ---------------------------------------------------------------------
-- Lim inn HELE filen i Supabase → SQL Editor → Run. Kjøres én gang.
-- Nederst i resultatet får du KLASSEKODEN elevene trenger for å lage konto.
--
-- Det viktigste å vite:
--   * Nettsiden ligger åpent på nettet, så all sikkerhet må ligge HER,
--     ikke i JavaScript. Reglene heter "Row Level Security" (RLS).
--   * Besøkende ser bare prosjekter med status 'publisert'.
--   * En elev ser og endrer bare sine egne prosjekter, og bare mens de
--     er 'utkast'. Er noe sendt inn eller publisert, må eleven trekke
--     det tilbake først. Slik kan ingenting byttes ut etter godkjenning.
--   * Bare lærere kan publisere.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- "privat" er et skjema som nettsiden ikke kan nå direkte
create schema if not exists privat;
grant usage on schema privat to anon, authenticated;

-- ---------- TABELLER -------------------------------------------------

create table public.profiler (
  id        uuid primary key references auth.users(id) on delete cascade,
  navn      text not null check (char_length(navn) between 1 and 60),
  rolle     text not null default 'elev' check (rolle in ('elev','laerer')),
  aktiv     boolean not null default true,        -- false = stengt ute
  opprettet timestamptz not null default now()
);

create table public.prosjekter (
  id             uuid primary key default gen_random_uuid(),
  -- Slettes kontoen, blir prosjektet stående uten eier (f.eks. når elever slutter)
  eier           uuid default auth.uid() references public.profiler(id) on delete set null,
  slug           text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  tittel         text not null check (char_length(tittel) between 1 and 60),
  undertittel    text not null default '' check (char_length(undertittel) <= 120),
  tekst          text not null default '' check (char_length(tekst) <= 6000),
  laget_av       text not null default '' check (char_length(laget_av) <= 160),
  trinn          text not null default '' check (trinn in ('','Vg1','Vg2','Vg1 og Vg2')),
  aar            text not null default '' check (char_length(aar) <= 9),
  verktoy        text not null default '' check (char_length(verktoy) <= 160),
  kategorier     text[] not null default '{}',
  lenke          text not null default '' check (lenke = '' or lenke ~* '^https?://'),
  forside        text not null default '',        -- filstien til forsidebildet
  samtykke       boolean not null default false,  -- eleven har krysset av for samtykke
  status         text not null default 'utkast' check (status in ('utkast','innsendt','publisert')),
  utvalgt        boolean not null default false,  -- lærer: løft frem på forsiden
  tilbakemelding text not null default '' check (char_length(tilbakemelding) <= 1000),
  opprettet      timestamptz not null default now(),
  oppdatert      timestamptz not null default now(),
  publisert_dato timestamptz
);
create index on public.prosjekter (eier);
create index on public.prosjekter (status);

create table public.medier (
  id          uuid primary key default gen_random_uuid(),
  prosjekt_id uuid not null references public.prosjekter(id) on delete cascade,
  type        text not null check (type in ('bilde','video','youtube')),
  sti         text not null check (char_length(sti) between 1 and 300),  -- filsti, eller YouTube-id
  poster      text not null default '',                                  -- stillbilde til video
  tekst       text not null default '' check (char_length(tekst) <= 200),
  rekkefolge  int  not null default 0,
  opprettet   timestamptz not null default now()
);
create index on public.medier (prosjekt_id);

-- Tekstene på forsiden som lærere kan endre
create table public.side (
  id      int primary key default 1 check (id = 1),
  innhold jsonb not null default '{}'
);
insert into public.side default values;

create table privat.oppsett (
  id         int primary key default 1 check (id = 1),
  klassekode text not null
);
-- Tilfeldig startkode. Kan byttes av lærer på nettsiden.
insert into privat.oppsett (klassekode)
values ('IM-' || upper(substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 8)));

-- ---------- HJELPEFUNKSJONER ------------------------------------------
-- "security definer" = kjører med eierens rettigheter, ikke brukerens.
-- "search_path = ''" hindrer at noen lurer inn egne tabeller.

create function privat.er_aktiv() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiler where id = auth.uid() and aktiv) $$;

create function privat.er_laerer() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiler where id = auth.uid() and aktiv and rolle = 'laerer') $$;

-- Eier du prosjektet, og kan det endres nå?
create function privat.kan_endre(p uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select privat.er_laerer() or (privat.er_aktiv() and exists (
     select 1 from public.prosjekter where id = p and eier = auth.uid() and status = 'utkast')) $$;

create function privat.kan_se(p uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select privat.er_laerer() or exists (
     select 1 from public.prosjekter where id = p
     and (status = 'publisert' or (eier = auth.uid() and privat.er_aktiv()))) $$;

-- Er filen i bruk i et prosjekt som er sendt inn eller publisert?
create function privat.fil_laast(fil text) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (
     select 1 from public.medier m join public.prosjekter p on p.id = m.prosjekt_id
     where (m.sti = fil or m.poster = fil) and p.status <> 'utkast') $$;

revoke all on all functions in schema privat from public;
grant execute on function privat.er_aktiv(), privat.er_laerer(), privat.kan_endre(uuid),
  privat.kan_se(uuid), privat.fil_laast(text) to anon, authenticated;

-- ---------- NY KONTO ----------------------------------------------------
-- Kjører når noen registrerer seg. Feil klassekode = kontoen blir ikke laget.
create function privat.ny_bruker() returns trigger
language plpgsql security definer set search_path = '' as $$
declare fasit text;
begin
  select klassekode into fasit from privat.oppsett;
  if fasit = '' or upper(trim(coalesce(new.raw_user_meta_data->>'klassekode',''))) <> upper(fasit) then
    raise exception 'Feil klassekode';
  end if;
  insert into public.profiler (id, navn)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'navn'), ''), 'Elev'), 60));
  return new;
end $$;
revoke all on function privat.ny_bruker() from public;
create trigger ny_bruker after insert on auth.users
  for each row execute function privat.ny_bruker();

-- ---------- VAKT PÅ PROSJEKTENE -----------------------------------------
create function privat.vakt_prosjekt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- auth.uid() er tom når du kjører SQL selv i Supabase – da gjelder ingen sperrer
  if auth.uid() is not null and not privat.er_laerer() then
    if tg_op = 'INSERT' then
      new.eier := auth.uid();
      new.status := 'utkast';
      new.utvalgt := false;
      new.tilbakemelding := '';
      new.publisert_dato := null;
    else
      if old.status <> 'utkast' then
        -- Låst: det eneste eleven kan gjøre er å trekke det tilbake
        if new.status <> 'utkast' then
          raise exception 'Prosjektet er låst. Trekk det tilbake for å endre det.';
        end if;
        new := old;
        new.status := 'utkast';
        new.utvalgt := false;
      else
        new.eier := old.eier;
        new.utvalgt := old.utvalgt;
        new.tilbakemelding := old.tilbakemelding;
        new.publisert_dato := old.publisert_dato;
        if new.status = 'publisert' then
          raise exception 'Bare lærere kan publisere.';
        end if;
        if new.status = 'innsendt' then
          if not new.samtykke then raise exception 'Samtykke mangler.'; end if;
          new.tilbakemelding := '';
        end if;
      end if;
    end if;
  end if;

  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.slug := old.slug;                -- adressen er fast, også om tittelen endres
    new.opprettet := old.opprettet;
  end if;
  if new.status = 'publisert' then
    new.publisert_dato := coalesce(new.publisert_dato, now());
    new.tilbakemelding := '';            -- tilbakemeldinger skal aldri bli synlige utad
  end if;
  new.oppdatert := now();
  return new;
end $$;
revoke all on function privat.vakt_prosjekt() from public;
create trigger vakt_prosjekt before insert or update on public.prosjekter
  for each row execute function privat.vakt_prosjekt();

-- ---------- TILGANG (GRANT) ----------------------------------------------
-- Supabase åpner ikke nye tabeller av seg selv lenger, så det gjøres her.
revoke all on public.profiler, public.prosjekter, public.medier, public.side from anon, authenticated;

-- Besøkende får bare se kolonnene som skal være offentlige (ikke eier o.l.)
grant select (id, slug, tittel, undertittel, tekst, laget_av, trinn, aar, verktoy, kategorier,
              lenke, forside, status, utvalgt, publisert_dato) on public.prosjekter to anon;
grant select on public.medier, public.side to anon;

grant select, insert, update, delete on public.prosjekter, public.medier to authenticated;
grant select, update on public.side to authenticated;
grant select on public.profiler to authenticated;
grant update (navn, rolle, aktiv) on public.profiler to authenticated;

-- ---------- REGLER (RLS) --------------------------------------------------
alter table public.profiler   enable row level security;
alter table public.prosjekter enable row level security;
alter table public.medier     enable row level security;
alter table public.side       enable row level security;
alter table privat.oppsett    enable row level security;

create policy "se egen profil, lærer ser alle" on public.profiler for select to authenticated
  using (id = auth.uid() or privat.er_laerer());
create policy "lærer endrer andre" on public.profiler for update to authenticated
  using (privat.er_laerer() and id <> auth.uid()) with check (privat.er_laerer() and id <> auth.uid());

create policy "alle ser publiserte" on public.prosjekter for select to anon, authenticated
  using (status = 'publisert');
create policy "se egne, lærer ser alle" on public.prosjekter for select to authenticated
  using ((eier = auth.uid() and privat.er_aktiv()) or privat.er_laerer());
create policy "lage prosjekt" on public.prosjekter for insert to authenticated
  with check (privat.er_aktiv() and eier = auth.uid());
create policy "endre egne, lærer alle" on public.prosjekter for update to authenticated
  using ((eier = auth.uid() and privat.er_aktiv()) or privat.er_laerer())
  with check ((eier = auth.uid() and privat.er_aktiv()) or privat.er_laerer());
create policy "slette egne utkast, lærer alle" on public.prosjekter for delete to authenticated
  using (privat.kan_endre(id));

create policy "se medier" on public.medier for select to anon, authenticated
  using (privat.kan_se(prosjekt_id));
create policy "legge til medier" on public.medier for insert to authenticated
  with check (privat.kan_endre(prosjekt_id)
    and (type = 'youtube' or sti like auth.uid()::text || '/%')
    and (poster = '' or poster like auth.uid()::text || '/%'));
create policy "endre medier" on public.medier for update to authenticated
  using (privat.kan_endre(prosjekt_id)) with check (privat.kan_endre(prosjekt_id));
create policy "slette medier" on public.medier for delete to authenticated
  using (privat.kan_endre(prosjekt_id));
-- Bare bildetekst og rekkefølge kan endres på en fil som ligger inne
revoke update on public.medier from authenticated;
grant update (tekst, rekkefolge) on public.medier to authenticated;

create policy "alle leser sidetekst" on public.side for select to anon, authenticated using (true);
create policy "lærer endrer sidetekst" on public.side for update to authenticated
  using (privat.er_laerer()) with check (privat.er_laerer());

-- ---------- FILER (STORAGE) -------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,   -- 50 MB, som er grensen på gratisnivået
        array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;

-- Hver bruker laster opp i sin egen mappe: media/<bruker-id>/fil.jpg
create policy "media: se egne, lærer alle" on storage.objects for select to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or privat.er_laerer()));
create policy "media: laste opp i egen mappe" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and privat.er_aktiv() and (storage.foldername(name))[1] = auth.uid()::text
    and not privat.fil_laast(name));
create policy "media: slette egne ulåste, lærer alle" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (privat.er_laerer() or
    (privat.er_aktiv() and (storage.foldername(name))[1] = auth.uid()::text and not privat.fil_laast(name))));

-- ---------- FUNKSJONER SOM NETTSIDEN KALLER ------------------------------------

-- Gir en tydelig feilmelding i registreringsskjemaet
create function public.sjekk_klassekode(kode text) returns boolean
language sql stable security definer set search_path = '' as
$$ select klassekode <> '' and upper(trim(kode)) = upper(klassekode) from privat.oppsett $$;

create function public.hent_klassekode() returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privat.er_laerer() then raise exception 'Bare for lærere.'; end if;
  return (select klassekode from privat.oppsett);
end $$;

-- Tom kode = ingen nye kontoer kan lages
create function public.sett_klassekode(kode text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not privat.er_laerer() then raise exception 'Bare for lærere.'; end if;
  if trim(kode) <> '' and char_length(trim(kode)) < 6 then raise exception 'Klassekoden må ha minst 6 tegn.'; end if;
  update privat.oppsett set klassekode = trim(kode) where id = 1;
end $$;

create function public.hent_brukere()
returns table (id uuid, navn text, epost text, rolle text, aktiv boolean, opprettet timestamptz, antall bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privat.er_laerer() then raise exception 'Bare for lærere.'; end if;
  return query select p.id, p.navn, u.email::text, p.rolle, p.aktiv, p.opprettet,
    (select count(*) from public.prosjekter x where x.eier = p.id)
    from public.profiler p join auth.users u on u.id = p.id order by p.rolle desc, p.navn;
end $$;

-- Glemt passord: læreren setter et midlertidig passord for eleven
create function public.nytt_passord(bruker uuid, passord text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not privat.er_laerer() then raise exception 'Bare for lærere.'; end if;
  if char_length(passord) < 8 then raise exception 'Passordet må ha minst 8 tegn.'; end if;
  if not exists (select 1 from public.profiler p where p.id = bruker and p.rolle = 'elev') then
    raise exception 'Du kan bare sette nytt passord for elever.';
  end if;
  update auth.users set encrypted_password = extensions.crypt(passord, extensions.gen_salt('bf')), updated_at = now()
   where id = bruker;
  begin
    delete from auth.sessions where user_id = bruker;       -- logg ut overalt
  exception when others then null;
  end;
end $$;

-- Sletter kontoen. Prosjektene blir stående (slett dem først hvis de også skal bort).
create function public.slett_bruker(bruker uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not privat.er_laerer() then raise exception 'Bare for lærere.'; end if;
  if bruker = auth.uid() then raise exception 'Du kan ikke slette din egen konto her.'; end if;
  begin
    update storage.objects set owner = null, owner_id = null where owner_id = bruker::text;
  exception when others then null;
  end;
  delete from auth.users where id = bruker;
end $$;

revoke all on function public.sjekk_klassekode(text), public.hent_klassekode(), public.sett_klassekode(text),
  public.hent_brukere(), public.nytt_passord(uuid,text), public.slett_bruker(uuid) from public, anon, authenticated;
grant execute on function public.sjekk_klassekode(text) to anon, authenticated;
grant execute on function public.hent_klassekode(), public.sett_klassekode(text),
  public.hent_brukere(), public.nytt_passord(uuid,text), public.slett_bruker(uuid) to authenticated;

-- Brukes bare av deg, her i SQL Editor, for å lage den første læreren:
--   select privat.gjor_til_laerer('din@epost.no');
create function privat.gjor_til_laerer(epost text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiler set rolle = 'laerer'
   where id = (select u.id from auth.users u where lower(u.email) = lower(trim(epost)));
  if not found then return 'Fant ingen konto med den e-posten. Registrer deg på nettsiden først.'; end if;
  return 'Ferdig! ' || epost || ' er nå lærer.';
end $$;
revoke all on function privat.gjor_til_laerer(text) from public, anon, authenticated;

notify pgrst, 'reload schema';   -- gjør tabellene kjent for nettsiden med en gang

-- ---------- FERDIG: dette er klassekoden -------------------------------------------
select klassekode as "KLASSEKODE (skriv den ned)" from privat.oppsett;
