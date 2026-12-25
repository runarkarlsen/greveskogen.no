/* =====================================================================
   SCRIPT.JS – får de offentlige sidene til å fungere
   ---------------------------------------------------------------------
   Brukes av index.html (forside), prosjekt.html og prosjekter.html (alle).
   Lastes av start.js når prosjektene er hentet. Da finnes:
     SITE         tekstene (content.js + det lærere har endret på nettsiden)
     PROSJEKTER   de publiserte prosjektene
     PROSJEKT     prosjektet som vises (bare på prosjekt.html), ellers null

   Delene:
    1. Hjelpefunksjoner          9.  Karusell og album
    2. Felles tekst              9b. Parallakse
    3. Forsiden                  9b2. Kort som våkner på mobil
    4. Prosjektsiden             9c. Båndet som reagerer på scrolling
    5. Alle prosjekter (filter)  10. Tekst som glir inn
    6. Rasterforsiden            11. Logoen som krymper
    7. Prosjektlister            12. Myk scrolling
    8. Lysboks                   13. Menyen   14. Prikk og sirkel   15. Lastet
   ===================================================================== */


/* ---------------------------------------------------------------------
   1. HJELPEFUNKSJONER
   --------------------------------------------------------------------- */
const $ = id => document.getElementById(id);
const liste = v => Array.isArray(v) ? v : (v ? [v] : []);

// Lager et element. textContent brukes, så elevtekst aldri kan tolkes som kode.
function lag(tag, klasse, tekst) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}
const rep = (t, n) => (t + " • ").repeat(n);
const trygg = u => /^https?:\/\//i.test(u || "") ? u : "";       // bare vanlige nettadresser slipper gjennom
// Trinn lagres som "Vg1", "Vg2" eller "Vg1 og Vg2", men vises med store bokstaver.
// I filteret hører et prosjekt med begge trinn til under både VG1 og VG2.
const visTrinn = t => (t || "").replace(/Vg/g, "VG");
const trinnListe = p => (p.trinn || "").match(/Vg\d/g) || [];
const prosjektLenke = p => "prosjekt.html?p=" + encodeURIComponent(p.slug);

// Bildet som representerer prosjektet: valgt forsidebilde, ellers det første
const stillbilde = m => m.type === "bilde" ? m.url : m.type === "youtube" ? "https://i.ytimg.com/vi/" + m.sti + "/hqdefault.jpg" : m.posterUrl;
function forsidebilde(p) {
  const m = p.medier.find(x => x.sti === p.forside) || p.medier.find(x => x.type === "bilde") || p.medier[0];
  return m ? stillbilde(m) : "";
}
const ROLIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const BERORING = matchMedia("(hover: none)").matches;
const SIDE = document.body.dataset.side || "forside";


/* ---------------------------------------------------------------------
   2. FELLES TEKST
   --------------------------------------------------------------------- */
const INN = Object.assign({ parallakse: true, bandScroll: true, rasterForside: true, gulStart: true }, SITE.innstillinger || {});
document.body.classList.toggle("parallakse", !!INN.parallakse && !ROLIG);
document.title = PROSJEKT ? PROSJEKT.tittel + " – " + SITE.sidetittel : SIDE === "alle" ? "Alle prosjekter – " + SITE.sidetittel : SITE.sidetittel;

["logo", "loaderLogo", "fotLogo"].forEach(id => $(id).textContent = SITE.navn);
$("aar").textContent = new Date().getFullYear();
$("insta").href = trygg(SITE.instagram) || "#";
$("skole").href = trygg(SITE.skole) || "#";
if ($("skolemerke")) $("skolemerke").href = trygg(SITE.skole) || "#";
document.body.classList.toggle("ingen-prosjekter", !PROSJEKTER.length);
$("epost").href = "mailto:" + SITE.epost;
$("epost").textContent = SITE.epost;

const bandTekst = PROSJEKT ? PROSJEKT.tittel : SIDE === "alle" ? "ALLE PROSJEKTER" : SITE.band;
$("band").textContent = rep(bandTekst, 20);              // teksten gjentas, så løkken blir sømløs
$("sirkelTekst").textContent = "VIS FREM DITT PROSJEKT • ";


/* ---------------------------------------------------------------------
   2b. FARGEOVERGANGEN PÅ FORSIDEN
   Forsiden starter knallgul, som lasteskjermen, og glir over i petrol når
   du scroller. "fade" går fra 0 (gul) til 1 (petrol). Den regnes ut i
   del 11, og brukes både på bakgrunnen, teksten, logoen og rasteret.
   Slås av med  gulStart: false  i innstillinger i content.js.
   --------------------------------------------------------------------- */
let fade = 1;
// Farger blandes i OKLab, som følger øyet bedre enn RGB (ingen grå, skitne mellomtoner)
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const gam = c => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
function lab(hex) {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
  return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
}
// lagSkala([0, "#gul"], [1, "#blå"]) gir en funksjon som svarer på "hvilken farge ved t?"
function lagSkala(...stopp) {
  const s = stopp.map(([t, h]) => [t, lab(h)]);
  return t => {
    let i = 0; while (i < s.length - 2 && t > s[i + 1][0]) i++;
    const f = Math.max(0, Math.min(1, (t - s[i][0]) / (s[i + 1][0] - s[i][0])));
    const [L, a, b] = s[i][1].map((v, n) => v + (s[i + 1][1][n] - v) * f);
    const l = (L + .3963 * a + .2158 * b) ** 3, m = (L - .1056 * a - .0639 * b) ** 3, q = (L - .0895 * a - 1.2915 * b) ** 3;
    return "rgb(" + [4.0767 * l - 3.3077 * m + .231 * q, -1.2685 * l + 2.6098 * m - .3413 * q, -.0042 * l - .7034 * m + 1.7076 * q]
      .map(c => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, c)))))).join() + ")";
  };
}
const HERO_ROD = SITE.heroFarge === "rod";
document.documentElement.dataset.hero = HERO_ROD ? "rod" : "gul";
document.documentElement.dataset.prosjekt = SITE.prosjektFarge === "rod" ? "rod" : "gul";
// Rød start: hvit tekst og gullprikker hele veien. Gul start: mørk tekst som skifter underveis.
const FARGER = HERO_ROD ? {
  bunn:   lagSkala([0, "#e40017"], [.45, "#7d0f2b"], [1, "#06242b"]),
  tekst:  () => "#fff",
  logo:   lagSkala([0, "#ffffff"], [.4, "#ffffff"], [1, "#ffcc00"]),
  prikk:  () => "#ffcc00",
  rod:    lagSkala([0, "#ffffff"], [.4, "#ffffff"], [1, "#ff2b3d"])
} : {
  bunn:   lagSkala([0, "#ffcc00"], [.2, "#a9cc3a"], [.42, "#1f8a96"], [1, "#06242b"]),    // bakgrunnen: gul → grønn → sjøgrønn → petrol
  tekst:  lagSkala([0, "#06242b"], [.28, "#06242b"], [.42, "#ffffff"], [1, "#ffffff"]),
  logo:   lagSkala([0, "#06242b"], [.28, "#06242b"], [.42, "#ffffff"], [1, "#ffcc00"]),
  prikk:  lagSkala([0, "#06242b"], [.28, "#06242b"], [.46, "#ffcc00"], [1, "#ffcc00"]),
  rod:    lagSkala([0, "#d40015"], [1, "#ff2b3d"])
};


