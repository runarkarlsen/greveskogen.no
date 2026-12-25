/* =====================================================================
   STUDIO.JS – verkstedet
   ---------------------------------------------------------------------
   Elever:  lage konto, lage prosjekt, laste opp, sende til godkjenning
   Lærere:  godkjenne, velge ut til forsiden, styre elever og klassekode

   Delene:
    1. Hjelpefunksjoner        5. Lærer: godkjenning
    2. Navigering              6. Lærer: elever
    3. Innlogging og ny konto  7. Lærer: forsiden
    4. Mine prosjekter og redigering   8. Min konto   9. Start
   ===================================================================== */
let lager, meg = null, visning = 0;

/* 1. HJELPEFUNKSJONER ------------------------------------------------- */
const $ = id => document.getElementById(id);
const innhold = $("innhold");

// el("p", { class: "x", onclick: f }, "tekst", annetElement). Tekst settes aldri inn som HTML.
function el(tag, valg = {}, ...barn) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(valg)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "value") e.value = v;
    else e.setAttribute(k === "class" ? "class" : k, v === true ? "" : v);
  }
  e.append(...barn.flat().filter(b => b !== null && b !== undefined && b !== false));
  return e;
}
const knapp = (tekst, onclick, klasse = "") => el("button", { type: "button", class: "knapp " + klasse, onclick }, tekst);
const felt = (etikett, input, hjelp) => el("label", { class: "felt" }, etikett, hjelp && el("small", {}, hjelp), input);

let beskjedTid;
function beskjed(tekst, feil) {
  const b = $("beskjed");
  b.textContent = tekst;
  b.className = feil ? "feilmelding" : "";
  clearTimeout(beskjedTid);
  beskjedTid = setTimeout(() => b.classList.add("borte"), feil ? 7000 : 3200);
}
// Kjører noe som kan feile, og viser feilen til brukeren
async function prov(f, k) {
  if (k) k.disabled = true;
  try { return await f(); }
  catch (e) { console.error(e); beskjed(e.message, true); return undefined; }
  finally { if (k) k.disabled = false; }
}

// Dialog. bygg(lukk) returnerer innholdet.
function dialog(bygg) {
  const d = $("dialog");
  d.replaceChildren(bygg(() => d.close()));
  d.showModal();
}
function bekreft(tittel, tekst, jaTekst, f, klasse = "fare") {
  dialog(lukk => el("div", { class: "stabel" }, el("h2", {}, tittel), el("p", {}, tekst),
    el("div", { class: "rad" }, knapp(jaTekst, async e => { if (await prov(async () => { await f(); return true; }, e.target)) lukk(); }, klasse), knapp("Avbryt", lukk, "lys"))));
}
const STATUS = { utkast: "Utkast", innsendt: "Venter på godkjenning", publisert: "Publisert" };
const status = p => el("span", { class: "status " + p.status }, STATUS[p.status]);
const stillbilde = m => m.type === "bilde" ? m.url : m.type === "youtube" ? "https://i.ytimg.com/vi/" + m.sti + "/hqdefault.jpg" : m.posterUrl;
const forsidemedie = p => p.medier.find(m => m.sti === p.forside) || p.medier.find(m => m.type === "bilde") || p.medier[0];
const datoTekst = d => d ? new Date(d).toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" }) : "";
const erLaerer = () => meg && meg.rolle === "laerer";


/* 2. NAVIGERING ---------------------------------------------------------
   Adressen etter # bestemmer hva som vises: studio.html#mine, #prosjekt/<id> … */
const SIDER = {
  mine: { navn: "Mine prosjekter", vis: visMine },
  godkjenn: { navn: "Godkjenning", vis: visGodkjenning, laerer: true },
  elever: { navn: "Elever", vis: visElever, laerer: true },
  forsiden: { navn: "Forsiden", vis: visForsiden, laerer: true },
  konto: { navn: "Min konto", vis: visKonto }
};
const ga = h => { if (location.hash === "#" + h) rute(); else location.hash = h; };
let forLaster = null;                     // kjøres når man forlater en side (lagrer det siste)

async function rute() {
  const min = ++visning;                  // hvis man bytter side raskt, vinner den siste
  if (forLaster) { const f = forLaster; forLaster = null; await f(); }
  if (min !== visning) return;
  if (!meg) { tegnFaner(); return visDor(); }
  const [side, id] = location.hash.slice(1).split("/");
  const s = side === "prosjekt" ? null : SIDER[side] && (!SIDER[side].laerer || erLaerer()) ? side : erLaerer() ? "godkjenn" : "mine";
  tegnFaner(s || "mine");
  const ny = await prov(() => s ? SIDER[s].vis() : visRedigering(id));
  if (min !== visning) return;
  innhold.replaceChildren(...[ny || el("p", {}, "Klarte ikke å åpne siden. ", el("button", { class: "lenke", onclick: rute }, "Prøv igjen"))].flat());
  scrollTo(0, 0);
}
addEventListener("hashchange", rute);

