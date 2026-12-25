/* =====================================================================
   START.JS – henter prosjektene og starter siden
   ---------------------------------------------------------------------
   1. Henter publiserte prosjekter og sidetekster (lager.js)
   2. Legger resultatet i SITE, PROSJEKTER, PROSJEKT og MEG
   3. Laster script.js, som bygger siden
   Går noe galt med databasen, vises siden likevel, med en forklaring.
   ===================================================================== */
let PROSJEKTER = [], PROSJEKT = null, MEG = null;

// Fargevalget huskes i nettleseren, så lasteskjermen får riktig farge med en gang neste gang
try { if (localStorage.getItem("im-hero") === "rod") document.documentElement.dataset.hero = "rod"; } catch (_) {}

(async () => {
  const side = document.body.dataset.side;
  // Lastet på nytt? Da starter forsiden på toppen
  if (side === "forside" && (performance.getEntriesByType("navigation")[0] || {}).type === "reload") {
    history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname);
  }
  try {
    const lager = await Lager.start();
    // Svarer ikke databasen innen 8 sekunder, vises siden uten prosjekter
    const forLenge = new Promise((_, nei) => setTimeout(() => nei(new Error("Databasen svarte ikke i tide")), 8000));
    const [data, meg] = await Promise.race([forLenge, Promise.all([lager.offentlig(), lager.meg().catch(() => null)])]);
    PROSJEKTER = data.prosjekter;
    MEG = meg;
    // Tekster lærere har lagret går foran content.js (tomme felt hoppes over)
    for (const [k, v] of Object.entries(data.side)) if (k === "akkuratNa" || (Array.isArray(v) ? v.length : v)) SITE[k] = v;
    try { localStorage.setItem("im-hero", SITE.heroFarge === "rod" ? "rod" : "gul"); } catch (_) {}
    // Forhåndsvisning av farger: ?hero=rod&prosjekt=gul (endrer ingenting for andre)
    const valg = new URLSearchParams(location.search);
    for (const [navn, felt] of [["hero", "heroFarge"], ["prosjekt", "prosjektFarge"]])
      if (["gul", "rod"].includes(valg.get(navn))) SITE[felt] = valg.get(navn);

    if (side === "prosjekt") {
      const slug = new URLSearchParams(location.search).get("p") || "";
      PROSJEKT = PROSJEKTER.find(p => p.slug === slug) || null;
      // Ikke publisert ennå? Eieren og lærere kan forhåndsvise
      if (!PROSJEKT && MEG && (PROSJEKT = await lager.fraSlug(slug))) {
        const v = document.createElement("div");
        v.className = "varsel";
        v.textContent = "Forhåndsvisning. Bare du og lærerne kan se dette til det er publisert.";
        document.querySelector(".band").before(v);
      }
    }
    if (lager.demo && side === "forside") {
      const d = document.createElement("p");
      d.className = "demo";
      d.textContent = "Demomodus: siden er ikke koblet til databasen ennå, så prosjektene er eksempler.";
      document.querySelector("footer").before(d);
    }
  } catch (e) {
    console.error(e);
    SITE.feil = "Prosjektene er ikke tilgjengelige akkurat nå. Prøv igjen litt senere.";
  }
  const s = document.createElement("script");
  s.src = "script.js?v=8";
  document.body.append(s);
})();