/* ---------------------------------------------------------------------
   3. FORSIDEN
   --------------------------------------------------------------------- */
if (SIDE === "forside") {
  settTittel($("heroTekst"), SITE.heroTekst, { bokstaver: false });
  settTittel($("prosjekterTittel"), SITE.prosjekterTittel);
  settTittel($("karusellTittel"), SITE.karusellTittel);
  settTittel($("omTittel"), SITE.omTittel);
  liste(SITE.omTekst).forEach((t, i) => {
    const p = lag("p", "avslor-fade", t);
    p.style.setProperty("--i", i);
    $("omTekst").append(p);
  });
  if (trygg(SITE.omLenke)) $("omLenke").href = SITE.omLenke; else $("omLenke").hidden = true;
  if (SITE.akkuratNa) { $("akkuratTekst").textContent = SITE.akkuratNa; $("akkuratNa").hidden = false; }
}


/* ---------------------------------------------------------------------
   4. PROSJEKTSIDEN
   --------------------------------------------------------------------- */
if (SIDE === "prosjekt") {
  if (!PROSJEKT) {
    settTittel($("prosjektNavn"), ["FANT IKKE", "PROSJEKTET"]);
    $("prosjektTekst").append(lag("p", "", "Prosjektet er ikke publisert, eller så er det slettet."));
    $("albumSeksjon").hidden = true;
  } else {
    settTittel($("prosjektNavn"), [PROSJEKT.tittel]);
    settTittel($("heroTekst"), [PROSJEKT.undertittel].filter(Boolean), { bokstaver: false });

    // Opptil seks bilder bytter på toppen, forsidebildet først
    const store = [...new Set([forsidebilde(PROSJEKT), ...PROSJEKT.medier.filter(m => m.type === "bilde").map(m => m.url)].filter(Boolean))].slice(0, 6);
    store.forEach(s => { const i = new Image(); i.src = s; i.alt = ""; i.onerror = () => i.remove(); $("heroBilder").append(i); });
    let h = 0;
    const bytt = () => {
      const a = [...$("heroBilder").children];
      if (!a.length) return;
      a.forEach(x => x.classList.remove("synlig"));
      a[h++ % a.length].classList.add("synlig");
    };
    bytt();
    if (!ROLIG) setInterval(bytt, 5000);

    // Faktalisten: bare det som er fylt ut
    [["Laget av", PROSJEKT.laget_av], ["Trinn", [visTrinn(PROSJEKT.trinn), PROSJEKT.aar].filter(Boolean).join(", ")],
     ["Laget med", PROSJEKT.verktoy], ["Kategori", PROSJEKT.kategorier.join(", ")]].forEach(([n, v]) => {
      if (!v) return;
      const d = lag("div"); d.append(lag("dt", "", n), lag("dd", "", v)); $("fakta").append(d);
    });
    if (trygg(PROSJEKT.lenke)) {
      const a = lag("a", "knapp", "Prøv prosjektet ↗");
      a.href = PROSJEKT.lenke; a.target = "_blank"; a.rel = "noopener nofollow";
      $("prosjektLenke").append(a);
    }
    // Teksten: tom linje = nytt avsnitt
    PROSJEKT.tekst.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean).forEach((t, i) => {
      const p = lag("p", "avslor-fade", t); p.style.setProperty("--i", i); $("prosjektTekst").append(p);
    });
    if (!PROSJEKT.medier.length) $("albumSeksjon").hidden = true;
  }
  const andre = PROSJEKTER.filter(p => !PROSJEKT || p.slug !== PROSJEKT.slug);
  if (andre.length) {
    const nr = PROSJEKT ? PROSJEKTER.findIndex(p => p.slug === PROSJEKT.slug) : -1;
    lagProsjektliste($("nesteListe"), [PROSJEKTER[(nr + 1) % PROSJEKTER.length]]);
  } else $("nesteSeksjon").hidden = true;
}


/* ---------------------------------------------------------------------
   5. ALLE PROSJEKTER MED FILTER
   Bare kategorier som er i bruk får en knapp. Valget ligger i adressen
   (?kategori=Spill), så man kan dele lenken.
   --------------------------------------------------------------------- */
if (SIDE === "alle") {
  settTittel($("alleTittel"), ["ALLE", "PROSJEKTER"]);
  const iBruk = [...new Set(PROSJEKTER.flatMap(p => [...p.kategorier, ...trinnListe(p)]).filter(Boolean))]
    .sort((a, b) => /^Vg/.test(b) - /^Vg/.test(a) || a.localeCompare(b, "nb"));
  let valgt = new URLSearchParams(location.search).get("kategori") || "";
  if (!iBruk.includes(valgt)) valgt = "";
  const tegnAlle = () => {
    $("filter").replaceChildren(...["", ...iBruk].map(k => {
      const b = lag("button", "", /^Vg\d$/.test(k) ? visTrinn(k) : k || "Alle");
      b.type = "button"; b.setAttribute("aria-pressed", k === valgt);
      b.onclick = () => {
        valgt = k; tegnAlle();
        history.replaceState(null, "", k ? "?kategori=" + encodeURIComponent(k) : location.pathname);
        $("alleListe").querySelectorAll(".avslor-fade").forEach(e => e.classList.add("vist"));
        [...$("filter").children].find(x => x.getAttribute("aria-pressed") === "true").focus();
      };
      return b;
    }));
    $("alleListe").replaceChildren();
    lagProsjektliste($("alleListe"), PROSJEKTER.filter(p => !valgt || trinnListe(p).includes(valgt) || p.kategorier.includes(valgt)));
  };
  tegnAlle();
}
if (!PROSJEKTER.length && $("tomt")) {
  $("tomt").hidden = false;
  $("tomt").textContent = SITE.feil || "Her kommer de første prosjektene snart.";
}