let ventende = 0;
function tegnFaner(valgt) {
  if (!meg) return $("faner").replaceChildren();
  $("faner").replaceChildren(
    ...Object.entries(SIDER).filter(([, s]) => !s.laerer || erLaerer()).map(([k, s]) =>
      el("button", { type: "button", "aria-current": k === valgt && "page", onclick: () => ga(k) }, s.navn,
        k === "godkjenn" && ventende > 0 && el("span", { class: "antall", "aria-label": ventende + " venter" }, String(ventende)))),
    el("button", { type: "button", class: "ut", onclick: async () => { if (forLaster) { const f = forLaster; forLaster = null; await f(); } await lager.loggUt(); meg = null; dorFane = "inn"; history.replaceState(null, "", location.pathname); rute(); } }, "Logg ut"));
}
async function tellVentende() {
  if (erLaerer()) ventende = (await lager.alle()).filter(p => p.status === "innsendt").length;
}


/* 3. INNLOGGING OG NY KONTO ---------------------------------------------- */
let dorFane = "inn";
function visDor() {
  const inne = async (hilsen) => { await prov(tellVentende); beskjed(hilsen); ga(erLaerer() ? "godkjenn" : "mine"); };
  const feil = el("p", { class: "feil", role: "alert" });
  const send = async (e, f) => {
    e.preventDefault();
    const k = e.target.querySelector("[type=submit]");
    k.disabled = true; feil.textContent = "";
    try { await f(new FormData(e.target)); } catch (x) { feil.textContent = x.message; } finally { k.disabled = false; }
  };
  const inn = () => el("form", { class: "stabel", onsubmit: e => send(e, async d => { meg = await lager.loggInn(d.get("epost"), d.get("passord")); await inne("Hei, " + meg.navn + "!"); }) },
    felt("E-post", el("input", { name: "epost", type: "email", autocomplete: "username", required: true })),
    felt("Passord", el("input", { name: "passord", type: "password", autocomplete: "current-password", required: true })),
    feil, el("button", { class: "knapp", type: "submit" }, "Logg inn"),
    el("p", { class: "hjelp" }, "Glemt passordet? Be læreren din om et nytt."));
  const ny = () => el("form", { class: "stabel", onsubmit: e => send(e, async d => {
      if (d.get("passord").length < 8) throw new Error("Passordet må ha minst 8 tegn.");
      meg = await lager.registrer({ navn: d.get("navn"), epost: d.get("epost"), passord: d.get("passord"), kode: d.get("kode") });
      await inne("Velkommen, " + meg.navn + "!");
    }) },
    felt("Klassekode", el("input", { name: "kode", autocomplete: "off", autocapitalize: "characters", required: true }), "Den får du av læreren din."),
    felt("Fornavn", el("input", { name: "navn", autocomplete: "given-name", maxlength: 60, required: true })),
    felt("E-post", el("input", { name: "epost", type: "email", autocomplete: "username", required: true }), "Vises aldri på nettsiden."),
    felt("Passord", el("input", { name: "passord", type: "password", autocomplete: "new-password", minlength: 8, required: true }), "Minst 8 tegn. Ikke bruk det samme som andre steder."),
    feil, el("button", { class: "knapp", type: "submit" }, "Lag konto"),
    el("p", { class: "hjelp" }, el("a", { href: "personvern.html" }, "Slik behandler vi opplysningene dine")));
  const tab = (k, t) => el("button", { type: "button", role: "tab", "aria-selected": String(dorFane === k), onclick: () => { dorFane = k; visDor(); } }, t);

  innhold.replaceChildren(el("div", { class: "dor" },
    el("div", { class: "dor-venstre" },
      el("img", { src: "images/greveskogen-ugle-ny.png", alt: "Greveskogen videregående skole", width: 991, height: 1000 }),
      el("h1", {}, "Vis frem det du har laget"),
      el("p", {}, "Spill, film, nettsider, nettverk, design. Alt du er stolt av hører hjemme her."),
      el("ol", {}, el("li", {}, "Lag en konto med klassekoden"), el("li", {}, "Last opp bilder og video, og skriv litt om prosjektet"), el("li", {}, "Send det til læreren, som publiserer det"))),
    el("div", { class: "dor-hoyre" },
      el("div", { class: "bytte", role: "tablist" }, tab("inn", "Logg inn"), tab("ny", "Ny konto")),
      dorFane === "inn" ? inn() : ny(),
      lager.demo && el("div", { class: "prov" }, el("b", {}, "Demo: prøv uten konto"),
        el("div", { class: "rad" }, ...[["elev", "Som elev"], ["laerer", "Som lærer"]].map(([r, t]) => knapp(t, async () => { meg = await lager.provSom(r); await inne("Du prøver nå " + t.toLowerCase() + "."); }, "gull"))),
        el("p", { class: "hjelp" }, "Klassekoden i demoen er DEMO-2026.")))));
}


