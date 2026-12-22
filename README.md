# IM-LINJA – prosjektsiden

Nettside der elevene på IM viser frem prosjektene sine. Bygget videre på FAMILIENKARLSEN-siden:
vanlige filer, ingenting som må bygges.

**Vil du bare prøve?** Dobbeltklikk `index.html`. Siden starter i demomodus med eksempelprosjekter.
Trykk **+** eller *Meny → Logg inn*, og velg **Som elev** eller **Som lærer**. Alt virker, men lagres bare i nettleseren din.

---

## Slik virker det

1. Eleven lager konto med **klassekoden** og e-post.
2. Eleven lager et prosjekt og legger inn bilder, video og tekst. Alt lagres automatisk.
3. Eleven trykker **Send til godkjenning**. Da låses prosjektet.
4. Du ser gjennom det, og velger **Publiser** eller **Send tilbake** med en kommentar.
5. Stjernen (**Løft frem**) flytter prosjektet først på forsiden.

**Hvorfor ikke GitHub-nøkkel som på familiesiden?** Der deler alle brukerne samme nøkkel, og alle som logger inn kan
i praksis endre hele nettstedet. Det går i en familie, men ikke når elever lager konto selv. Her har hver elev sin egen
konto i en database (Supabase), og databasen selv passer på hvem som får gjøre hva.

---

## Oppsett (ca. 20 minutter, én gang)

Menynavnene hos Supabase kan endre seg litt over tid.

### 1. Lag databasen
1. Lag konto på <https://supabase.com> og trykk **New project**. Velg en region i EU, f.eks. Stockholm.
2. Åpne **SQL Editor**, lim inn hele `supabase/oppsett.sql` og trykk **Run**.
3. Nederst vises **KLASSEKODEN**. Skriv den ned.

### 2. To innstillinger under Authentication
- **Sign In / Providers → Email:** slå **av** *Confirm email*. Ellers venter elevene på en bekreftelse på e-post,
  og Supabase sender bare et par slike i timen. Klassekoden er sperren i stedet.
- **Rate Limits:** øk grensen for *sign-ups and sign-ins* fra 30 til f.eks. 150 per 5 minutter.
  Hele klassen har samme IP-adresse på skolenettet, så ellers kan noen bli avvist når alle lager konto samtidig.

### 3. Koble til nettsiden
Finn **Project URL** og **Publishable key** (`sb_publishable_...`) under *Project Settings → API Keys / Data API*,
og lim dem inn i `config.js`. Publishable key er laget for å være offentlig.
**Lim aldri inn `sb_secret_...`.** Den går forbi alle reglene.

### 4. Gjør deg selv til lærer
1. Åpne siden og lag en vanlig konto med klassekoden.
2. Kjør dette i SQL Editor: `select privat.gjor_til_laerer('din@epost.no');`
3. Last siden på nytt. Nå har du fanene **Godkjenning**, **Elever** og **Forsiden**.
   Andre lærere gjør du til lærer under **Elever**.

### 5. Publiser
Last opp alle filene til et GitHub-repo, og slå på *Settings → Pages → Deploy from branch → main / root*.
Siden kan også ligge på en vanlig webserver, f.eks. Linux-maskinen på Digilaben. Databasen er den samme.

---

## Før dere tar den i bruk
- **Avklar med skolen.** Elevenes navn, e-post og bilder lagres hos en ekstern leverandør. Hør med ledelsen eller
  personvernombudet i fylkeskommunen om databehandleravtale og samtykke.
- **Fyll ut `personvern.html`.** Den er et utkast med felt i [klammer].
- **Logo:** Skolens logo står i original, i farger og med svart tekst på hvit flate. Skal den stå på mørk bakgrunn, bruk
  varianten med hvit tekst. Ensfarget svart eller hvit logo krever godkjenning fra seksjonsleder for kommunikasjon.

## Grenser på gratisnivået (sjekket desember 2026)
- **1 GB filer** og **50 MB per fil.** Bilder krympes automatisk, men videoer spiser plass: 1 GB er rundt 20 videoer på 50 MB.
  Lange filmer bør ligge på YouTube (*Legg til video fra YouTube*).
- **Databasen settes på pause etter én uke uten bruk**, f.eks. i sommerferien. Da vises siden uten prosjekter til du logger inn hos
  Supabase og trykker *Restore*. Betalt nivå har ikke pause.
- Ingen automatisk sikkerhetskopi. Be elevene beholde originalene.

## Daglig bruk
| Du vil … | Gjør dette |
|---|---|
| Gi en elev nytt passord | Elever → Nytt passord. Gi det til eleven, som kan bytte det under Min konto |
| Stenge for nye kontoer | Elever → Bytt kode → la feltet stå tomt |
| Fjerne et prosjekt fra siden | Godkjenning → Publisert → Åpne → Ta ned |
| Stenge ute en elev | Elever → Steng. Publiserte prosjekter blir stående |
| Rydde når et kull slutter | Elever → Slett. Prosjektene blir stående, men kontoen og e-posten forsvinner |
| Endre tekst på forsiden | Forsiden |
| Endre navn, kategorier eller effekter | `content.js` |

Bytt klassekode hver høst.

## Filene
| Fil | Hva den gjør |
|---|---|
| `index.html`, `prosjekt.html`, `prosjekter.html` | Forsiden, ett prosjekt, alle prosjekter med filter |
| `studio.html` + `studio.js` + `studio.css` | Verkstedet: konto, redigering og lærersidene |
| `content.js` | Navnet på siden, tekster og kategorier |
| `config.js` | Koblingen til Supabase |
| `lager.js` | Alt som hentes og lagres (Supabase eller demo) |
| `start.js`, `script.js`, `style.css` | Henter prosjektene, bygger siden, utseendet (fargene ligger øverst i `style.css`) |
| `supabase/oppsett.sql` | Databasen med alle tilgangsreglene |
| `eksempel.js`, `images/eksempel/` | Eksemplene i demomodus. Kan slettes når Supabase er koblet til |
| `fonts/`, `vendor/` | Fonten Archivo, Lenis og supabase-js. Ligger lokalt, så siden henter ingenting fra Google |

Endrer du en `.js`- eller `.css`-fil, øker du tallet etter `?v=` i HTML-filene (og i `start.js` for `script.js`).