/* ---------------------------------------------------------------------
   6. RASTERFORSIDEN
   Forsidebildene til prosjektene tegnes som et raster av prikker, som i
   et trykt avisbilde: jo lysere bildet er, jo større prikk. Rundt musa
   (eller av seg selv på mobil) er det en linse som viser det ekte bildet.

   Slik virker det:
     1. Bildet krympes til én piksel per prikk, og lysheten leses av.
     2. Hver prikk får en størrelse mellom 0 og 1.
     3. Når bildet byttes, glir størrelsene over i en bølge fra venstre.
   --------------------------------------------------------------------- */
function startRaster() {
  const flate = $("raster"), hero = $("hjem"), x = flate.getContext("2d");
  const kilder = PROSJEKTER.filter(forsidebilde).slice(0, 6);
  if (!kilder.length) return;
  const TID = 1500, VENT = 6500;
  let W = 0, H = 0, tekstTopp = 1e9, D = 1, celle = 10, kol = 0, rad = 0;
  let fra = null, til = null, nr = -1, start = 0, synlig = true, neste = 0;
  const linse = { x: 0, y: 0, mx: 0, my: 0, r: 0, mr: 0 };

  const hent = src => new Promise(ok => {
    const i = new Image();
    if (/^https?:/.test(src)) i.crossOrigin = "anonymous";       // nødvendig for å lese piksler fra Supabase
    i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  });

  // Utsnittet som fyller flaten uten å strekke bildet (som object-fit: cover)
  const dekk = (i, w, h) => {
    const s = Math.max(w / i.naturalWidth, h / i.naturalHeight), sw = w / s, sh = h / s;
    return [(i.naturalWidth - sw) / 2, (i.naturalHeight - sh) / 2, sw, sh];
  };

  function lesAv(p) {
    const c = document.createElement("canvas"); c.width = kol; c.height = rad;
    const y = c.getContext("2d", { willReadFrequently: true });
    y.drawImage(p.liten, ...dekk(p.liten, W, H), 0, 0, kol, rad);
    let d; try { d = y.getImageData(0, 0, kol, rad).data; } catch (_) { return null; }
    const v = new Float32Array(kol * rad), rod = new Uint8Array(kol * rad);
    let lav = 1, hoy = 0;
    for (let i = 0; i < v.length; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      v[i] = (r * .35 + g * .5 + b * .15) / 255;
      rod[i] = r > 110 && r > g * 1.9 && r > b * 1.7 ? 1 : 0;
      if (rod[i]) v[i] = Math.max(v[i], .55);
      lav = Math.min(lav, v[i]); hoy = Math.max(hoy, v[i]);
    }
    const spenn = Math.max(.15, hoy - lav);                      // strekk kontrasten, så mørke bilder også synes
    for (let i = 0; i < v.length; i++) v[i] = .03 + .97 * Math.pow((v[i] - lav) / spenn, 1.15);
    return { v, rod };
  }

  // Prikkene holder seg unna ugla, så streken i logoen alltid kan leses
  let ux = 0, uy = 0, ur = 0;
  function målUgle() {
    const u = hero.querySelector(".ugle"), h = hero.getBoundingClientRect(), r = u && u.getBoundingClientRect();
    if (r) { ux = r.left - h.left + r.width / 2; uy = r.top - h.top + r.height / 2; ur = r.width * .56; }
  }

  function mål() {
    målUgle();
    D = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
    flate.width = W * D; flate.height = H * D;
    celle = Math.max(8, Math.min(14, W / 110));
    tekstTopp = document.querySelector(".hero-bunn").getBoundingClientRect().top - hero.getBoundingClientRect().top - H * .05;
    kol = Math.ceil(W / celle); rad = Math.ceil(H / celle);
    if (til) { til.data = lesAv(til); fra = null; start = -TID; }
  }

  async function bytt() {
    neste = Infinity;
    for (let forsok = 0; forsok < kilder.length; forsok++) {
      nr = (nr + 1) % kilder.length;
      const p = kilder[nr];
      if (!p._r) {
        const stor = await hent(forsidebilde(p));
        if (!stor) continue;
        p._r = { p, stor, liten: p.mini ? await hent(p.mini) || stor : stor };
      }
      const data = lesAv(p._r);
      if (!data) continue;
      fra = til; til = { ...p._r, data }; start = performance.now(); neste = start + VENT;
      $("visesNa").hidden = false;
      $("visesNa").href = prosjektLenke(p);
      $("visesNavn").textContent = p.tittel;
      return;
    }
  }

  function tegn(t) {
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    const gull = new Path2D(), rod = new Path2D(), a = til.data, b = fra && fra.data;
    // På gult tegner prikkene de MØRKE delene av bildet, på petrol de LYSE. Slik er bildet aldri et negativ.
    const pol = HERO_ROD ? 1 : Math.max(0, Math.min(1, (fade - .28) / .18)), blekk = (v, r) => r ? v : v * pol + Math.pow(1 - v, 1.6) * .3 * (1 - pol);
    const f = Math.min(1, (t - start) / TID), bunn = tekstTopp;
    for (let r = 0; r < rad; r++) {
      const cy = (r + .5) * celle;
      const demp = cy > bunn ? Math.max(.2, 1 - (cy - bunn) / (H * .09)) : 1;        // roligere bak teksten og logoen
      for (let k = 0; k < kol; k++) {
        const i = r * kol + k, cx = (k + .5) * celle;
        const lokal = Math.max(0, Math.min(1, f * 1.9 - k / kol * .9)), e = lokal * lokal * (3 - 2 * lokal);
        let s = (b ? blekk(b.v[i] || 0, b.rod[i]) : 0) * (1 - e) + blekk(a.v[i], a.rod[i]) * e;
        s *= 1 - .55 * Math.sin(Math.PI * lokal);                                     // prikkene trekker seg sammen midt i byttet
        const er = e > .5 ? a.rod[i] : b ? b.rod[i] : a.rod[i];
        if (fade < .3 && (cx - ux) ** 2 + (cy - uy) ** 2 < ur * ur) continue;
        const rr = celle * .5 * Math.sqrt(s) * demp;
        if (rr < .35) continue;
        const sti = er ? rod : gull;
        sti.moveTo(cx + rr, cy); sti.arc(cx, cy, rr, 0, 6.283);
      }
    }
    x.fillStyle = FARGER.prikk(fade); x.fill(gull);
    x.fillStyle = FARGER.rod(fade); x.fill(rod);
    if (linse.r > 2) {
      x.save(); x.beginPath(); x.arc(linse.x, linse.y, linse.r, 0, 6.283); x.clip();
      x.drawImage(til.stor, ...dekk(til.stor, W, H), 0, 0, W, H);
      x.restore();
      x.lineWidth = 3; x.strokeStyle = "#fff"; x.beginPath(); x.arc(linse.x, linse.y, linse.r, 0, 6.283); x.stroke();
    }
  }

  const full = () => Math.min(170, Math.max(74, W * .1));
  hero.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = hero.getBoundingClientRect();
    if (!linse.mr) { linse.x = e.clientX - r.left; linse.y = e.clientY - r.top; }
    linse.mx = e.clientX - r.left; linse.my = e.clientY - r.top; linse.mr = full();
  });
  hero.addEventListener("pointerleave", () => linse.mr = 0);
  // Klikk i bildet åpner prosjektet
  hero.addEventListener("click", e => { if (!BERORING && til && !e.target.closest("a")) location.href = prosjektLenke(til.p); });
  new IntersectionObserver(([o]) => synlig = o.isIntersecting).observe(hero);
  addEventListener("resize", () => { if (hero.clientWidth !== W || Math.abs(hero.clientHeight - H) > 120) mål(); });

  let tegnet = "";
  function lokke(t) {
    requestAnimationFrame(lokke);
    if (!til || !synlig || scrollY > H) return;
    if (t > neste && !ROLIG && kilder.length > 1) bytt();
    if (BERORING && !ROLIG) {                                    // mobil: linsa vandrer rolig rundt av seg selv
      linse.mr = full();
      linse.mx = W * (.5 + .3 * Math.sin(t / 2900)); linse.my = H * (.36 + .16 * Math.sin(t / 2100 + 1));
    }
    linse.x += (linse.mx - linse.x) * .16; linse.y += (linse.my - linse.y) * .16; linse.r += (linse.mr - linse.r) * .14;
    // Tegn bare når noe faktisk har flyttet seg
    const na = [linse.x, linse.y, linse.r].map(v => v.toFixed(1)).join() + (t - start < TID + 60 ? t : "") + nr + W + fade.toFixed(3);
    if (na !== tegnet) { tegnet = na; tegn(ROLIG ? start + TID : t); }
  }
  mål(); bytt(); requestAnimationFrame(lokke);
}
// (startes i del 15, når fonten er lastet og teksten har fått riktig plass)