/* 4. MINE PROSJEKTER OG REDIGERING ------------------------------------------ */
function kort(p, ...knapper) {
  const m = forsidemedie(p), src = m && stillbilde(m);
  return el("article", { class: "kort" },
    el("button", { type: "button", class: "kort-bilde", "aria-label": "Åpne " + p.tittel, onclick: () => ga("prosjekt/" + p.id) }, src && el("img", { src, alt: "", loading: "lazy" })),
    el("div", { class: "kort-inn" }, el("h2", {}, p.tittel), status(p),
      p.laget_av && el("p", { class: "hjelp" }, p.laget_av),
      p.tilbakemelding && el("p", { class: "boks merk" }, el("b", {}, "Fra læreren: "), p.tilbakemelding),
      el("div", { class: "rad" }, ...knapper)));
}

function nyttProsjekt() {
  dialog(lukk => el("form", { onsubmit: async e => {
      e.preventDefault();
      const tittel = e.target.tittel.value.trim();
      if (!tittel) return;
      const p = await prov(() => lager.nytt({ tittel, laget_av: meg.navn, aar: String(new Date().getFullYear()) }), e.target.querySelector("[type=submit]"));
      if (p) { lukk(); ga("prosjekt/" + p.id); }
    } },
    el("h2", {}, "Hva heter prosjektet?"),
    el("input", { name: "tittel", maxlength: 60, required: true, "aria-label": "Navn på prosjektet", autocomplete: "off" }),
    el("p", { class: "hjelp" }, "Korte navn ser best ut på forsiden. Du kan endre det senere."),
    el("div", { class: "rad" }, el("button", { class: "knapp", type: "submit" }, "Lag prosjekt"), knapp("Avbryt", lukk, "lys"))));
}

async function visMine() {
  const l = await lager.mine();
  return [
    el("div", { class: "hode" }, el("div", {}, el("h1", {}, "Mine prosjekter")), l.length > 0 && knapp("+ Nytt prosjekt", nyttProsjekt, "gull")),
    l.length ? el("div", { class: "kort-rutenett" }, ...l.map(p => kort(p,
      knapp(p.status === "utkast" ? "Rediger" : "Åpne", () => ga("prosjekt/" + p.id), "liten"),
      el("a", { class: "knapp lys liten", href: "prosjekt.html?p=" + p.slug, target: "_blank" }, p.status === "publisert" ? "Se på nettsiden" : "Forhåndsvis"))))
    : el("div", { class: "tom" }, el("h2", {}, "Her er det plass til det første prosjektet ditt"),
        el("p", {}, "Du trenger bare et navn for å komme i gang. Bilder, video og tekst legger du til etterpå, og alt lagres mens du jobber."),
        knapp("+ Nytt prosjekt", nyttProsjekt, "gull"))
  ];
}

