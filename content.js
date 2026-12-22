/* =====================================================================
   CONTENT.JS – tekstene på nettsiden
   ---------------------------------------------------------------------
   Prosjektene ligger IKKE her. De lages i verkstedet (studio.html).
   Feltene merket med * kan lærere også endre på nettsiden:
   Logg inn → Forsiden. Det som lagres der, går foran det som står her.
   ===================================================================== */
const SITE = {
  navn: "IM-LINJA",                       // den store logoteksten. Prøv f.eks. "GREVESKOGEN IM"
  sidetittel: "IM-linja på Greveskogen",  // fanen i nettleseren
  heroTekst: ["VI KODER, FILMER, DESIGNER", "OG BYGGER TING SOM VIRKER"],              // *
  akkuratNa: "",                          // * liten «Akkurat nå»-boks på forsiden. Tom = skjult
  band: "SE HVA VI LAGER",                // * det gule båndet
  prosjekterTittel: ["UTVALGTE", "PROSJEKTER"],
  antallPaForsiden: 6,                    // resten ligger under «Se alle prosjekter»
  karusellTittel: ["RETT FRA", "KLASSEROMMET"],
  omTittel: ["OM", "LINJA"],
  omTekst: [                              // * ett element = ett avsnitt
    "Informasjonsteknologi og medieproduksjon (IM) er en yrkesfaglig linje på Greveskogen videregående skole i Tønsberg. Her lærer du ved å lage ting: nettsider, spill, film, design og løsninger som faktisk skal brukes.",
    "På Vg1 jobber vi med medieproduksjon, programmering og teknologiforståelse, og er ute i praksis én dag i uka. På Vg2 kan du fortsette med IT her hos oss, og etterpå gå videre som lærling eller ta påbygg.",
    "Prosjektene du ser her, er laget av elevene."
  ],
  omLenke: "https://www.vestfoldfylke.no/no/skoler/greveskogen-vgs/meny/opplaringstilbud/informasjonsteknologi-og-medieproduksjon/",
  epost: "greveskogen.vgs@vestfoldfylke.no",                                           // *
  instagram: "https://www.instagram.com/grevenvgs/",                                   // *
  skole: "https://www.vestfoldfylke.no/no/skoler/greveskogen-vgs/",

  // Kategoriene elevene kan velge mellom (og som blir filterknapper)
  kategorier: ["Programmering", "Nettside", "Spill", "Film", "Foto", "Design", "Drift og nettverk", "KI", "3D og VR"],

  // Effekter: true = på, false = av
  innstillinger: { parallakse: true, bandScroll: true, rasterForside: true }
};
