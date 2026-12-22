/* =====================================================================
   LAGER.JS – alt som hentes og lagres
   ---------------------------------------------------------------------
   Resten av nettsiden snakker bare med objektet «Lager». Bak det ligger
   to utgaver med nøyaktig de samme funksjonene:

     SupabaseLager   den ekte: kontoer, database og filer hos Supabase
     DemoLager       til utprøving: alt lagres i denne nettleseren (IndexedDB)

   config.js avgjør hvilken som brukes.

   HUSK: JavaScript i nettleseren kan alltid endres av den som sitter der.
   Sjekkene her er bare for å gi gode beskjeder. Det som faktisk stopper
   noen, er reglene i supabase/oppsett.sql.
   ===================================================================== */
const Lager = (() => {

  const MAKS_FIL = 50 * 1024 * 1024;          // 50 MB (grensen på Supabase sitt gratisnivå)
  const FELT = ["tittel", "undertittel", "tekst", "laget_av", "trinn", "aar", "verktoy", "kategorier", "lenke", "forside", "samtykke"];
  const OFFENTLIG = "id,slug,tittel,undertittel,tekst,laget_av,trinn,aar,verktoy,kategorier,lenke,forside,status,utvalgt,publisert_dato";

  const nyId = () => crypto.randomUUID ? crypto.randomUUID()
    : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
  const velg = (o, felt) => Object.fromEntries(felt.filter(f => f in o).map(f => [f, o[f]]));

  // "Mitt første spill" → "mitt-forste-spill-k7qf" (fire tilfeldige tegn gjør adressen unik)
  function lagSlug(t) {
    const s = t.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
    return (s || "prosjekt") + "-" + nyId().replace(/-/g, "").slice(0, 4);
  }

  // Finner video-id-en i en YouTube-lenke, eller null
  function youtubeId(url) {
    const m = String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  }

  // Utvalgte først, deretter de nyeste
  const sorter = l => l.sort((a, b) => (b.utvalgt - a.utvalgt) || String(b.publisert_dato || b.oppdatert || "").localeCompare(String(a.publisert_dato || a.oppdatert || "")));

  /* -------------------------------------------------------------------
     GJØR FILER KLARE FØR OPPLASTING
     Bilder tegnes på nytt i maks 2000 px. Det sparer plass, og fjerner
     skjult informasjon i bildet, blant annet GPS-posisjonen fra mobilen.
     ------------------------------------------------------------------- */
  async function klargjor(fil) {
    if (fil.type.startsWith("video/")) return klargjorVideo(fil);
    if (!fil.type.startsWith("image/") || fil.type === "image/svg+xml")
      throw new Error(`«${fil.name}» er ikke et bilde eller en video vi kan bruke. Prøv JPG, PNG eller MP4.`);
    if (fil.type === "image/gif") {                       // GIF beholdes som den er, ellers stopper animasjonen
      if (fil.size > 10 * 1024 * 1024) throw new Error(`«${fil.name}» er for stor. En GIF kan være maks 10 MB.`);
      return { blob: fil, ext: "gif", type: "bilde" };
    }
    let b;
    try { b = await createImageBitmap(fil, { imageOrientation: "from-image" }); }
    catch (_) { throw new Error(`Klarte ikke å åpne «${fil.name}». Er det et HEIC-bilde fra iPhone, må det lagres som JPG først.`); }
    return { blob: await tegn(b, b.width, b.height, 2000), ext: "jpg", type: "bilde" };
  }

  async function tegn(kilde, w, h, maks) {
    const s = Math.min(1, maks / Math.max(w, h)), c = document.createElement("canvas");
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);      // gjennomsiktige PNG-er får hvit bakgrunn
    x.drawImage(kilde, 0, 0, c.width, c.height);
    return new Promise((ok, feil) => c.toBlob(b => b ? ok(b) : feil(new Error("Klarte ikke å gjøre bildet klart.")), "image/jpeg", .86));
  }

  // Video lastes opp som den er. Vi lager et stillbilde som vises før den spilles.
  function klargjorVideo(fil) {
    const ext = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }[fil.type];
    if (!ext) throw new Error(`«${fil.name}» har et videoformat vi ikke støtter. Eksporter som MP4 (H.264).`);
    if (fil.size > MAKS_FIL) throw new Error(`«${fil.name}» er ${Math.round(fil.size / 1048576)} MB. Maks er 50 MB. Eksporter i lavere kvalitet, eller legg den på YouTube og lim inn lenken.`);
    return new Promise((ok, feil) => {
      const v = document.createElement("video"), url = URL.createObjectURL(fil);
      const slutt = f => { clearTimeout(tid); URL.revokeObjectURL(url); f(); };
      const nei = () => slutt(() => feil(new Error(`Nettleseren klarer ikke å spille av «${fil.name}». Eksporter som MP4 (H.264).`)));
      const tid = setTimeout(nei, 20000);
      v.muted = true; v.playsInline = true; v.preload = "auto";
      v.onerror = nei;
      v.onloadeddata = () => { if (!v.videoWidth) return nei(); v.currentTime = Math.min(1, (v.duration || 2) / 3); };
      v.onseeked = async () => {
        let poster = null;
        try { poster = await tegn(v, v.videoWidth, v.videoHeight, 1400); } catch (_) {}
        slutt(() => ok({ blob: fil, ext, type: "video", poster }));
      };
      v.src = url;
    });
  }

  /* ===================================================================
     1) DEN EKTE: SUPABASE
     =================================================================== */
  function SupabaseLager() {
    // Limte noen inn adressen til kontrollpanelet, finner vi riktig adresse selv
    const panel = CONFIG.url.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/);
    const url = panel ? "https://" + panel[1] + ".supabase.co" : new URL(CONFIG.url.trim()).origin;
    const db = supabase.createClient(url, CONFIG.nokkel.trim());
    const adresse = sti => sti ? db.storage.from("media").getPublicUrl(sti).data.publicUrl : "";
    let meg = null;

    // Kaster en forståelig feil hvis noe gikk galt, ellers returneres dataene
    async function sjekk(lofte) {
      const { data, error } = await lofte;
      if (error) throw new Error(oversett(error));
      return data;
    }
    function oversett(e) {
      const t = e.message || "", k = e.code || "";
      if (k === "invalid_credentials" || /invalid login/i.test(t)) return "Feil e-post eller passord.";
      if (k === "user_already_exists" || /already registered/i.test(t)) return "Det finnes allerede en konto med denne e-posten. Prøv å logge inn.";
      if (k === "weak_password" || /password should/i.test(t)) return "Passordet er for svakt. Bruk minst 8 tegn.";
      if (k === "same_password") return "Det nye passordet må være et annet enn det gamle.";
      if (k === "email_address_invalid") return "E-postadressen ser ikke riktig ut.";
      if (k === "email_not_confirmed") return "Kontoen er ikke bekreftet. Læreren må slå av «Confirm email» i Supabase (se README).";
      if (e.status === 429 || /rate limit/i.test(t)) return "Mange prøver samtidig akkurat nå. Vent et par minutter og prøv igjen.";
      if (/database error saving/i.test(t)) return "Kontoen ble ikke laget. Sjekk klassekoden.";
      if (/failed to fetch|networkerror|load failed/i.test(t)) return "Får ikke kontakt med databasen. Sjekk nettet og prøv igjen.";
      if (/row-level security/i.test(t)) return "Du har ikke tilgang til dette, eller prosjektet er låst.";
      if (/exceeded the maximum/i.test(t)) return "Filen er for stor. Maks er 50 MB.";
      if (/Failed to send|JWT/i.test(t)) return "Du er logget ut. Logg inn på nytt.";
      return t || "Noe gikk galt. Prøv igjen.";
    }

    const pynt = p => ({
      ...p,
      medier: (p.medier || []).sort((a, b) => a.rekkefolge - b.rekkefolge).map(m => ({ ...m,
        url: m.type === "youtube" ? m.sti : adresse(m.sti), posterUrl: adresse(m.poster) }))
    });

    async function hentMeg() {
      const { data } = await db.auth.getSession();
      if (!data.session) return meg = null;
      const p = await sjekk(db.from("profiler").select("*").eq("id", data.session.user.id).maybeSingle());
      if (!p || !p.aktiv) { await db.auth.signOut(); throw new Error("Kontoen er stengt. Snakk med læreren din."); }
      return meg = { ...p, epost: data.session.user.email };
    }

    return {
      demo: false,
      async offentlig() {
        const [p, s] = await Promise.all([
          sjekk(db.from("prosjekter").select(OFFENTLIG + ",medier(*)").eq("status", "publisert")),
          sjekk(db.from("side").select("innhold").maybeSingle())]);
        return { prosjekter: sorter(p.map(pynt)), side: (s && s.innhold) || {} };
      },
      meg: hentMeg,
      async registrer({ navn, epost, passord, kode }) {
        if (!await sjekk(db.rpc("sjekk_klassekode", { kode }))) throw new Error("Klassekoden stemmer ikke. Spør læreren din.");
        const d = await sjekk(db.auth.signUp({ email: epost.trim(), password: passord, options: { data: { navn: navn.trim(), klassekode: kode.trim() } } }));
        if (!d.session) throw new Error("Kontoen er laget, men må bekreftes på e-post. Læreren kan slå av dette i Supabase (se README).");
        return hentMeg();
      },
      async loggInn(epost, passord) { await sjekk(db.auth.signInWithPassword({ email: epost.trim(), password: passord })); return hentMeg(); },
      async loggUt() { await db.auth.signOut({ scope: "local" }); meg = null; },
      async byttPassord(nytt) { await sjekk(db.auth.updateUser({ password: nytt })); },

      async mine() { return sorter((await sjekk(db.from("prosjekter").select("*,medier(*)").eq("eier", meg.id))).map(pynt)); },
      async alle() { return sorter((await sjekk(db.from("prosjekter").select("*,medier(*)"))).map(pynt)); },
      async ett(id) {
        const p = await sjekk(db.from("prosjekter").select("*,medier(*)").eq("id", id).maybeSingle());
        if (!p) throw new Error("Fant ikke prosjektet.");
        return pynt(p);
      },
      async fraSlug(slug) {
        const p = await sjekk(db.from("prosjekter").select("*,medier(*)").eq("slug", slug).maybeSingle());
        return p && pynt(p);
      },
      async nytt(felt) {
        return pynt(await sjekk(db.from("prosjekter").insert({ ...velg(felt, FELT), eier: meg.id, slug: lagSlug(felt.tittel) }).select("*,medier(*)").single()));
      },
      async lagre(id, felt) {
        const d = await sjekk(db.from("prosjekter").update(velg(felt, FELT)).eq("id", id).select("id"));
        if (!d.length) throw new Error("Endringen ble ikke lagret. Prosjektet kan være låst.");
      },
      async status(id, status, tilbakemelding) {
        const e = { status };
        if (tilbakemelding !== undefined) e.tilbakemelding = tilbakemelding;
        const d = await sjekk(db.from("prosjekter").update(e).eq("id", id).select("id"));
        if (!d.length) throw new Error("Klarte ikke å endre status.");
      },
      async utvalgt(id, ja) { await sjekk(db.from("prosjekter").update({ utvalgt: ja }).eq("id", id)); },
      async slett(p) {
        // Filene først (mens prosjektet fortsatt finnes), så selve prosjektet
        const filer = p.medier.filter(m => m.type !== "youtube").flatMap(m => [m.sti, m.poster]).filter(Boolean);
        if (filer.length) await sjekk(db.storage.from("media").remove(filer));
        const d = await sjekk(db.from("prosjekter").delete().eq("id", p.id).select("id"));
        if (!d.length) throw new Error("Prosjektet ble ikke slettet. Trekk det tilbake først.");
      },

      async lastOpp(prosjektId, fil, nr) {
        const k = await klargjor(fil), navn = meg.id + "/" + nyId();
        const send = async (sti, blob) => { await sjekk(db.storage.from("media").upload(sti, blob, { contentType: blob.type, cacheControl: "31536000" })); return sti; };
        const sti = await send(navn + "." + k.ext, k.blob);
        const poster = k.poster ? await send(navn + "-still.jpg", k.poster) : "";
        try {
          return pynt({ medier: [await sjekk(db.from("medier").insert({ prosjekt_id: prosjektId, type: k.type, sti, poster, rekkefolge: nr }).select().single())] }).medier[0];
        } catch (e) { await db.storage.from("media").remove([sti, poster].filter(Boolean)); throw e; }
      },
      async youtube(prosjektId, url, nr) {
        const sti = youtubeId(url);
        if (!sti) throw new Error("Det ser ikke ut som en YouTube-lenke.");
        return pynt({ medier: [await sjekk(db.from("medier").insert({ prosjekt_id: prosjektId, type: "youtube", sti, rekkefolge: nr }).select().single())] }).medier[0];
      },
      async lagreMedie(m, felt) { await sjekk(db.from("medier").update(velg(felt, ["tekst", "rekkefolge"])).eq("id", m.id)); },
      async slettMedie(m) {
        if (m.type !== "youtube") await sjekk(db.storage.from("media").remove([m.sti, m.poster].filter(Boolean)));
        await sjekk(db.from("medier").delete().eq("id", m.id));
      },

      brukere: () => sjekk(db.rpc("hent_brukere")),
      async endreBruker(id, felt) { await sjekk(db.from("profiler").update(velg(felt, ["rolle", "aktiv", "navn"])).eq("id", id)); },
      nyttPassord: (bruker, passord) => sjekk(db.rpc("nytt_passord", { bruker, passord })),
      slettBruker: bruker => sjekk(db.rpc("slett_bruker", { bruker })),
      kode: () => sjekk(db.rpc("hent_klassekode")),
      settKode: kode => sjekk(db.rpc("sett_klassekode", { kode })),
      async lagreSide(innhold) { await sjekk(db.from("side").update({ innhold }).eq("id", 1)); }
    };
  }

  /* ===================================================================
     2) DEMO: ALT I NETTLESEREN
     Hele «databasen» er ett objekt i IndexedDB (som også tåler filer).
     =================================================================== */
  function DemoLager() {
    let T = null, meg = null;                 // T = tilstanden (brukere, prosjekter, sidetekst)
    const adresser = new Map();               // blob → midlertidig adresse

    const apne = () => new Promise((ok, feil) => {
      const r = indexedDB.open("im-linja-demo", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("t");
      r.onsuccess = () => ok(r.result); r.onerror = () => feil(r.error);
    });
    async function kjor(modus, gjor) {
      const d = await apne();
      return new Promise((ok, feil) => {
        const tx = d.transaction("t", modus), r = gjor(tx.objectStore("t"));
        tx.oncomplete = () => { d.close(); ok(r.result); };
        tx.onerror = tx.onabort = () => { d.close(); feil(tx.error); };
      });
    }
    const les = () => kjor("readonly", s => s.get("alt"));
    // Uten IndexedDB (f.eks. noen private vinduer) lever demoen bare til siden lukkes
    const lagre = () => kjor("readwrite", s => s.put(T, "alt")).catch(() => {});
    async function klar() {
      if (T) return;
      T = await les().catch(() => null);
      if (T) return;
      T = { kode: "DEMO-2026", side: {}, prosjekter: structuredClone(EKSEMPLER), brukere: [
        { id: "demo-elev", navn: "Eksempelelev", epost: "elev@demo.no", hash: null, rolle: "elev", aktiv: true, opprettet: "2026-08-17" },
        { id: "demo-laerer", navn: "Eksempellærer", epost: "laerer@demo.no", hash: null, rolle: "laerer", aktiv: true, opprettet: "2026-08-17" }] };
      await lagre();
    }
    async function hash(epost, passord) {
      if (!crypto.subtle) return "x" + passord.length;
      const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(epost.toLowerCase() + ":" + passord));
      return [...new Uint8Array(h)].map(b => b.toString(16)).join("");
    }
    const url = v => {
      if (!(v instanceof Blob)) return v || "";
      if (!adresser.has(v)) adresser.set(v, URL.createObjectURL(v));
      return adresser.get(v);
    };
    const pynt = p => ({ ...p, kategorier: [...p.kategorier],
      medier: [...p.medier].sort((a, b) => a.rekkefolge - b.rekkefolge).map(m => ({ ...m, url: url(m.blob || m.sti), posterUrl: url(m.posterBlob || m.poster) })) });
    const finn = id => { const p = T.prosjekter.find(x => x.id === id); if (!p) throw new Error("Fant ikke prosjektet."); return p; };
    const laerer = () => { if (!meg || meg.rolle !== "laerer") throw new Error("Bare for lærere."); };
    const kanEndre = p => { if (meg.rolle !== "laerer" && (p.eier !== meg.id || p.status !== "utkast")) throw new Error("Prosjektet er låst. Trekk det tilbake for å endre det."); };
    const okt = id => { try { id ? sessionStorage.setItem("im-demo", id) : sessionStorage.removeItem("im-demo"); } catch (_) {} };
    async function hentMeg() {
      await klar();
      let id = null; try { id = sessionStorage.getItem("im-demo"); } catch (_) {}
      return meg = T.brukere.find(b => b.id === id && b.aktiv) || null;
    }
    async function leggTil(prosjektId, m) { const p = finn(prosjektId); kanEndre(p); p.medier.push(m); await lagre(); return pynt({ ...p, medier: [m] }).medier[0]; }

    return {
      demo: true,
      async offentlig() { await klar(); return { prosjekter: sorter(T.prosjekter.filter(p => p.status === "publisert").map(pynt)), side: T.side }; },
      meg: hentMeg,
      async provSom(rolle) { await klar(); meg = T.brukere.find(b => b.id === "demo-" + rolle); okt(meg.id); return meg; },
      async nullstill() { T = null; okt(null); await kjor("readwrite", s => s.clear()).catch(() => {}); },
      async registrer({ navn, epost, passord, kode }) {
        await klar(); epost = epost.trim().toLowerCase();
        if (!T.kode || kode.trim().toUpperCase() !== T.kode.toUpperCase()) throw new Error("Klassekoden stemmer ikke. I demoen er den " + (T.kode || "slått av") + ".");
        if (T.brukere.some(b => b.epost === epost)) throw new Error("Det finnes allerede en konto med denne e-posten. Prøv å logge inn.");
        meg = { id: nyId(), navn: navn.trim(), epost, hash: await hash(epost, passord), rolle: "elev", aktiv: true, opprettet: new Date().toISOString() };
        T.brukere.push(meg); await lagre(); okt(meg.id); return meg;
      },
      async loggInn(epost, passord) {
        await klar(); epost = epost.trim().toLowerCase();
        const b = T.brukere.find(x => x.epost === epost), h = await hash(epost, passord);
        if (!b || b.hash !== h) throw new Error("Feil e-post eller passord.");
        if (!b.aktiv) throw new Error("Kontoen er stengt. Snakk med læreren din.");
        okt(b.id); return meg = b;
      },
      async loggUt() { okt(null); meg = null; },
      async byttPassord(nytt) { meg.hash = await hash(meg.epost, nytt); await lagre(); },

      async mine() { return sorter(T.prosjekter.filter(p => p.eier === meg.id).map(pynt)); },
      async alle() { laerer(); return sorter(T.prosjekter.map(pynt)); },
      async ett(id) { return pynt(finn(id)); },
      async fraSlug(slug) { await hentMeg(); const p = T.prosjekter.find(x => x.slug === slug && (x.status === "publisert" || (meg && (meg.rolle === "laerer" || x.eier === meg.id)))); return p ? pynt(p) : null; },
      async nytt(felt) {
        const p = { undertittel: "", tekst: "", laget_av: "", trinn: "", aar: "", verktoy: "", kategorier: [], lenke: "", forside: "", samtykke: false, ...velg(felt, FELT),
          id: nyId(), eier: meg.id, slug: lagSlug(felt.tittel), status: "utkast", utvalgt: false, tilbakemelding: "", medier: [], oppdatert: new Date().toISOString() };
        T.prosjekter.push(p); await lagre(); return pynt(p);
      },
      async lagre(id, felt) { const p = finn(id); kanEndre(p); Object.assign(p, velg(felt, FELT), { oppdatert: new Date().toISOString() }); await lagre(); },
      async status(id, status, tilbakemelding) {
        const p = finn(id);
        if (meg.rolle !== "laerer" && status === "publisert") throw new Error("Bare lærere kan publisere.");
        p.status = status;
        if (tilbakemelding !== undefined) p.tilbakemelding = tilbakemelding;
        if (status === "publisert") { p.publisert_dato = p.publisert_dato || new Date().toISOString(); p.tilbakemelding = ""; }
        if (status === "innsendt") p.tilbakemelding = "";
        await lagre();
      },
      async utvalgt(id, ja) { laerer(); finn(id).utvalgt = ja; await lagre(); },
      async slett(p) { kanEndre(finn(p.id)); T.prosjekter = T.prosjekter.filter(x => x.id !== p.id); await lagre(); },
      async lastOpp(prosjektId, fil, nr) {
        const k = await klargjor(fil), id = nyId();
        return leggTil(prosjektId, { id, type: k.type, sti: "demo/" + id, blob: k.blob, poster: k.poster ? "demo/" + id + "-still" : "", posterBlob: k.poster || null, tekst: "", rekkefolge: nr });
      },
      async youtube(prosjektId, url, nr) {
        const sti = youtubeId(url);
        if (!sti) throw new Error("Det ser ikke ut som en YouTube-lenke.");
        return leggTil(prosjektId, { id: nyId(), type: "youtube", sti, poster: "", tekst: "", rekkefolge: nr });
      },
      async lagreMedie(m, felt) { for (const p of T.prosjekter) { const x = p.medier.find(y => y.id === m.id); if (x) { kanEndre(p); Object.assign(x, velg(felt, ["tekst", "rekkefolge"])); } } await lagre(); },
      async slettMedie(m) { for (const p of T.prosjekter) if (p.medier.some(y => y.id === m.id)) { kanEndre(p); p.medier = p.medier.filter(y => y.id !== m.id); } await lagre(); },

      async brukere() { laerer(); return T.brukere.map(b => ({ ...b, antall: T.prosjekter.filter(p => p.eier === b.id).length })); },
      async endreBruker(id, felt) { laerer(); Object.assign(T.brukere.find(b => b.id === id), velg(felt, ["rolle", "aktiv", "navn"])); await lagre(); },
      async nyttPassord(id, passord) { laerer(); const b = T.brukere.find(x => x.id === id); b.hash = await hash(b.epost, passord); await lagre(); },
      async slettBruker(id) { laerer(); T.brukere = T.brukere.filter(b => b.id !== id); T.prosjekter.forEach(p => { if (p.eier === id) p.eier = null; }); await lagre(); },
      async kode() { laerer(); return T.kode; },
      async settKode(k) { laerer(); if (k.trim() && k.trim().length < 6) throw new Error("Klassekoden må ha minst 6 tegn."); T.kode = k.trim(); await lagre(); },
      async lagreSide(innhold) { laerer(); T.side = innhold; await lagre(); }
    };
  }

  /* ------------------------------------------------------------------- */
  const last = src => new Promise((ok, feil) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => feil(new Error("Klarte ikke å laste " + src));
    document.head.append(s);
  });

  return {
    ferdig: null,
    // Velger riktig utgave. Kall denne først: const lager = await Lager.start();
    start() {
      return this.ferdig ||= (async () => {
        if (CONFIG.url && CONFIG.nokkel) { await last("vendor/supabase.js"); return SupabaseLager(); }
        await last("eksempel.js"); return DemoLager();
      })();
    }
  };
})();