async function visRedigering(id) {
  const p = await lager.ett(id);
  const minEgen = p.eier === meg.id, laast = !erLaerer() && p.status !== "utkast";
  const lagret = el("span", { class: "lagret", role: "status" }, laast ? "" : "Alt lagres automatisk");

  /* Automatisk lagring: venter 0,8 sekunder etter siste tastetrykk.
     Endringer samles, og sendes én om gangen, så de aldri kommer i feil rekkefølge. */
  let venter = {}, tid, ko = Promise.resolve();
  const lagreNa = () => {
    clearTimeout(tid);
    if (Object.keys(venter).length) ko = ko.then(async () => {
      const e = venter; venter = {};
      if (!Object.keys(e).length) return;
      try { await lager.lagre(p.id, e); lagret.textContent = "Lagret " + new Date().toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }); lagret.classList.remove("feil"); }
      catch (x) { venter = { ...e, ...venter }; lagret.textContent = "Ikke lagret: " + x.message; lagret.classList.add("feil"); }
    });
    return ko;
  };
  const endre = (k, v) => { p[k] = v; venter[k] = v; lagret.textContent = "Lagrer …"; clearTimeout(tid); tid = setTimeout(lagreNa, 800); tegnSjekk(); };
  forLaster = lagreNa;

  const inn = (k, valg = {}, tag = "input") => el(tag, { value: p[k], disabled: laast, ...valg, oninput: e => {
    const v = e.target.value;
    if (k === "tittel" && !v.trim()) { lagret.textContent = "Prosjektet må ha et navn"; return; }
    if (k === "lenke") {
      const u = v.trim() && !/^https?:\/\//i.test(v.trim()) ? "https://" + v.trim() : v.trim();
      return endre(k, u);
    }
    endre(k, v);
  } });
  const trinn = el("select", { disabled: laast, onchange: e => endre("trinn", e.target.value) }, ...["", "Vg1", "Vg2", "Vg1 og Vg2"].map(t => el("option", { value: t }, t.replace(/Vg/g, "VG") || "Velg")));
  trinn.value = p.trinn;

  /* --- Bilder og video --- */
  const rutenett = el("div", { class: "medier" }), liste = el("div", { class: "opplasting" });
  function tegnMedier() {
    const forside = forsidemedie(p);
    rutenett.replaceChildren(...p.medier.map((m, i) => {
      const src = stillbilde(m);
      const flytt = d => prov(async () => {
        const a = p.medier; [a[i], a[i + d]] = [a[i + d], a[i]];
        tegnMedier();
        await Promise.all(a.map((x, n) => x.rekkefolge !== n && (x.rekkefolge = n, lager.lagreMedie(x, { rekkefolge: n }))));
      });
      let t2;
      return el("div", { class: "medie" },
        el("div", { class: "medie-bilde" }, src && el("img", { src, alt: "", loading: "lazy" }), m.type !== "bilde" && el("i", {}, "▶"), m === forside && el("span", { class: "medie-merke" }, "Forside")),
        el("input", { value: m.tekst, placeholder: "Bildetekst", maxlength: 200, disabled: laast, "aria-label": "Bildetekst",
          oninput: e => { m.tekst = e.target.value; clearTimeout(t2); t2 = setTimeout(() => prov(() => lager.lagreMedie(m, { tekst: m.tekst })), 700); },
          onblur: () => { if (t2) { clearTimeout(t2); t2 = null; prov(() => lager.lagreMedie(m, { tekst: m.tekst })); } } }),
        !laast && el("div", { class: "medie-knapper" },
          el("button", { type: "button", "aria-label": "Flytt frem", disabled: !i, onclick: () => flytt(-1) }, "←"),
          el("button", { type: "button", "aria-label": "Flytt bak", disabled: i === p.medier.length - 1, onclick: () => flytt(1) }, "→"),
          el("button", { type: "button", disabled: m === forside, onclick: () => { endre("forside", m.sti); tegnMedier(); } }, "Forside"),
          el("button", { type: "button", onclick: e => prov(async () => { await lager.slettMedie(m); p.medier = p.medier.filter(x => x !== m); tegnMedier(); tegnSjekk(); }, e.target) }, "Slett")));
    }));
  }
  let laster = 0;
  async function lastOpp(filer) {
    for (const f of [...filer]) {
      const linje = el("div", { class: "gar" }, "Laster opp " + f.name);
      liste.append(linje); laster++; tegnSjekk();
      try {
        const nr = p.medier.reduce((a, m) => Math.max(a, m.rekkefolge + 1), 0);
        p.medier.push(await lager.lastOpp(p.id, f, nr));
        linje.remove(); tegnMedier();
      } catch (x) { linje.className = "feil"; linje.replaceChildren(x.message + " ", el("button", { class: "lenke", onclick: () => linje.remove() }, "Lukk")); }
      laster--; tegnSjekk();
    }
  }
  const filvelger = el("input", { type: "file", multiple: true, accept: "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime", onchange: e => { lastOpp(e.target.files); e.target.value = ""; } });
  const slipp = el("label", { class: "slipp",
      ondragover: e => { e.preventDefault(); slipp.classList.add("over"); }, ondragleave: () => slipp.classList.remove("over"),
      ondrop: e => { e.preventDefault(); slipp.classList.remove("over"); lastOpp(e.dataTransfer.files); } },
    filvelger, el("b", {}, "Slipp bilder og video her, eller trykk for å velge"), el("span", { class: "hjelp" }, "JPG, PNG, GIF eller MP4. Video kan være opptil 50 MB."));
  const yt = el("input", { type: "url", placeholder: "https://youtu.be/…", "aria-label": "Lenke til YouTube-video" });
  const ytRad = el("details", {}, el("summary", {}, "Legg til video fra YouTube"), el("div", { class: "rad", style: "margin-top:.7rem;flex-wrap:nowrap" }, yt,
    knapp("Legg til", e => prov(async () => { const nr = p.medier.reduce((a, m) => Math.max(a, m.rekkefolge + 1), 0); p.medier.push(await lager.youtube(p.id, yt.value, nr)); yt.value = ""; tegnMedier(); tegnSjekk(); }, e.target))));

  /* --- Send inn, godkjenn, trekk tilbake --- */
  const sendBoks = el("section", { class: "send" });
  const settStatus = (s, tekst, kommentar) => async e => {
    await prov(async () => {
      await lagreNa();
      if (Object.keys(venter).length) throw new Error("Noe er ikke lagret ennå. Sjekk feltene og prøv igjen.");
      await lager.status(p.id, s, kommentar);
      await tellVentende(); beskjed(tekst); await rute();
    }, e && e.target);
  };
  function tegnSjekk() {
    if (p.status === "utkast") {
      const krav = [["Et navn", !!p.tittel.trim()], ["Minst ett bilde eller en video", p.medier.length > 0], ["Litt tekst om prosjektet", p.tekst.trim().length >= 20]];
      const klar = krav.every(k => k[1]) && p.samtykke && !laster;
      sendBoks.replaceChildren(el("h2", {}, minEgen ? "Klar til å vise det frem?" : "Publisering"),
        el("ul", { class: "sjekk" }, ...krav.map(([t, ok]) => el("li", { class: ok && "ok" }, t))),
        el("label", { class: "kryss" }, (() => { const c = el("input", { type: "checkbox", onchange: e => endre("samtykke", e.target.checked) }); c.checked = p.samtykke; return c; })(),
          el("span", {}, "Alle som kan kjennes igjen på bilder og video har sagt ja, og bilder og musikk er mine egne eller lov å bruke.")),
        el("div", { class: "rad" }, erLaerer()
          ? el("button", { type: "button", class: "knapp gull", disabled: !klar, onclick: settStatus("publisert", "Prosjektet er publisert.") }, "Publiser")
          : el("button", { type: "button", class: "knapp gull", disabled: !klar, onclick: settStatus("innsendt", "Sendt til læreren!") }, "Send til godkjenning")));
    } else if (p.status === "innsendt") {
      sendBoks.replaceChildren(...(erLaerer()
        ? [el("h2", {}, "Venter på deg"), el("p", {}, "Se gjennom tekst, bilder og video før du publiserer."),
           el("div", { class: "rad" }, knapp("Publiser", settStatus("publisert", "Prosjektet er publisert."), "gull"), knapp("Send tilbake", () => sendTilbake(p), "lys"))]
        : [el("h2", {}, "Sendt til læreren"), el("p", {}, "Prosjektet er låst mens det vurderes. Vil du endre noe, trekker du det tilbake først."), knapp("Trekk tilbake", settStatus("utkast", "Du kan redigere igjen."), "lys")]));
    } else {
      sendBoks.replaceChildren(el("h2", {}, "Prosjektet er publisert"), el("div", { class: "rad" }, el("a", { class: "knapp gull", href: "prosjekt.html?p=" + p.slug, target: "_blank" }, "Se på nettsiden"),
        knapp(erLaerer() ? "Ta ned" : "Trekk tilbake", () => bekreft("Ta ned prosjektet?", "Det forsvinner fra nettsiden og blir et utkast igjen. " + (erLaerer() ? "" : "For å vise det på nytt må læreren godkjenne det igjen."), "Ta ned", settStatus("utkast", "Prosjektet er tatt ned."), ""), "lys")));
    }
  }
  tegnMedier(); tegnSjekk();

  return [
    el("div", { class: "red-topp" }, el("button", { class: "lenke", onclick: () => ga(minEgen ? "mine" : "godkjenn") }, "← Tilbake"), el("div", { class: "rad" }, status(p), lagret,
      el("button", { type: "button", class: "knapp lys liten", onclick: async () => { const w = open("", "_blank"); await lagreNa(); if (w) w.location = "prosjekt.html?p=" + p.slug; } }, "Forhåndsvis"))),
    p.tilbakemelding && el("p", { class: "boks merk", style: "margin-bottom:1.4rem" }, el("b", {}, "Fra læreren: "), p.tilbakemelding),
    el("div", { class: "red" },
      el("div", { class: "stabel" },
        felt("Navn", inn("tittel", { id: "tittelfelt", maxlength: 60 })),
        felt("Undertittel", inn("undertittel", { maxlength: 120 }), "Én linje som forklarer hva det er."),
        felt("Om prosjektet", inn("tekst", { maxlength: 6000 }, "textarea"), "Hva har du laget? Hvordan gikk du frem? Hva var vanskelig, og hva er du mest fornøyd med? Tom linje gir nytt avsnitt."),
        felt("Laget av", inn("laget_av", { maxlength: 160 }), "Bruk bare fornavn. Skriv alle hvis dere var flere."),
        el("div", { class: "to" }, felt("Trinn", trinn), felt("År", inn("aar", { maxlength: 9, inputmode: "numeric" }))),
        el("div", { class: "felt" }, "Kategorier", el("div", { class: "valg" }, ...SITE.kategorier.map(k => {
          const c = el("input", { type: "checkbox", disabled: laast, onchange: e => endre("kategorier", e.target.checked ? [...p.kategorier, k] : p.kategorier.filter(x => x !== k)) });
          c.checked = p.kategorier.includes(k);
          return el("label", {}, c, el("span", {}, k));
        }))),
        felt("Laget med", inn("verktoy", { maxlength: 160 }), "Programmer og språk, f.eks. Python, Figma, DaVinci Resolve."),
        felt("Lenke til prosjektet", inn("lenke", { inputmode: "url", placeholder: "https://" }), "Valgfritt. Ligger det på nett, kan folk prøve det.")),
      el("div", { class: "stabel" },
        el("h2", {}, "Bilder og video"), !laast && slipp, liste, rutenett, !laast && ytRad, sendBoks,
        (minEgen || erLaerer()) && !laast && el("div", {}, knapp("Slett prosjektet", () => bekreft("Slette «" + p.tittel + "»?", "Tekst, bilder og video blir borte for godt.", "Slett for godt", async () => {
          clearTimeout(tid); venter = {}; forLaster = null;
          await lager.slett(p); await tellVentende(); beskjed("Prosjektet er slettet."); ga(minEgen ? "mine" : "godkjenn");
        }), "fare liten"))))
  ];
}