/* ---------------------------------------------------------------------
   7. PROSJEKTLISTER OG BILDET SOM FØLGER MUSA
   Når musa holdes over et prosjektnavn vises bildet oppe til høyre for
   pekeren. Tre ekstra kopier henger etter med ulik fart.
   (Skjules på mobil/nettbrett i style.css, siden det ikke finnes mus der.)
   --------------------------------------------------------------------- */
const fh = $("forhandsvisning"),
      hoved = fh.querySelector(".hoved"),
      lagene = [hoved, fh.querySelector(".sp1"), fh.querySelector(".sp2"), fh.querySelector(".sp3")],
      fart = [.28, .17, .11, .07];               // lavere tall = henger mer etter
const pos = lagene.map(() => ({ x: 0, y: 0 }));  // nåværende posisjon for hvert lag
let cx = 0, cy = 0, vis = false;                 // musas posisjon og om bildet vises
const OFFSET_X = 22, OFFSET_Y = 20;              // avstand fra pekeren

addEventListener("mousemove", e => { cx = e.clientX; cy = e.clientY; });

// Hvor bildet skal være: litt til høyre og over pekeren
function maal() { return { x: cx + OFFSET_X, y: cy - hoved.offsetHeight - OFFSET_Y }; }

function visBilde(src, e) {
  cx = e.clientX; cy = e.clientY;
  hoved.src = src;
  lagene.slice(1).forEach(l => l.style.backgroundImage = "url('" + src + "')");
  const m = maal();
  // Kopiene starter litt unna og "trekkes inn" mot hovedbildet
  pos.forEach((p, i) => { p.x = m.x + i * 70; p.y = m.y + i * 55; });
  fh.classList.add("synlig");
  vis = true;
}
function skjulBilde() { fh.classList.remove("synlig"); vis = false; }

// Animasjonsløkke: kjører ca. 60 ganger i sekundet.
// Hvert lag flytter seg en brøkdel av avstanden mot laget foran seg.
(function f() {
  if (vis) {
    const m = maal();
    pos.forEach((p, i) => {
      const t = i ? pos[i - 1] : m;
      p.x += (t.x - p.x) * fart[i];
      p.y += (t.y - p.y) * fart[i];
      lagene[i].style.transform = "translate(" + p.x + "px," + p.y + "px)";
    });
  }
  requestAnimationFrame(f);
})();
// Skjul bildet når man scroller (ellers kan det bli hengende igjen)
addEventListener("scroll", () => { if (vis) skjulBilde(); }, { passive: true });

// Lager prosjektlisten. Hvert prosjekt får TO utgaver i samme <li>:
//  1) PC: stort navn som blir kontur ved hover, med bildet som følger musa
//  2) Mobil, og «Alle prosjekter»: et bildekort
// CSS viser den som passer (style.css del 8 og 8b).
function lagProsjektliste(ul, prosjekter) {
  prosjekter.forEach((p, i) => {
    const li = lag("li"), lenke = prosjektLenke(p), bildeUrl = forsidebilde(p);

    const a = lag("a", "avslor-linje", p.tittel);
    a.href = lenke;
    a.dataset.text = p.tittel;
    a.style.setProperty("--i", i);
    // Lange titler får mindre skrift, så de holder seg på én linje
    a.style.setProperty("--tegn", Math.max(11, [...p.tittel].length));
    if (bildeUrl) {
      a.addEventListener("mouseenter", e => visBilde(bildeUrl, e));
      a.addEventListener("mouseleave", skjulBilde);
    }

    const kort = lag("a", "prosjektkort avslor-fade");
    kort.href = lenke;
    kort.style.setProperty("--i", i % 3);
    if (bildeUrl) {
      const bilde = new Image();
      bilde.src = bildeUrl; bilde.alt = ""; bilde.loading = "lazy";
      bilde.onerror = () => bilde.remove();
      kort.append(bilde);
    }
    const innhold = lag("span", "kort-innhold"), tekster = lag("span", "kort-tekster");
    tekster.append(lag("span", "kort-navn", p.tittel));
    if (p.undertittel) tekster.append(lag("span", "kort-under", p.undertittel));
    const pil = lag("span", "kort-pil", "→");
    pil.setAttribute("aria-hidden", "true");
    innhold.append(tekster, pil);
    const merker = [visTrinn(p.trinn), p.kategorier[0]].filter(Boolean).join(" / ");
    if (merker) kort.append(lag("span", "kort-nr", merker));
    kort.append(innhold);
    li.append(a, kort);
    ul.append(li);
  });
}