/* 5. LÆRER: GODKJENNING -------------------------------------------------------- */
function sendTilbake(p) {
  dialog(lukk => el("form", { onsubmit: async e => {
      e.preventDefault();
      const ok = await prov(async () => { await lager.status(p.id, "utkast", e.target.t.value.trim()); await tellVentende(); return true; }, e.target.querySelector("[type=submit]"));
      if (ok) { lukk(); beskjed("Sendt tilbake til eleven."); ga("godkjenn"); }
    } },
    el("h2", {}, "Send tilbake til eleven"), felt("Hva bør endres?", el("textarea", { name: "t", maxlength: 1000, required: true, style: "min-height:7rem" })),
    el("div", { class: "rad" }, el("button", { class: "knapp", type: "submit" }, "Send tilbake"), knapp("Avbryt", lukk, "lys"))));
}
let valgtFilter = "innsendt";
async function visGodkjenning() {
  const alle = await lager.alle();
  ventende = alle.filter(p => p.status === "innsendt").length;
  tegnFaner("godkjenn");
  const boks = el("div"), filter = el("div", { class: "filter" });
  const tegn = () => {
    filter.replaceChildren(...[["innsendt", "Venter"], ["publisert", "Publisert"], ["utkast", "Utkast"]].map(([k, t]) =>
      el("button", { type: "button", "aria-pressed": String(k === valgtFilter), onclick: () => { valgtFilter = k; tegn(); } }, t + " (" + alle.filter(p => p.status === k).length + ")")));
    const l = alle.filter(p => p.status === valgtFilter);
    boks.replaceChildren(l.length ? el("div", { class: "kort-rutenett" }, ...l.map(p => kort(p,
      knapp(p.status === "innsendt" ? "Se gjennom" : "Åpne", () => ga("prosjekt/" + p.id), "liten"),
      p.status === "publisert" && knapp(p.utvalgt ? "★ På forsiden" : "☆ Løft frem", async e => { if (await prov(async () => { await lager.utvalgt(p.id, !p.utvalgt); return true; }, e.target)) { p.utvalgt = !p.utvalgt; tegn(); } }, "liten " + (p.utvalgt ? "gull" : "lys")))))
      : el("div", { class: "tom" }, el("p", {}, { innsendt: "Ingen prosjekter venter på deg.", publisert: "Ingenting er publisert ennå.", utkast: "Ingen elever har utkast nå." }[valgtFilter])));
  };
  tegn();
  return [el("div", { class: "hode" }, el("div", {}, el("h1", {}, "Godkjenning"), el("p", {}, "Prosjekter med stjerne kommer først på forsiden."))), filter, boks];
}


/* 6. LÆRER: ELEVER --------------------------------------------------------------- */
const lagPassord = () => { const t = "abcdefghjkmnpqrstuvwxyz23456789"; return [...crypto.getRandomValues(new Uint8Array(12))].map(b => t[b % t.length]).join("").match(/.{4}/g).join("-"); };
async function visElever() {
  const [brukere, kode] = await Promise.all([lager.brukere(), lager.kode()]);
  const byttKode = () => dialog(lukk => el("form", { onsubmit: async e => {
      e.preventDefault();
      if (await prov(async () => { await lager.settKode(e.target.k.value); return true; }, e.target.querySelector("[type=submit]"))) { lukk(); rute(); }
    } }, el("h2", {}, "Bytt klassekode"), felt("Ny kode", el("input", { name: "k", value: kode, autocomplete: "off" }), "Minst 6 tegn. La feltet stå tomt for å stenge for nye kontoer."),
    el("div", { class: "rad" }, el("button", { class: "knapp", type: "submit" }, "Lagre"), knapp("Avbryt", lukk, "lys"))));
  const nyttPw = b => {
    const pw = lagPassord();
    bekreft("Nytt passord til " + b.navn, "Passordet blir " + pw + ". Skriv det ned eller kopier det nå, og gi det til eleven. Eleven kan bytte det selv under «Min konto».", "Sett passordet", async () => { await lager.nyttPassord(b.id, pw); beskjed("Nytt passord er satt."); }, "");
  };
  return [
    el("div", { class: "hode" }, el("h1", {}, "Elever")),
    el("div", { class: "kodeboks" }, el("div", {}, el("p", {}, kode ? "Klassekode for å lage konto" : "Nye kontoer er stengt"), kode && el("p", { class: "kode" }, kode)), knapp("Bytt kode", byttKode)),
    ...brukere.map(b => el("div", { class: "bruker" + (b.aktiv ? "" : " stengt") },
      el("div", {}, el("b", {}, b.navn), b.rolle === "laerer" && " (lærer)", b.id === meg.id && " – deg",
        el("p", {}, b.epost + ", " + b.antall + (Number(b.antall) === 1 ? " prosjekt" : " prosjekter") + ", siden " + datoTekst(b.opprettet) + (b.aktiv ? "" : ", stengt"))),
      b.id !== meg.id && el("div", { class: "rad" },
        b.rolle === "elev" && knapp("Nytt passord", () => nyttPw(b), "lys liten"),
        b.rolle === "elev"
          ? knapp("Gjør til lærer", () => bekreft("Gjøre " + b.navn + " til lærer?", "Lærere kan publisere, endre og slette alt, og se e-posten til elevene.", "Gjør til lærer", async () => { await lager.endreBruker(b.id, { rolle: "laerer" }); rute(); }, ""), "lys liten")
          : knapp("Gjør til elev", () => bekreft("Fjerne lærertilgangen?", b.navn + " blir vanlig elevbruker.", "Fjern tilgang", async () => { await lager.endreBruker(b.id, { rolle: "elev" }); rute(); }), "lys liten"),
        knapp(b.aktiv ? "Steng" : "Åpne igjen", e => prov(async () => { await lager.endreBruker(b.id, { aktiv: !b.aktiv }); await rute(); }, e.target), "lys liten"),
        knapp("Slett", () => bekreft("Slette kontoen til " + b.navn + "?", "Kontoen og e-postadressen slettes. Prosjektene blir stående, så slett dem først hvis de også skal bort.", "Slett kontoen", async () => { await lager.slettBruker(b.id); beskjed("Kontoen er slettet."); rute(); }), "fare liten"))))
  ];
}