if (SIDE === "forside") {
  const antall = SITE.antallPaForsiden || PROSJEKTER.length;
  lagProsjektliste($("prosjektListe"), PROSJEKTER.slice(0, antall));
  if (!PROSJEKTER.length) $("seAlle").hidden = true;
  $("seAlleAntall").textContent = PROSJEKTER.length;
}


/* ---------------------------------------------------------------------
   8. LYSBOKS (bilde eller video i stor størrelse)
   --------------------------------------------------------------------- */
const lys = $("lysboks"), lysFlate = $("lysFlate");
let lysListe = [], naa = 0, forFokus = null;

function visLys() {
  const m = lysListe[naa];
  let e;
  if (m.type === "video") {
    e = lag("video"); e.src = m.url; e.controls = true; e.playsInline = true; e.autoplay = true;
    if (m.posterUrl) e.poster = m.posterUrl;
  } else if (m.type === "youtube") {
    e = lag("iframe"); e.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(m.sti) + "?autoplay=1&rel=0";
    e.allow = "autoplay; fullscreen; encrypted-media"; e.allowFullscreen = true; e.title = m.tekst || "Video";
    e.referrerPolicy = "strict-origin-when-cross-origin";
  } else { e = new Image(); e.src = m.url; e.alt = m.tekst || ""; }
  lysFlate.replaceChildren(e);                       // stopper også videoen som eventuelt spilte
  $("lysTekst").textContent = m.tekst || "";
  $("lysTekst").hidden = !m.tekst;
  $("lysTeller").textContent = (naa + 1) + " / " + lysListe.length;
  lys.querySelectorAll(".bla").forEach(b => b.hidden = lysListe.length < 2);
}
function apne(medier, n) {
  forFokus = document.activeElement;
  lysListe = medier; naa = n;
  visLys();
  lys.hidden = false;
  document.body.classList.add("lys-apen");
  stoppScroll(true);
  lys.querySelector(".lukk").focus();
}
function lukk() {
  if (lys.hidden) return;
  lys.hidden = true;
  lysFlate.replaceChildren();
  document.body.classList.remove("lys-apen");
  stoppScroll(false);
  if (forFokus) forFokus.focus({ preventScroll: true });
}
function bla(d) { if (lysListe.length > 1) { naa = (naa + d + lysListe.length) % lysListe.length; visLys(); } }
lys.addEventListener("click", e => {
  if (e.target === lys || e.target === lysFlate || e.target.classList.contains("lukk")) lukk();
  else if (e.target.classList.contains("forrige")) bla(-1);
  else if (e.target.classList.contains("neste")) bla(1);
});
let sveipStart = null;
lys.addEventListener("touchstart", e => { sveipStart = e.touches[0].clientX; }, { passive: true });
lys.addEventListener("touchend", e => {
  if (sveipStart === null) return;
  const dx = e.changedTouches[0].clientX - sveipStart;
  if (Math.abs(dx) > 50 && e.target.tagName !== "VIDEO") bla(dx < 0 ? 1 : -1);
  sveipStart = null;
});


/* ---------------------------------------------------------------------
   9. BILDEKARUSELL (forsiden) OG ALBUM (prosjektsiden)
   --------------------------------------------------------------------- */
// Én rute med bilde, eventuelt med spilleknapp over
function rute(m, etikett, klikk) {
  const f = lag("figure"), k = lag("button"), src = stillbilde(m);
  k.type = "button";
  k.setAttribute("aria-label", etikett);
  if (src) {
    const i = new Image();
    i.src = src; i.alt = m.tekst || ""; i.loading = "lazy";
    i.onerror = () => i.remove();
    k.append(i);
  } else f.classList.add("uten-bilde");
  if (m.type !== "bilde") k.append(lag("span", "spill", "▶"));
  k.onclick = klikk;
  f.append(k);
  return f;
}

// Karusellen: inntil to bilder fra hvert prosjekt, blandet
if (SIDE === "forside") {
  const kar = [];
  for (let n = 1; n < 4 && kar.length < 14; n++) PROSJEKTER.forEach(p => {
    const m = p.medier.filter(x => x.type === "bilde")[n];
    if (m && kar.length < 14) kar.push({ ...m, tekst: m.tekst || p.tittel });
  });
  if (kar.length < 3) document.querySelector(".karusell").hidden = true;
  else {
    const spor = lag("div", "kar-spor");
    const bredde = Math.min(innerWidth * (innerWidth < 700 ? .52 : .62), 380) + 16;
    const gjenta = Math.max(1, Math.ceil(innerWidth * 1.2 / (kar.length * bredde)));
    for (let r = 0; r < gjenta * 2; r++) kar.forEach((m, n) => {
      const f = rute(m, "Åpne bilde fra " + m.tekst, () => apne(kar, n));
      if (r) { f.setAttribute("aria-hidden", "true"); f.firstChild.tabIndex = -1; }   // kopiene er bare pynt
      spor.append(f);
    });
    spor.style.setProperty("--tid", Math.max(30, kar.length * gjenta * 7) + "s");
    $("karusell").append(spor);
    $("karusell").classList.add("avslor-fade");
  }
}
if (PROSJEKT) PROSJEKT.medier.forEach((m, n) => {
  const f = rute(m, (m.type === "bilde" ? "Åpne bilde " : "Spill video ") + (n + 1), () => apne(PROSJEKT.medier, n));
  f.classList.add("avslor-fade");
  f.style.setProperty("--i", n % 3);
  if (m.tekst) f.append(lag("figcaption", "", m.tekst));
  $("album").append(f);
});


/* ---------------------------------------------------------------------
   9b. BILDER SOM LEVER: PARALLAKSE
   Bildene i albumet og karusellen er litt forstørret (se style.css) og
   forskyves opp og ned når du scroller, så de ser ut til å ligge
   "bak" rammen. Svart-hvitt → farge styres helt av CSS.
   Bare bilder som er synlige regnes på, så det går raskt.
   --------------------------------------------------------------------- */