/* 7. LÆRER: FORSIDEN ----------------------------------------------------------------- */
async function visForsiden() {
  const { side } = await lager.offentlig(), v = k => side[k] !== undefined ? side[k] : SITE[k];
  const linjer = t => t.split("\n").map(s => s.trim()).filter(Boolean);
  const feltene = [
    ["akkuratNa", "Akkurat nå", "Liten boks på forsiden, f.eks. «VG2 bygger nettverk på Digilaben». Tom = skjult.", el("input", { maxlength: 80 }), t => t.trim()],
    ["heroTekst", "Tekst på forsiden", "Helst to korte linjer.", el("textarea", { style: "min-height:5rem" }), linjer, a => a.join("\n")],
    ["band", "Det gule båndet", null, el("input", { maxlength: 60 }), t => t.trim()],
    ["omTekst", "Om linja", "Tom linje gir nytt avsnitt.", el("textarea"), t => t.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean), a => a.join("\n\n")],
    ["epost", "E-post i bunnen", null, el("input", { type: "email" }), t => t.trim()],
    ["instagram", "Instagram", null, el("input", { type: "url" }), t => t.trim()]
  ];
  // Fargevalg: to knapper per valg
  const farger = { heroFarge: v("heroFarge") === "rod" ? "rod" : "gul", prosjektFarge: v("prosjektFarge") === "rod" ? "rod" : "gul" };
  const seLenke = el("a", { class: "knapp lys", target: "_blank" });
  const oppdaterLenke = () => { seLenke.href = "./?hero=" + farger.heroFarge + "&prosjekt=" + farger.prosjektFarge; };
  const fargevalg = (k, tittel, hjelp) => el("fieldset", { class: "felt fargevalg" }, el("legend", {}, tittel), el("small", {}, hjelp),
    el("div", { class: "valg" }, ...[["gul", "Gul"], ["rod", "Rød"]].map(([f, t]) => {
      const r = el("input", { type: "radio", name: k, value: f, onchange: () => { farger[k] = f; oppdaterLenke(); } });
      r.checked = farger[k] === f;
      return el("label", {}, r, el("span", {}, el("i", { class: "prove " + f }), t));
    })));
  seLenke.append("Forhåndsvis fargene"); oppdaterLenke();
  feltene.forEach(([k, , , i, , til]) => i.value = til ? til(v(k)) : v(k));
  return [
    el("div", { class: "hode" }, el("div", {}, el("h1", {}, "Forsiden"), el("p", {}, "Hvilke prosjekter som vises, velger du med stjernen under Godkjenning."))),
    el("form", { class: "stabel smal", onsubmit: e => { e.preventDefault(); prov(async () => {
        await lager.lagreSide({ ...side, ...farger, ...Object.fromEntries(feltene.map(([k, , , i, fra]) => [k, fra(i.value)])) });
        beskjed("Lagret. Endringen er synlig med en gang.");
      }, e.target.querySelector("[type=submit]")); } },
      fargevalg("heroFarge", "Farge på toppen", "Den glir over i mørk blågrønn når man scroller."),
      fargevalg("prosjektFarge", "Farge på prosjektdelen", "Overskrifter, piler og knapper der prosjektene vises."),
      ...feltene.map(([, t, h, i]) => felt(t, i, h)),
      el("div", { class: "rad" }, el("button", { class: "knapp gull", type: "submit" }, "Lagre"), seLenke))
  ];
}