if (document.body.classList.contains("parallakse") && "IntersectionObserver" in window) {
  const synlige = new Set();
  const vakt = new IntersectionObserver(el => el.forEach(o =>
    o.isIntersecting ? synlige.add(o.target) : synlige.delete(o.target)));
  document.querySelectorAll(".album figure, .spor-karusell figure").forEach(f => vakt.observe(f));

  const STYRKE = 7;   // hvor mye bildene forskyves (% av høyden). Høyere = kraftigere
  (function parallakse() {
    const h = innerHeight;
    synlige.forEach(f => {
      const r = f.getBoundingClientRect();
      // -1 når bildet er nederst på skjermen, 0 i midten, 1 øverst
      const p = (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2);
      const img = f.querySelector("img");
      if (img) img.style.setProperty("--py", (-p * STYRKE).toFixed(2) + "%");
    });
    requestAnimationFrame(parallakse);
  })();
}


/* ---------------------------------------------------------------------
   9b2. SVART-HVITT PÅ MOBIL
   På telefon og nettbrett kan man ikke "holde over" et bilde. I stedet
   får bildet farge når det er midt på skjermen (klassen "i-fokus"),
   og blir svart-hvitt igjen når det glir ut. CSS gjør overgangen myk.
   --------------------------------------------------------------------- */
// Prosjektkortene "våkner" også når de er midt på skjermen (bildet zoomer
// litt inn og pila blir gul) – det gjelder alltid på berøringsskjerm.
if (BERORING && "IntersectionObserver" in window) {
  const synligeMobil = new Set();
  const vaktMobil = new IntersectionObserver(el => el.forEach(o => {
    if (o.isIntersecting) synligeMobil.add(o.target);
    else { synligeMobil.delete(o.target); o.target.classList.remove("i-fokus"); }
  }));
  document.querySelectorAll(".album figure, .spor-karusell figure, .prosjektkort").forEach(f => vaktMobil.observe(f));

  (function fokus() {
    const bw = innerWidth, bh = innerHeight;
    synligeMobil.forEach(f => {
      const r = f.getBoundingClientRect();
      // Avstand fra bildets midtpunkt til skjermens midtpunkt (0 = midt på)
      const dx = Math.abs(r.left + r.width / 2 - bw / 2) / bw;
      const dy = Math.abs(r.top + r.height / 2 - bh / 2) / bh;
      // Karusellen går sidelengs → sjekk både bredde og høyde. Albumet → bare høyde.
      const iKarusell = !!f.closest(".spor-karusell");
      f.classList.toggle("i-fokus", dy < 0.25 && (!iKarusell || dx < 0.22));
    });
    requestAnimationFrame(fokus);
  })();
}


/* ---------------------------------------------------------------------
   9c. BÅNDET SOM REAGERER PÅ SCROLLING
   Det gule båndet ruller av seg selv, går fortere jo raskere du
   scroller, og snur retning når du scroller oppover.
   (Slås av under «Effekter» – da ruller det jevnt som før.)
   --------------------------------------------------------------------- */
const bandSpor = $("band");
if (INN.bandScroll && !ROLIG) {
  bandSpor.classList.add("js-styrt");       // slår av CSS-animasjonen
  let x = 0, retning = 1, sistY = scrollY, ekstra = 0, sistT = performance.now();
  (function rull(t) {
    const dt = Math.min(64, t - sistT) / 1000;    // sekunder siden forrige bilde
    sistT = t;
    const dy = scrollY - sistY;                   // hvor langt det er scrollet siden sist
    sistY = scrollY;
    if (dy > 0) retning = 1;                      // ned → båndet går mot venstre
    else if (dy < 0) retning = -1;                // opp → båndet går mot høyre
    // Ekstra fart fra scrollingen, myk opp og ned (0.08 = hvor raskt den roer seg)
    ekstra += (Math.min(Math.abs(dy) * 45, 2600) - ekstra) * 0.08;
    const halv = bandSpor.scrollWidth / 2;        // teksten står to ganger, så halvparten = én runde
    const grunnfart = halv / 30;                  // samme fart som før: én runde på 30 sekunder
    x -= (grunnfart + ekstra) * retning * dt;
    if (x <= -halv) x += halv;                    // start på nytt uten hopp
    if (x > 0) x -= halv;
    bandSpor.style.transform = "translate3d(" + x + "px,0,0)";
    requestAnimationFrame(rull);
  })(performance.now());
}


/* ---------------------------------------------------------------------
   10. TEKST SOM GLIR INN NÅR DU SCROLLER
   - settTittel() deler en overskrift opp i linjer og bokstaver.
     Hver bokstav ligger i en "maske" og glir opp fra under linja.
   - Elementer med klassen "avslor", "avslor-linje" eller "avslor-fade"
     får klassen "vist" når de kommer inn på skjermen, og CSS gjør
     resten (style.css del 10b).
   --------------------------------------------------------------------- */

// valg.bokstaver=false → hele ord glir inn i stedet for enkeltbokstaver.
// (Ingenting glir inn før lasteskjermen er borte – se del 15.)
function settTittel(el, arr, valg = {}) {
  const linjeListe = liste(arr).map(String);
  el.innerHTML = "";
  el.setAttribute("aria-label", linjeListe.join(" "));   // skjermlesere leser hele teksten
  el.classList.add("avslor");
  let n = 0;                                              // teller for forsinkelse
  // Struktur: linje (.maske) → ord (.ord, klipper bort det som er utenfor) → bokstav (.bokstav, glir opp)
  // Hvert ord har sin egen "maske", så lange linjer kan brytes pent på mobil.
  linjeListe.forEach((tekst, li) => {
    const linje = lag("span", "maske");
    linje.setAttribute("aria-hidden", "true");
    tekst.split(" ").filter(Boolean).forEach((ord, oi) => {
      if (oi) linje.append(" ");                          // vanlig mellomrom = linjen kan brytes her
      const ordBoks = lag("span", "ord");
      if (valg.bokstaver === false) {
        const b = lag("span", "bokstav", ord);            // hele ordet glir inn samlet
        b.style.setProperty("--i", li * 4 + oi);
        ordBoks.append(b);
      } else {
        [...ord].forEach(tegn => {
          const b = lag("span", "bokstav", tegn);
          b.style.setProperty("--i", n++);
          ordBoks.append(b);
        });
        n++;                                              // litt pause mellom ordene
      }
      linje.append(ordBoks);
    });
    el.append(linje);
  });
}