/* 8. MIN KONTO -------------------------------------------------------------------------- */
async function visKonto() {
  const a = el("input", { type: "password", autocomplete: "new-password", minlength: 8, required: true }), b = el("input", { type: "password", autocomplete: "new-password", required: true });
  return [
    el("div", { class: "hode" }, el("div", {}, el("h1", {}, "Min konto"), el("p", {}, meg.navn + ", " + meg.epost))),
    el("form", { class: "stabel", style: "max-width:440px", onsubmit: e => { e.preventDefault(); prov(async () => {
        if (a.value.length < 8) throw new Error("Passordet må ha minst 8 tegn.");
        if (a.value !== b.value) throw new Error("Passordene er ikke like.");
        await lager.byttPassord(a.value); a.value = b.value = ""; beskjed("Passordet er byttet.");
      }, e.target.querySelector("[type=submit]")); } },
      el("h2", {}, "Bytt passord"), felt("Nytt passord", a, "Minst 8 tegn."), felt("Gjenta passordet", b), el("div", {}, el("button", { class: "knapp", type: "submit" }, "Bytt passord"))),
    el("p", { class: "hjelp", style: "margin-top:2.4rem" }, "Vil du slette kontoen? Si fra til læreren din. ", el("a", { href: "personvern.html" }, "Les om personvern"))
  ];
}


/* 9. START --------------------------------------------------------------------------------- */
// Lagre det siste når man bytter fane eller lukker siden
addEventListener("visibilitychange", () => { if (document.hidden && forLaster) forLaster(); });
(async () => {
  try {
    lager = await Lager.start();
    if (lager.demo) {
      $("demo").hidden = false;
      $("demo").append("Demomodus: alt lagres bare i denne nettleseren.", el("button", { class: "lenke", onclick: () => bekreft("Nullstille demoen?", "Alt du har laget i demoen blir borte.", "Nullstill", async () => { await lager.nullstill(); location.href = "studio.html"; location.reload(); }) }, "Nullstill demoen"));
    }
    meg = await lager.meg();
    await tellVentende();
  } catch (e) { console.error(e); beskjed(e.message, true); if (!lager) { innhold.textContent = "Verkstedet er ikke tilgjengelig akkurat nå. Prøv igjen litt senere."; return; } }
  rute();
})();