// IntersectionObserver sier fra når et element kommer inn på skjermen
let avslorer = null;
function startAvsloring() {
  const alle = document.querySelectorAll(".avslor,.avslor-linje,.avslor-fade");
  if (ROLIG || !("IntersectionObserver" in window)) {
    alle.forEach(e => e.classList.add("vist", "ferdig"));   // vis alt med en gang
    return;
  }
  // Prosjektnavnene (.avslor-linje) er helt klippet bort før de vises, og da
  // regner nettleseren dem som usynlige. Derfor følger vi med på elementet
  // rundt (<li>) i stedet, og animerer lenken inni.
  const hvem = new Map();                                 // det vi følger med på → det som skal animeres
  alle.forEach(e => {
    // Tekst på det store bildet øverst er alltid synlig når siden åpnes,
    // så den glir inn med en gang (uten å vente på at den "kommer inn")
    if (e.closest(".hero")) {
      e.classList.add("vist");
      setTimeout(() => e.classList.add("ferdig"), 2500);
      return;
    }
    hvem.set(e.classList.contains("avslor-linje") ? e.parentElement : e, e);
  });

  avslorer = new IntersectionObserver(elementer => {
    elementer.forEach(o => {
      if (o.isIntersecting) {
        const el = hvem.get(o.target);
        el.classList.add("vist");
        avslorer.unobserve(o.target);                     // animer bare én gang
        setTimeout(() => el.classList.add("ferdig"), 2500);   // animasjonen er over
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
  hvem.forEach((_, mal) => avslorer.observe(mal));
}


/* ---------------------------------------------------------------------
   11. LOGOEN SOM KRYMPER NÅR MAN SCROLLER
   Logoen starter nederst på skjermen i full bredde (samme sted som på
   lasteskjermen), og glir opp i hjørnet og blir mindre når du scroller.
   Når den er liten, får den en mørk bakgrunn (klassen "brikke"), så den
   alltid kan leses.
   --------------------------------------------------------------------- */
const logo = $("logo"), pad = () => parseFloat(getComputedStyle(logo).left);
let full = 1, liten = 1, bandH = 0, hFull = 0, senter = 0, sistW = 0;

// Måler hvor stor skriften må være for at logoen skal fylle bredden
function mål() {
  const bredde = document.documentElement.clientWidth;   // bredde uten rullefelt
  logo.style.transform = "none";
  logo.style.fontSize = "100px";                         // mål alltid ved 100px
  const r = logo.getBoundingClientRect();
  const maalBredde = bredde - pad() * 2;
  const fs = 100 * maalBredde / r.width;                 // regn ut riktig skriftstørrelse
  logo.style.fontSize = fs + "px";
  hFull = r.height * fs / 100;
  full = maalBredde;
  // Størrelsen logoen krymper til (mindre på mobil)
  liten = Math.min(Math.max(bredde < 700 ? 140 : 170, bredde * .2), 300);
  bandH = $("bandboks").offsetHeight;
  sistW = bredde;
  document.documentElement.style.setProperty("--logo-fs", fs + "px");   // lasteskjermen bruker samme størrelse
  plasser();
  document.body.classList.add("fit");
}
function plasser() {
  senter = innerHeight - hFull - pad() * .8;             // nederst på skjermen
  const rot = document.documentElement.style;
  rot.setProperty("--logo-top", senter + "px");
  rot.setProperty("--logo-h", hFull + "px");             // teksten på forsiden legger seg over logoen
  rot.setProperty("--band-h", bandH + "px");
  oppdater();
}
// De andre sidene: hvit → gull (t = 0–1)
const farge = t => `rgb(255,${Math.round(255 - 51 * t)},${Math.round(255 * (1 - t))})`;

// Kjøres hver gang du scroller
function oppdater() {
  let y, t;
  if (SIDE !== "forside") {
    const bandTopp = $("bandboks").getBoundingClientRect().top;
    y = 16 + Math.max(0, bandH - Math.max(0, bandTopp));
    t = Math.min(1, scrollY / (innerHeight * .8));
    logo.style.transform = "scale(" + (liten / full) + ")";
  } else {
    const p = Math.min(1, scrollY / (innerHeight * .75)), e = p * p * (3 - 2 * p), slutt = 16 + bandH;
    // Følger siden oppover i starten, så logoen aldri havner oppå båndet
    y = Math.max(slutt, Math.min(senter - scrollY, senter + (slutt - senter) * e));
    // Fargeovergangen er ferdig når du har scrollet 60 % av skjermhøyden
    fade = INN.gulStart ? Math.max(0, Math.min(1, scrollY / (innerHeight * .6))) : 1;
    const st = $("hjem").style;
    st.setProperty("--hero-bunn", FARGER.bunn(fade));
    st.setProperty("--hero-tekst", FARGER.tekst(fade));
    st.setProperty("--hero-prikk", FARGER.prikk(fade));
    st.setProperty("--fade", fade);
    st.setProperty("--tekst-synlig", Math.max(0, Math.min(1, 1.1 - scrollY / (innerHeight * .08))));   // teksten viker for logoen
    logo.style.transform = "scale(" + (1 + (liten / full - 1) * e) + ")";
  }
  logo.style.top = y + "px";
  if (SIDE === "forside") {
    // Ugla vises når IM-LINJA har landet, men ikke der den store logoen allerede står
    const h = hFull * liten / full, om = $("om").getBoundingClientRect(), topp = y + h + 14;
    const m = $("skolemerke"), vis = scrollY > innerHeight * .74 && !(om.top < topp + m.offsetHeight && om.bottom > topp);
    m.style.setProperty("--merke-top", topp + "px");
    m.classList.toggle("vis", vis);
    m.tabIndex = vis ? 0 : -1; m.setAttribute("aria-hidden", !vis);
  }
  logo.style.color = SIDE === "forside" ? (INN.gulStart ? FARGER.logo(fade) : farge(Math.min(1, scrollY / (innerHeight * .35)))) : farge(t);
  logo.classList.toggle("brikke", scrollY > innerHeight * .74);
}
addEventListener("scroll", oppdater, { passive: true });
// Ved endring av vindusstørrelse: mål på nytt bare hvis bredden endret seg
// (på mobil endres høyden når adressefeltet skjules – da holder det å flytte)
addEventListener("resize", () => {
  document.documentElement.clientWidth !== sistW ? mål() : plasser();
});
// Vent til fonten er lastet før vi måler, ellers blir målingen feil
(document.fonts ? document.fonts.ready : Promise.resolve()).then(mål);


/* ---------------------------------------------------------------------
   12. MYK SCROLLING (Lenis)
   Lenis gjør at siden glir mykt etter når du scroller med mus eller
   styreflate, med treghet. På mobil brukes telefonens egen
   scrolling (den er allerede myk). Biblioteket ligger i vendor/lenis.min.js.

   lerp: hvor raskt siden tar igjen scrollingen (0.05 = veldig mykt,
         0.15 = raskere). Endre tallet for å justere følelsen.
   --------------------------------------------------------------------- */
let lenis = null;
if (window.Lenis && !ROLIG) {
  lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 1,
    anchors: true,        // lenker som #arbeid glir også mykt
    autoRaf: true         // Lenis oppdaterer seg selv hvert bilde
  });
}
// Stopper/starter scrolling (brukes når meny, lysboks eller innlogging er åpen)
function stoppScroll(stopp) {
  if (!lenis) return;
  stopp ? lenis.stop() : lenis.start();
}
// Scroller til toppen – mykt med Lenis, ellers med nettleserens egen
function tilToppen() {
  if (lenis) lenis.scrollTo(0, { duration: 1.6 });
  else scrollTo({ top: 0, behavior: ROLIG ? "auto" : "smooth" });
}


/* ---------------------------------------------------------------------
   13. HAMBURGERMENYEN, HJEM-KNAPPEN OG TASTATUR
   --------------------------------------------------------------------- */
const knapp = $("menyknapp"), meny = $("meny");

// vis=true åpner menyen, vis=false lukker den
function veksle(vis) {
  if (meny.hidden === !vis) return;                     // allerede slik
  meny.hidden = !vis;
  knapp.setAttribute("aria-expanded", vis);
  document.body.classList.toggle("meny-apen", vis);     // CSS skjuler logoen når denne klassen finnes
  stoppScroll(vis);
}
knapp.onclick = () => veksle(meny.hidden);
meny.querySelectorAll("a").forEach(a => a.addEventListener("click", () => veksle(false)));

// "Hjem" skal alltid gå helt til toppen. På forsiden scroller vi selv
// (forsiden står "sticky", så #hjem stopper ikke alltid helt øverst).
// På prosjektsiden er Hjem en vanlig lenke tilbake til forsiden.
document.querySelectorAll('a[href="#hjem"]').forEach(lenke => {
  lenke.addEventListener("click", e => {
    e.preventDefault();                       // stopp den vanlige hoppingen
    e.stopImmediatePropagation();             // la ikke Lenis håndtere denne lenken
    veksle(false);
    tilToppen();
    history.replaceState(null, "", location.pathname + location.search);   // fjern #hjem fra adressen
  }, true);
});

addEventListener("keydown", e => {
  if (e.key === "Escape") { veksle(false); lukk(); }
  if (!lys.hidden) {
    if (e.key === "ArrowLeft") bla(-1);
    if (e.key === "ArrowRight") bla(1);
  }
});

// Er du logget inn, viser menyen navnet ditt i stedet for «Logg inn»
if (MEG) document.querySelectorAll(".logg-inn-knapp").forEach(k => k.textContent = "Verkstedet til " + MEG.navn);


/* ---------------------------------------------------------------------
   14. DEN RØDE PRIKKEN OG KONTAKTSIRKELEN
   --------------------------------------------------------------------- */
// Prikken flytter seg 18 % av avstanden mot musa hvert bilde, så den
// henger litt etter og beveger seg mykt.
const prikk = $("prikk");
let px = 0, py = 0, mx = 0, my = 0;
addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; prikk.style.opacity = 1; });
(function f() {
  px += (mx - px) * .18;
  py += (my - py) * .18;
  prikk.style.transform = `translate(${px}px,${py}px)`;
  requestAnimationFrame(f);
})();

// Merk når du har scrollet forbi det meste av det store bildet øverst
// (brukes på mobil for å vise kontaktsirkelen først da)
const sjekkTopp = () => document.body.classList.toggle("forbi-topp", scrollY > innerHeight * .6);
addEventListener("scroll", sjekkTopp, { passive: true });
sjekkTopp();

// Merk når prosjektlisten er på skjermen (CSS skjuler da kontaktsirkelen
// på mobil, så den ikke ligger oppå pilene på prosjektkortene)
if ("IntersectionObserver" in window) {
  const iBildet = new Set();
  const vaktListe = new IntersectionObserver(el => {
    el.forEach(o => o.isIntersecting ? iBildet.add(o.target) : iBildet.delete(o.target));
    document.body.classList.toggle("over-prosjekter", iBildet.size > 0);
  });
  document.querySelectorAll(".prosjekter ul").forEach(u => vaktListe.observe(u));
}

// Skjul kontaktsirkelen mens bunnen (footeren) er synlig på skjermen
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([f]) => document.body.classList.toggle("fot-synlig", f.isIntersecting),
    { threshold: 0.25 }).observe(document.querySelector("footer"));
}


/* ---------------------------------------------------------------------
   15. NÅR SIDEN ER FERDIG LASTET
   Mål logoen en siste gang, fjern lasteskjermen og start animasjonene
   som skal skje når tekst kommer inn på skjermen.
   --------------------------------------------------------------------- */
let erFerdig = false;
// Ble siden lastet på nytt (F5 / oppdater)? Da skal forsiden starte helt fra toppen.
// Nettleseren prøver selv å hoppe tilbake dit du var, så vi tvinger den til toppen.
const lastetPaNytt = (performance.getEntriesByType("navigation")[0] || {}).type === "reload";
function ferdig() {
  if (erFerdig) return;
  erFerdig = true;
  if (lastetPaNytt && SIDE === "forside") {
    const tilNull = () => { scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); };
    tilNull();
    setTimeout(tilNull, 80);    // én gang til, i tilfelle nettleseren hopper etter oss
  }
  mål();
  if (SIDE === "forside" && INN.rasterForside) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { mål(); startRaster(); });
  // Prosjektsiden har ingen stor logo-intro, så lasteskjermen forsvinner raskt
  setTimeout(() => {
    document.body.classList.add("klar");
    startAvsloring();
  }, SIDE === "forside" ? 700 : 100);
}
// Hvis siden allerede er ferdig lastet når denne filen kjører, start med en gang
if (document.readyState === "complete") ferdig();
else addEventListener("load", ferdig);
