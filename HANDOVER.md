# HANDOVER — Bugherre

Løbende status-log. Opdateres ved hver ændring.

---

## 2026-12-05 - "Under opbygning"-bjælken fjernet

Torben 5-12: ingen grund til at skrive "under opbygning", når siden lukker. Bjælken
(`components/UnderOpbygning.tsx`) er slettet, og layoutet viser den ikke længere - heller ikke
før 31-12. `UNDER_OPBYGNING` i Coolify bruges ikke mere (kan slettes). Ren kode.
Tilbagerulning: Coolify -> `9521577`.

## 2026-12-05 - P84: fast kopi + appen slukkes 15-1-2027 (BYGGET + live-verificeret 5-12; endelig kopi 1-14 januar = P84b)

Bugherrer bliver en fast kopi på Cloudflare Pages, så appen kan slukkes og frigøre RAM på
Pixa. Hele beskrivelsen står i garagens HANDOVER under "## P84" (repo Tmat-code/zeekr-garage).

- `/api/admin/arkiv` (kun admin, knappen "🗄️ Arkiv-kopi (zip)" i admin): henter appens egne
  offentlige sider internt og giver en zip (HTML pr. side, `/_next/static`, public/, 404.html,
  robots.txt, sitemap.xml, tjeklistens PDF + `_redirects`, `kopi.json` med tidspunkt).
- De interne kald bærer en hemmelighed, som kun findes i processens hukommelse
  (`ARKIV_HEMMELIGHED` i `lib/lukket.ts`); med den vises siden altid LUKKET og uden
  "Formandens login"-linket - også før 31-12. Ingen udefra kan udløse det.
- Søgning, filtre og "Vis flere" virker i kopien (de kører i browseren).
- `relativTid(dato, nu)`: forsiden regner første visning fra serverens tidspunkt
  (`serverNu`) og skifter så til browserens ur - ellers React-fejl i den gamle kopi.
- Live 5-12: zip'en lagt på Pages `bugherrer-arkiv`, Worker `bugherrer-kopi` på `bugherrer.dk/*`; appen stoppet ca. 5 min -> kopien tog over (alle 34 meldinger, søg/filtre) -> startet igen. n8n slukker appen 15-1-2027 kl. 03.40, kun hvis kopien er taget efter 31-12.
- Tilbagerulning: Coolify -> `cb93346`.

## 2026-12-04/05 - P83: skrivebeskyttet fra 31-12, automatisk (LIVE, verificeret 5-12)

Bugherrer lukker for al skrivning fra besøgende på `LUKKET_FRA` (env; standard
2026-12-31 00.00 dansk tid) og bliver stående som arkiv. Det sker af sig selv - ingen
deploy. Hele beskrivelsen står i garagens HANDOVER under "## P83" (repo Tmat-code/zeekr-garage).

- `lib/lukket.ts`: `erLukket()`, `garageBase()` (`GARAGE_URL`, standard https://zeekr-garage.dk), `lukketSvar()` (403).
- Server: meld, stem, bekræft bil, kommentér, løsning (undtagen admin), følg, kontakt, tilmeld afvises. Afmeld + admin virker.
- UI: banner (kun dansk) under headeren, knapper -> "videre til garagen" (`/fra-bugherrer/<id>` på garagen), lukket-kort på /opret /kontakt /tilmeld.
- Layoutet kalder `noStore()`, så ingen side caches i "åben"-tilstand.
- Test: sæt `LUKKET_FRA` i Coolify til en dato i fortiden -> Redeploy -> tjek -> fjern den igen -> Redeploy.
- Tilbagerulning: Coolify -> `84bf90d`.
- Live-test 5-12: `LUKKET_FRA=2026-12-01` sat i Coolify + redeploy -> alt lukket som ventet (desktop + mobil) -> variablen slettet igen (også preview-kopien) + redeploy -> åben igen.

---

## 2026-11-25 — Instant-mail til formanden ved ny henvendelse (via Resend-udbakke)

**Problem:** Kontaktformularen (`/api/kontakt`) gemte kun henvendelsen i DB — ingen
mail. Den eneste mail Torben fik, var n8n-digestet `/api/admin/notifikation` (dagligt
kl. 8): bare et ANTAL ("1 ulæst henvendelse"), ikke selve beskeden, og kun hvis der
var ulæste — og tælleren nulstilles i det øjeblik man åbner `/admin`
(`admin_sidst_set`). Dårlig løsning: forsinket, indholdsløs, selv-annullerende.

**Fix:** Ny `underretFormandOmHenvendelse()` i `lib/notifikationer.ts`. `/api/kontakt`
kalder den efter `opretHenvendelse` (i try/catch, så en mail-fejl aldrig vælter selve
henvendelsen). Den lægger EN mail med SELVE beskeden (navn, svar-til-adresse som
mailto, hele teksten + knap til `/admin`) i samme outbox (`notifikation_koe`) som
følg-mails. Det eksisterende flush-workflow (`/api/notifikationer/send`, Resend)
sender den inden for få minutter — instant, med indhold, uafhængigt af digestet.
Byggeplads-palet (asfalt + gul, ingen grøn/blå). Ingen afmeld-footer (admin-mail).

**Ny env-nøgle:** `FORMAND_EMAIL` (se `.env.example`). Modtager-adressen. Er den tom,
sendes ingen henvendelses-mail (henvendelsen gemmes stadig). Kræver `RESEND_API_KEY`.

**UDESTÅR (Torben):** sæt `FORMAND_EMAIL` i Coolify (fx din Outlook) → redeploy. Test:
send en henvendelse på `/kontakt`, vent på næste flush. Det daglige n8n-digest kan
blive liggende som backup. Build grøn.

---

## 2026-11-12 — Fjernet fremhævet Tjekliste-kort fra links-siden (nu redundant)

Da Tjekliste nu er i headeren, var den store gule "Tjekliste til afhentning"-boks
øverst på `/links` både redundant OG den eneste interne ting på en side ellers fuld
af eksterne links. Fjernet kortet; link-grid'et står nu direkte under banneret.
Build grøn.

---

## 2026-11-12 — FAQ-punkt om følg/afmeld + banner-par i rigtig rækkefølge

- **FAQ** (`app/faq/page.tsx`): nyt spørgsmål "Kan jeg få en mail, når der sker noget
  på en tråd?" — forklarer 🔔 Følg, double opt-in (bekræft via mail), ingen konto, og
  afmeld-link i hver mail. Placeret lige efter "Kan jeg følge mine egne meldinger?".
- **Banner** (`app/page.tsx`): rækkefølge rettet så par hænger sammen — Meld en fejl ·
  Se listen · Foreslå et ønske · Se ønsker (før stod opret-knapperne sammen og
  se-knapperne sammen, så fejl/ønske-parrene var splittet). Tilføjet en synlig
  adskillelse mellem de to par (lodret streg på desktop, vandret på mobil) ved at
  gruppere hvert par i egen flex-div med en divider imellem.

Build grøn.

---

## 2026-11-12 — Navigation: ryd header, saml indgange i banner, løft ressourcer op

Torbens observation: "Oversigt" i headeren var redundant (= logoet + landing), og de
efterspurgte sider (Links — folk spørger konstant efter dem i FB-grupperne — og
afhentnings-Tjeklisten) gemte sig nederst i footeren.

- **Header** (`Header.tsx`): fjernet "Oversigt" og "💡 Ønsker". Ny nav:
  🔗 Links · 📋 Tjekliste · + Meld ind. Ønsker bor nu på listens egen filter-fane +
  i banneret; Oversigt dækkes af logoet. "+ Meld ind" BEHOLDT bevidst i headeren —
  banneret findes kun på forsiden, så headeren er den eneste faste handling på
  tråd-/FAQ-/links-sider.
- **Banner** (`app/page.tsx`): tilføjet "💡 Se ønsker ↓" (→ `/?type=oenske#listen`)
  ved siden af "Se listen ↓", så forsidens hero samler alle indgange (Meld en fejl ·
  Foreslå et ønske · Se listen · Se ønsker).
- **Footer** (`Footer.tsx`): trimmet gengangerne (Nyttige links, Tjekliste) væk, nu de
  er i headeren → disclaimer · FAQ & spilleregler · Kontakt · 🔐 Formandens login.

Build grøn. Torben følger selv op visuelt.

---

## 2026-11-12 — Moderation: slet + ret enkelt kommentar (admin + moderator)

Før kunne man kun slette en HEL tråd (fjerner alle kommentarer via cascade) — ingen
måde at fjerne eller rette ét enkelt indlæg. Nu:
- `POST /api/admin/slet-kommentar` {id} → `fjernKommentar(id)` (transaktion: rydder
  samtidig en evt. `loesning_kommentar_id`-pegepind, hvis den slettede kommentar var
  markeret som løsning).
- `POST /api/admin/rediger-kommentar` {id, tekst} → `opdaterKommentar` (2–2000 tegn).
- Begge gated på `erLoggetInd()` (admin + moderator).
- UI i `Kommentarspor.tsx`: "✏️ Ret" (inline textarea → Gem/Annullér) og "🗑️ Slet"
  (med confirm) på hver kommentar OG på den pinnede løsning — vises kun når man er
  logget ind (`erAdmin`-prop = erLoggetInd). Nye db-queries: `sletKommentarRaekke`,
  `opdaterKommentar`, `ryddLoesningHvis` + eksporteret transaktion `fjernKommentar`.
Build grøn.

---

## 2026-11-12 — Følg-knap: vedvarende "du følger"-hint (browser-lokalt)

Feedback (Torben): som bruger var det svært at se, at man følger en tråd, når man
kom tilbage — man fik bare Følg-knappen igen. FoelgKnap husker nu i localStorage, at
man har bekræftet (`foelger:<id> = 'ja'`), og viser "🔔 Du følger denne tråd" ved
senere besøg. Sættes ved bekræft-retur (`?foelg=bekraeftet`) og ved svar `allerede`.
Bevidst KUN et browser-lokalt hint: browseren kender ikke mailadressen (sandheden
ligger i DB koblet til mailen). Vi gemmer derfor INTET før bekræftelse — har man ikke
bekræftet, får man Følg-knappen igen, og re-følg er trygt (API dedupe'r på mail+tråd).
Droppet en overvejet "afventer/send igen"-tilstand: meningsløs, da browseren ikke har
mailen, så "send igen" = bare at følge forfra. Build grøn.

Hele kæden verificeret live i produktion (følg → bekræft-mail → bekræft → kommentar →
"nyt svar"-mail landede alle).

---

## 2026-11-12 — FIX: bekræft-link redirectede til 0.0.0.0:3000

Live-test: domænet verificeret i Resend, mails sendte fint (bekræft-mailen landede
pænt i indbakken). Men bekræft-linket (`/api/foelg/bekraeft`) sendte brugeren til
`https://0.0.0.0:3000/fejl/…` → Safari-fejl. Årsag: redirect'en blev bygget af
`req.url`, og bag Cloudflare Tunnel + Coolify ser appen sig selv som 0.0.0.0:3000
indvendigt. Fix: byg redirect-URL'en ud fra `SITE_URL` via `basisUrl()` i stedet.
(Selve bekræftelsen virkede — bekraeftet=1 blev sat før redirect'en — så kun
landingssiden var ramt.) Build grøn.

---

## 2026-11-12 — Mail-notifikationer: "følg en tråd" (double opt-in, Resend, outbox)

Formål: en bruger kan vælge at få mail, når en tråd får **ny status** eller **nyt svar**
— uden login, uden brugeroprettelse (Torbens krav: sitet skal være nemt). IKKE ved nye
stemmer.

**Hvor data ligger:** mailadresser gemmes i **SQLite på Pixa** (ikke Supabase, ikke
cookies — cookien er fortsat kun det anonyme stemme-token). To nye tabeller:
- `notifikation_tilmelding(fejl_id, email, token UNIQUE, bekraeftet, …)` — én "følg"
  pr. (tråd, email). `token` bruges til BÅDE bekræft- og afmeld-link.
- `notifikation_koe(email, emne, html, sendt)` — outbox. Hook-stederne skriver en
  færdig mail hertil; et flush-endpoint sender den. Så brugerens handling aldrig
  venter på eller væltes af et eksternt kald.

**Følg-mekanik = universel (nye OG gamle tråde):** en `🔔 Følg`-knap på hver
`fejl/[id]`-side (`components/FoelgKnap.tsx`). Virker ens på en splinterny og en
måneder gammel tråd — ingen bagud-migrering. "Opretteren får besked" er bare samme
tilmelding (kan senere også tilbydes i opret-flowet).

**Double opt-in:** tilmelding gemmes `bekraeftet=0` + en bekræft-mail lægges i køen.
Først når bekræft-linket (`GET /api/foelg/bekraeft`) er klikket, får adressen
notifikationer. Beskytter mod at tilmelde andres adresser og mod at sende til
adresser, der ikke bad om det (godt for Resend-domænets omdømme). Hver mail har et
**afmeld-link** → `/foelg/afmeld`-side med en bekræft-knap der POST'er til
`/api/foelg/afmeld` (POST, ikke GET, så mail-klienters prefetch ikke afmelder folk).

**Afsendelse (Resend, ingen SMTP):** `lib/resend.ts` sender via Resends HTTPS-API.
Flush-endpoint `GET /api/notifikationer/send?token=…` tømmer køen — beregnet til at
blive kaldt af **n8n på en tidsplan** (samme mønster som `/api/admin/notifikation`).
Lykkes en mail → markeres sendt; permanent 4xx → gives op; midlertidig fejl (5xx/429/
netværk) → bliver i køen, prøves igen næste flush. Alt er graceful: uden `RESEND_API_KEY`
kan folk stadig tilmelde sig (lægges i kø), der sendes bare intet endnu.

**De fire hook-steder** (status udledes jo automatisk, men hver overgang har ét
konkret kodested): `api/kommentar` (nyt svar), `api/bekraeft-ejer` (når 5.
bil-bekræftelse → "Bekræftet"), `api/admin/marker-sendt` (→ "Sendt til Zeekr", kun
tråde der ikke var sendt før), `api/admin/loest` (→ "Løst!", kun ved overgang, ikke
genåbn). Hvert hook er pakket i try/catch, så en notifikations-fejl aldrig vælter
selve handlingen.

**Nye env-nøgler** (alle valgfrie, se `.env.example`): `RESEND_API_KEY`, `RESEND_FROM`
(default `Bugherrer <svar@bugherrer.dk>`), `SITE_URL` (links i mails),
`NOTIFIKATION_SEND_TOKEN` (falder tilbage til `NOTIFIKATION_TOKEN`).

Build grøn lokalt. UDESTÅR (Torben): verificér `bugherrer.dk` i Resend (SPF+DKIM i
Cloudflare), sæt nøglerne i Coolify, og peg en n8n-schedule på flush-endpointet.
MULIG NÆSTE: forudfyld følg-feltet i opret-flowet; evt. gruppér flere køede mails til
samme adresse i én mail pr. flush.

---

## 2026-11-09 — "Siden sidste rapport"-tracker i admin + fix af "Se listen"-knap

**Tracker (opfølgning):** nyt panel i admin "📈 Siden sidste rapport" (for alle logget ind).
Viser, hvad der er kommet til siden den seneste "Dan rapport"-markering — så Torben nemt kan
følge op uden at danne en rapport. Bruger de eksisterende `sidst_sendt_*`-baseliner:
- **helt nye fejl** (sidst_sendt_dato IS NULL)
- **med flere stemmer** (stemmer > sidst_sendt_stemmer)
- **nye stemmer i alt** (SUM(MAX(0, stemmer - sidst_sendt_stemmer)))
- + en liste over de nye/eskalerede fejl med NY/+N-mærke, link til hver.
Ny `sidenSidstStats`-query; listen genbruger `topFejlKunAendredeType('fejl',50)`. Kun type=fejl.
Baseline nulstilles automatisk ved hver "Dan rapport". Verificeret: send → +1 ny +1 eskaleret
(+8 stemmer) → panel viser nye=1, eskaleret=1, +8, korrekt NY/+5-liste.

**Fix:** "Se listen ↓"-knappen i hero var `btn-ghost` (bg-white) + `!text-white` = hvid på hvid,
usynlig til hover. Nu gennemsigtig knap med hvid tekst + kant.

**Også (tidligere i dag):** listen viser kun status-mærke for milepæle (Sendt til Zeekr, Løst);
"Bekræftet" bæres af "N biler bekræftet"-badgen, så signalet ikke står to gange.

---

## 2026-11-09 — Forside: resultattavle + status-redesign + admin-styret besked

Formål: få forsiden til at føles som **fremdrift**, ikke bare en opsamling (Torbens spørgsmål).

**Resultattavle** øverst på forsiden (under hero): 📋 meldte fejl · ✓ bekræftet af ejere ·
📮 sendt til Zeekr · ✅ løst. Udledt via ny `forsideStats`-query (kun type='fejl';
bekræftet = ≥ `BEKRAEFT_TAERSKEL` biler). Giver øjeblikkelig fornemmelse af kollektiv progression.

**Status-redesign** (STATUS_STYLE i config): "Bekræftet" væk fra advarsels-looket (var
`advarsel-500` + ⚠️, læste som en alarm) → `hjelm-400` + ✓ (solidt/positivt). Trappen:
Undersøges (grå 🔍) → Bekræftet (amber ✓) → Sendt til Zeekr (mørk 📮) → Løst (grøn ✅).
Fjernet den gentagne "🚗 Zeekr 7GT"-badge pr. række (hele boardet ER 7GT = støj).

**Admin-styret forside-besked**: ny meta-nøgler `forside_besked` + `forside_besked_aktiv`,
generisk `saetMeta`-query, `/api/admin/forside-besked` (admin). Panel i AdminDashboard
("📣 Forside-besked") med tekstfelt + "Vis på forsiden"/"Sluk". Vises som banner øverst på
forsiden. Til fx "Vi har sendt første rapport til Zeekr". Torben er ved at sende den første
rapport nu.

Verificeret lokalt: tavle-tal korrekte (meldinger ekskl. ønsker, sendt/løst/bekræftet);
besked tænd→vises, sluk→væk. Build grøn.

ÅBENT (afventer Torbens visuelle review): om "Bekræftet"-status + "N biler bekræftet"-badge
stadig føles dobbelt — kan slås sammen hvis ønsket.

---

## 2026-11-09 — Status udledes nu automatisk (minimal administration)

**Beslutning (Torben):** statusserne skal kræve mindst mulig administration. De fire
statusser er nu et **automatisk forløb**, hvor kun "Løst!" er manuel:
- **Undersøges** (default)
- **Bekræftet** — auto, når **≥ 5 bil-bekræftede ejere** (`BEKRAEFT_TAERSKEL` i config)
- **Sendt til Zeekr** — auto, udledt af `sidst_sendt_dato` (har været med i en afsendt rapport).
  Før var det dobbeltarbejde: man satte status i hånden, selvom "Dan rapport" allerede
  gemmer datoen.
- **Løst!** — det ENESTE manuelle (kun et menneske ved, at Zeekr har fikset den).

Vi viser det **længste trin**, en fejl har nået (Løst > Sendt > Bekræftet > Undersøges).

**Teknisk:** ny `loest_dato`-kolonne (idempotent ALTER). `beregnStatus({loest_dato,
sidst_sendt_dato, bekraeftedeBiler})` i `config.ts` returnerer en af de eksisterende
status-strenge, så labels/farver/oversættelser er uændrede — kun kilden skiftede fra det
lagrede `status`-felt til udledning. Brugt alle display-steder: FejlListe (forside),
fejl/[id], export PDF + CSV, OpretFlow's dublet-liste (søge-API giver nu
`alleFejlMedSvar` så bil-tallet er med; `findLignende` gjort generisk). Admin-tabel:
status vises som "(auto)" + dropdown erstattet af **"✅ Markér løst" / "↩︎ Genåbn"**.
Ny `/api/admin/loest`; gammel `/api/admin/status` + `opdaterStatus` fjernet.

Verificeret lokalt: 3 biler→Undersøges, 5→Bekræftet, 7+sendt→Sendt til Zeekr, 6+løst→Løst!;
løst-toggle sætter/rydder `loest_dato`; gammel route → 404. Build grøn.

Note: "Undersøges" er beholdt som default-navn (lidt misvisende da ingen *undersøger* —
kan omdøbes til "Åben"/"Samler stemmer" hvis ønsket).

---

## 2026-11-09 — FIX: EN-rapport oversatte ikke (batch for stor) + ▲-glyph i PDF

**Symptom:** EN-rapport kom med engelsk ramme men dansk fejltekst (titler+beskrivelser),
selvom "Test oversættelse"-knappen viste ✅ virker. Virkede den 25/10 (demo-bugs var engelske)
→ regression. De nuværende rigtige bugs var aldrig blevet oversat.

**Årsag:** `oversaetFejl` lavede ÉT kæmpe LibreTranslate-kald på alle manglende strenge
(~40 for 20 bugs). Det kald timede ud/fejlede (kold model + load på Pixa, 20s timeout), og
hele rapporten faldt tilbage til dansk uden at cache noget. Enkelt-prøven (1 kort streng) var
hurtig → gav falsk tryghed.

**Fix (`lib/oversaet.ts`):** oversæt i **små klumper (5 fejl = 10 strenge)** i stedet for ét
stort kald. Hver klump der lykkes caches straks pr. fejl (progressivt — næste eksport henter
resten); en klump der fejler beholder kun dansk for de 5, ikke hele rapporten. Timeout hævet
20s→30s. Verificeret mod mock-LibreTranslate: 12 fejl, bevidst fejlende klump 2 → klump 1+3
oversat+cachet (7 rækker), klump 2 forblev dansk, resten upåvirket.

**Bonus (`app/api/admin/export/route.ts`):** NY/`+N`-badgen brugte `▲`, som pdfkit's
standardfont ikke kan tegne → kom ud som "%²". Skiftet til `>>`.

Første EN-eksport efter deploy udløser oversættelsen (få sekunder); derefter instant fra cache.
Bekræftet live: "Nødbremsning i bakgear" → "Emergency braking in reverse".

**Også:** PDF-filnavnet brugte `rapportType` råt ("bugherrer-fejl-report-en"). Ny
`TYPE_FILNAVN`-map pr. sprog i `rapport-i18n.ts` → EN hedder nu "bugherrer-bug-report-en",
ønsker→"wishes", begge→"all" (sv: fel/onskemal/allt).

---

## 2026-11-09 — FIX: build fejlede med "database is locked" (brug in-memory DB under build)

**Symptom:** Coolify-deploy fejlede: `SqliteError: database is locked` under `npm run build`
→ "Failed to collect page data for /api/admin/adgang" → exit 1. (Forrige version blev ved
med at køre, så sitet var oppe.)

**Årsag:** `next build` importerer alle API-ruter for at samle page-data, og `lib/db.ts`
åbner DB'en + kører migreringer **ved import**. Mod prod-volumet, mens den kørende container
holder WAL-låsen → "database is locked". Tidligere builds vandt bare kapløbet; dette tabte.
Bonus-problem: build'et har kørt migreringer mod prod-DB hver gang — forkert.

**Fix:** i `lib/db.ts` bruges nu en flygtig **`:memory:`-DB under build**
(`process.env.NEXT_PHASE === 'phase-production-build'`). Skemaet oprettes friskt i hukommelsen,
ruterne kan importeres, og volumen/migreringerne røres slet ikke under build. Ved runtime
bruges `DATABASE_PATH` som før. Verificeret: `DATABASE_PATH=/tmp npm run build` (ugyldig sti)
er nu grøn — beviser at build ikke åbner den rigtige DB længere.

Dette unblocker samtidig forrige commit (oversæt-status-knappen), som fulgte med i den
fejlede deploy.

---

## 2026-11-09 — "Test oversættelse"-knap (diagnose af LibreTranslate)

**Problem:** EN-rapport kom ud med engelsk ramme (faste labels) men dansk fejltekst
(titler/beskrivelser). Diagnose: IKKE en kodefejl — eksport-ruterne kalder korrekt
`oversaetFejl`, men den er graceful og falder tilbage til dansk, hvis `LIBRETRANSLATE_URL`
ikke er sat, eller LibreTranslate ikke svarer. De faste labels er indbygget i `rapport-i18n`
(ikke live-oversat), så de narrer: engelsk ramme beviser ikke, at oversætteren virker.
Mest sandsynligt: LibreTranslate er aldrig deployet/wired på Pixa.

**Ændring:** `lib/oversaet.ts` → ny `oversaetDiagnose()` (live da→en-prøve, rapporterer
konfigureret/vært/ok/fejl). Ny `GET /api/admin/oversaet-status` (erLoggetInd). I
AdminDashboard: **"🔎 Test oversættelse"-knap** i eksport-panelet, der viser:
- ⚠️ ikke sat op (LIBRETRANSLATE_URL mangler),
- ✅ virker (via vært) + en prøveoversættelse, eller
- ❌ kan ikke nå + fejltekst.

Så kan admin/moderator se fra browseren, hvorfor en rapport ikke blev oversat, uden
Coolify-logs. Verificeret lokalt: 401 uautoriseret; ingen LT_URL → konfigureret:false;
død LT_URL → ok:false + "fetch failed". Build grøn.

**NÆSTE (på Torbens side):** afklar via knappen om LibreTranslate kører. Hvis "ikke sat op":
deploy LibreTranslate i Coolify (`libretranslate/libretranslate`, port 5000,
`LT_LOAD_ONLY=en,da,sv`), sæt `LIBRETRANSLATE_URL` på bugherrer-appen, redeploy.

---

## 2026-11-02 — "Dan Zeekr-rapport": download + markér-sendt i ét, med spærre + fortryd

**Problem:** markér-sendt var en SEPARAT knap fra download, så delta-sporet (NY / +N siden
sidst) hang på, at man huskede at trykke den bagefter. Skævt og nemt at glemme/drive ud af trit.

**Løsning — én officiel handling:**
- **Forhåndsvisning** (PDF/CSV-links) henter rapporten og **rører intet** — både admin og moderator.
- **"📤 Dan Zeekr-rapport"** (nederst i eksport-panelet, **KUN admin**): henter PDF'en *og*
  markerer hele udvalget som sendt i ét hug. Rækkefølge: PDF hentes først (så filen er i hånden),
  derefter markeres. Spærre: en **advarsel** + man skal skrive **`Dan rapport`** i et felt for at
  låse knappen op (ingen tilfældige klik).
- **"📨 Sidst sendt til Zeekr: [dato] af [navn] · N opslag"** vises øverst (for alle).
- **"↩️ Fortryd sidste"** (nødbremse, kun admin): ruller den seneste markering tilbage, hvis
  rapporten alligevel ikke blev sendt. NY/+N kommer tilbage som før.

**Teknisk:** ny tabel `rapport_markering` (navn, rolle, antal, data=JSON-snapshot af forrige
sidst_sendt-værdier, fortrudt, oprettet) — idempotent `CREATE TABLE IF NOT EXISTS`. Transaktioner
`danRapportMarkering` (markér + gem snapshot) og `fortrydSidsteMarkering` (gendan snapshot +
markér batch fortrudt) i `lib/db.ts`. `markerSendt`-routen → admin-only + bruger snapshot-txn;
ny `/api/admin/fortryd-markering` (admin-only). `app/admin/page.tsx` sender `sidstSendt` (seneste
ikke-fortrudte batch) til `AdminDashboard`. Rollevalg: begge kan forhåndsvise; **kun admin kan
committe + fortryde** (formandens kontrol over delta-sporet — Torbens valg).

Verificeret lokalt: moderator → 401 på begge; admin markér 3 → snapshot gemt, sidst_sendt sat,
1 batch; fortryd → alle 3 tilbage til NY, batch fortrudt=1; fortryd igen → 400. Build grøn.

---

## 2026-11-01 — Stemme-sikkerhed: rate-limit + fraud-panel justeret + rapport fremhæver bekræftede ejere

**Baggrund:** afklaring af sikkerhedsmodellen for stemmer. Variant-bekræftelse er IKKE
bot-beskyttelse (enhver kan klikke en variant) — det er et troværdighedssignal til Zeekr.
Rigtig bot-beskyttelse = Turnstile + cookie-dedup + rate-limit. Det reelle hul var, at
`/api/upvote` og `/api/bekraeft-ejer` hverken havde Turnstile eller rate-limit (kun
cookie-dedup pr. bug).

**Rate-limit på at stemme/bekræfte:** `/api/upvote` og `/api/bekraeft-ejer` fik IP-rate-limit
(60 pr. 10 min pr. IP via `lib/ratelimit`). En ægte ejer stemmer højst på antal-bugs (<60),
så det rammer aldrig et menneske, men bremser flod/scripts. Verificeret: stemme #61-63 fra
samme IP → 429, ny IP upåvirket.

**Fraud-panel (statistik) mindre "ulv, ulv":** ENESTE røde flag er nu *flere forskellige
varianter fra samme browser* (`distinkte_varianter > 1`) — man kan kun eje én bil. "Hurtigt
burst" (mange stemmer på kort tid) er flyttet til et rent **info-afsnit** ("Hurtige
klik-serier"), fordi en ivrig ejer der stemmer "mig med" ligner præcis det. Timing-boksen
(lynhurtige <2s) er nu neutral info, ikke rød. `flaggede` = kun multi-variant; nyt
`burstInfo`-afsnit.

**Rapport fremhæver bekræftede ejere:** i PDF'en vises **bil-bekræftede ejere nu som egen
grøn, fed linje** pr. post (antal + variant-opdeling), i stedet for gemt i den grå meta-linje.
Det er det tal Zeekr skal veje. (CSV uændret — havde allerede kolonnerne.)

**UDESTÅR (kræver Coolify):** Turnstile på selve stemme-handlingen. Bevidst ikke bygget endnu
— skal kunne ses udfordre live (kun aktiv hvis `TURNSTILE_SECRET_KEY` er sat), og er den eneste
med en deltagelses-pris. Tages sammen med Torben når han har Coolify-adgang. Overvej "verificér
menneske én gang → HMAC-signet cookie" frem for captcha pr. klik.

Build grøn.

---

## 2026-11-01 — Rapport-log + nulstil glemt kodeord

**Rapport-log (revision):** hver download af en Zeekr-rapport logges med **navn, rolle,
format (pdf/csv), indhold (type + antal + flags) og tidspunkt**. Vises i et nyt
**📥 Rapport-log-panel i admin — kun synligt for admin**. Tabel `rapport_log`; log-kald i
`/api/admin/export` + `/export/csv` via `sessionInfo()`.

**Nulstil glemt kodeord:** "Nulstil kodeord"-knap ved hver person i Adgange-panelet laver
et nyt invitations-link til SAMME person (kopieres automatisk). Når de vælger et nyt
kodeord via linket, **erstattes** det gamle (ingen dublet). Teknisk: `admin_invitationer`
fik `nulstil_adgang_id` (idempotent ALTER); `/api/tilmeld` opdaterer den eksisterende
adgang i stedet for at oprette en ny, når feltet er sat. Formandens master-kodeord nulstilles
i Coolify (`ADMIN_PASSWORD`).

Verificeret: download logges (admin ser, moderator ikke); nulstil → nyt pw virker (200),
gammelt pw afvist (401), én adgang-række. Build grøn.

---

## 2026-11-01 — Roller + invitér andre som admin/moderator

Formanden kan nu give andre adgang via **invitations-link** — personen vælger selv sit
kodeord og logges direkte ind. To roller:
- **admin (formand):** alt (eksport, adgangs-styring, oprydning/snyd-panel/statistik, slet,
  rediger, status).
- **moderator:** daglig moderation (rediger, status, markér løsning, slet meldinger +
  henvendelser) **+ generér Zeekr-rapport (eksport PDF/CSV + markér-sendt)** — men IKKE
  adgangs-styring eller statistik/oprydning/snyd.

**Auth (lib/auth.ts):** session-token signeret og bærer nu rolle+navn
(`<rolle>.<navn-b64>.<hmac>`); `sessionInfo()`, `erAdmin()`, `erLoggetInd()`.
`hashAdgangsKode()` (HMAC m. SESSION_SECRET). Master `ADMIN_PASSWORD` = admin "Formand".
NB: gammelt cookie-format er ugyldigt efter deploy → alle skal logge ind igen.

**DB:** `admin_adgange` (navn, rolle, kode_hash, aktiv, sidst_brugt) + `admin_invitationer`
(navn, rolle, token, brugt). Koder gemmes kun som hash.

**Flow:** admin → 👥 Adgange-panel → "Opret invitation" (navn+rolle) → linket kopieres
automatisk → send det → personen åbner `/tilmeld?token=…`, vælger kodeord (`/api/tilmeld`),
auto-login. Admin kan spærre/genåbne/slette adgange + slette åbne invitationer.

**Login (`/api/admin/login`):** master → admin; ellers slå koden op i aktive adgange →
rolle fra DB. Let brute-force-værn (10 forsøg/15 min pr. IP). `/api/tilmeld` rate-limited.

**Gating:** ryd-stemmer/adgang + `/admin/statistik` → `erAdmin`;
export/csv/marker-sendt + status/rediger/slet/slet-henvendelse/loesning → `erLoggetInd`
(moderator+admin). Moderatorer må altså generere rapporten.
Admin-UI skjuler eksport/Aktivitet/Adgange for moderatorer og viser "Logget ind som X (rolle)".

Verificeret end-to-end bag serveren: invitér → tilmeld → moderator blokeret fra eksport
(401), må skifte status (200); admin ser Adgange, moderator ser ingen admin-sektioner.
Build grøn (31 sider).

---

## 2026-10-31 — Tjekliste til afhentning (side + PDF)

Ny tjekliste folk kan bruge ved afhentning af bilen — både klik-af-på-skærmen og
download/print.
- **Side `/tjekliste`:** interaktiv (afkrydsninger gemmes i localStorage
  `bugherrer_tjekliste_v1`), med progress-tæller, Nulstil, **"⬇️ Hent som PDF"** og
  **"🖨️ Udskriv"**. Indhold fra Torben (4 sektioner: bilens stand, software/kalibrering,
  batteri/opladning, funktioner/dokumentation).
- **PDF `/api/tjekliste`:** pdfkit, byggeplads-tema, tomme afkryds-felter til at sætte
  flueben i hånden. Offentlig (ingen login). Filnavn tjekliste-afhentning-zeekr-7gt.pdf.
- **Fælles indhold:** `lib/tjekliste.ts` (side + PDF bruger samme kilde).
- **Links:** fremhævet kort på `/links` + link i footer ("Tjekliste"); i sitemap.
- **Print-CSS:** `@media print` i globals skjuler header/footer/.no-print + hvid baggrund.

Verificeret: side 200, PDF 200 (gyldig, alt indhold), links-kort til stede. Build grøn
(28 sider).

---

## 2026-10-31 — Fix: "Ønsker"-menugenvej slår nu filteret til

Klik på "💡 Ønsker" i menuen (mens man allerede var på forsiden) ændrede URL til
`/?type=oenske`, men FejlListe re-mountede ikke, så `useState(startFilter)` beholdt
"Alle". Fix: FejlListe synker nu typeFilter med `?type` via `useSearchParams` + useEffect,
så genvejen virker både ved frisk load og ved klik fra forsiden. (Header "Links"
flyttet til kun footeren tidligere samme omgang.)

---

## 2026-10-30 — Ønsker: ny gren (fejl + ønsker i samme board)

Efter brugerønske: boardet samler nu både FEJL 🛠️ og ØNSKER 💡 (feature requests til
Zeekr). Bevidst ÉN integreret gren (type på hver melding), ikke et separat site —
genbruger alt maskineri. Navn: "Ønsker" (holdt seriøst så Zeekr tager det alvorligt;
"Tilbygninger" blev valgt fra).

- **DB:** `fejl.type TEXT NOT NULL DEFAULT 'fejl'` (idempotent ALTER). `MELDINGSTYPER`
  + `erGyldigType` i config. Eksisterende meldinger = 'fejl' automatisk.
- **Opret-flow:** starter med type-valg (Fejl/Ønske). Ønske springer "Fejl 40"-tjekket
  over, softwareversion er valgfri, telefon-felter skjules, og ordlyden handler om ønsket.
  `/opret?type=oenske` hopper direkte til ønske-grenen.
- **API /api/fejl:** accepterer+validerer `type`; version kun krævet for fejl;
  dublettjek kun mod samme type.
- **Forside:** type-badge på hvert kort + filter **Alle / 🛠️ Fejl / 💡 Ønsker** (med
  antal). Version-chip skjules hvis tom. Generisk ordlyd ("meldinger").
- **Detaljeside + UpvoteKnap:** badge, overskrift ("Ønsket" vs "Sådan genskabes fejlen"),
  knap-tekst ("Ønsker du også dette?" vs "Oplever du også dette?").
- **Eksport:** "Indhold"-vælger (Fejl / Ønsker / Begge) → type-opdelt rapport med
  tilpasset titel/intro (BUGHERRER-RAPPORT / ØNSKE-RAPPORT / BUGHERRER & ØNSKER), på
  da/en/sv. Nye queries `topFejlType`, `topFejlKunAendredeType`; marker-sendt type-aware.
  `RAPPORT_RAMME` + `erGyldigRapportType` i rapport-i18n.
- **Copy:** hero nævner ønsker + knap "💡 Foreslå et ønske"; nav-knap "+ Meld ind".

Verificeret bag login: ønske uden version 201, fejl uden version 422, CSV/PDF opdeler
korrekt på type, ØNSKE-RAPPORT-titel, forside-filter. Build grøn (27 sider).
(NB: stemmer/bekræftelse/kommentarer/statistik virker uændret for begge typer.)

---

## 2026-10-30 — Eksport: "Alle"-mulighed (send hele listen)

Antal-vælgeren i eksport-panelet har nu **"Alle"** ud over Top 10/20/50 — så
månedsrapporten kan tage HVER fejl med (passer til reglen "Zeekr får altid alt med").
Hver fejl er stadig annoteret med NY/+N, så eskalering er synlig selv i den fulde liste.
`top=alle` håndteres i PDF-, CSV- og marker-sendt-endpoints. Afklaring: "Kun nye +
eskalerende"-fluebenet er valgfrit; uden det sorteres intet fra.

---

## 2026-10-30 — Kommentarer i eksport-rapporten

Zeekr-rapporten kan nu tage ejernes kommentarer med.
- **Antal svar** vises altid i rapporten (PDF-metalinje "N svar" + CSV-kolonne "Antal svar")
  — signal om at flere bekræfter/diskuterer.
- **Flueben "Inkludér kommentarer"** i eksport-panelet (default FRA). Når slået til:
  kommentarerne står under hver fejl — PDF som et ryddeligt "Kommentarer:"-afsnit med
  punkter (navn + tekst), CSV som en "Kommentarer"-kolonne.
- **Den markerede løsning UDELADES** bevidst (Zeekr skal have fejlen, ikke workaround'en).
- Kommentarer **oversættes** til en/sv ligesom fejlteksten (ét samlet LibreTranslate-kald,
  graceful fallback til dansk). Param `kommentarer=1`.
- Nye filer/queries: `lib/rapport-kommentarer.ts` (henter+oversætter, udelader løsning),
  `oversaetTekster()` i oversaet.ts, `antalKommForFejl`.

Verificeret bag login: CSV+PDF HTTP 200, normal kommentar med, løsning udeladt (0), PDF
viser "N svar" + rent Kommentarer-afsnit. Build grøn.

---

## 2026-10-29 — Snyd-detektion + oprydningsværktøj (admin/statistik)

**Oprydning (fjern "med"-klik før en dato):** `/admin/statistik` → 🧹 Oprydning. Vælg
dato → "Vis antal" (forhåndsvisning) → "Fjern dem". Sletter stemmer med oprettet < dato
OG retter `fejl.stemmer` pr. fejl (MAX(1, stemmer-slettede)) atomart (`rydStemmerFoer`).
Endpoint `/api/admin/ryd-stemmer` (POST; uden bekræft = kun antal). Verificeret: 4→1.
NB: vi nulstillede ALDRIG stemmer ved lancering, så brug dette til at fjerne
pre-launch-testklik (dato 2026-10-29).

**Snyd-detektion (🕵️ Mistænkelig aktivitet):** på statistik-siden.
- Indbygget spærre: én browser-token = én stemme + én bekræftelse pr. bug (dedup på
  fejl_id+token), så én person kan ikke puste én bug op alene — misbrug kræver mange
  tokens (cookie-rydning/inkognito).
- **Flaggede browsere:** token flagges hvis >1 FORSKELLIG variant bekræftet (én person =
  én bil → rødt flag) eller ≥8 stemmer på <120s (ikke-menneskeligt tempo). Mange stemmer
  fra én token er i sig selv OK (ejer med mange fejl) — derfor også "travleste (info)".
- **med→variant-timing:** nyt felt `stemmer_log.ejer_variant_tid` (sat ved bekræftelse).
  Viser antal bekræftelser, median-forsinkelse og antal "lynhurtige (<2s)" (kan tyde på
  script). Kun fremadrettet (gamle bekræftelser har ingen tid).
- Queries: `tokenAktivitet`, `bekraeftelsesTider`.

Build grøn (27 sider). Testet bag admin-login på standalone-server.

---

## 2026-10-29 — Fix: statistik-søjler var usynlige (procent-højde)

Søjlerne i statistik-charts rendrede ikke (højde 0 trods data). Årsag: `height: X%` på
en søjle hvis flex-forælder havde ubestemt højde pga. ekstra indlejring (flex-col +
flex-1-wrapper). Fix: søjlerne er nu **direkte børn** af den faste-højde flex-container
(h-44/h-40, items-end), så procent-højden regner mod en bestemt højde; labels flyttet til
en separat række under. `soejle()`-helper giver min. 4% så enkelt-hændelser er synlige.
Verificeret i HTML-output (reelle height-%).

---

## 2026-10-29 — Fix: statistik-siden kastede 500 (dobbelt-Z i dato)

`/admin/statistik` gav server-fejl (RangeError: Invalid time value). Årsag: "sidste 30
dage"-løkken sendte en ISO-streng (allerede med T og Z) ind i `dkDele`, som tilføjede
endnu et `Z` → ugyldig dato → `Intl.formatToParts` kastede. `dkDele` håndterer nu begge
tidsformater og returnerer null ved ugyldig dato (én dårlig række vælter ikke siden).
Genskabt lokalt på standalone-server (login-cookie forged) → nu HTTP 200.

---

## 2026-10-29 — Admin-statistikside + bil-bekræft justeret

**Statistik:** ny side `/admin/statistik` (📈 Aktivitet-link i admin-headeren). Viser
fællesskabs-aktivitet (stemmer + svar + nye bugherrer) de sidste 90 dage, i **dansk tid**:
nøgletal, søjlediagram pr. klokkeslæt (0–23), pr. ugedag, og pr. dag (sidste 30). Et
lille "travlest/roligst"-tip peger på det tryggeste deploy-vindue. Rene CSS-søjler
(ingen chart-lib). Ny query `aktivitetSiden` (UNION af de tre tidsstempel-kilder);
bucketing til Europe/Copenhagen sker i siden via Intl. NB: dette er *aktivitet*, ikke
server-CPU — ægte server-belastning ses i Coolifys egen overvågning.

**Bil-bekræft justeret:** fjernet "Spring over"-knappen OG "Anden / ved ikke"-valget —
nu kun de tre rigtige varianter (Privilege AWD / Long Range RWD / Core RWD). En ægte
ejer kender sin variant → renere data. Boksen er stadig ikke-blokerende (ikke-ejere
ignorerer den bare).

---

## 2026-10-29 — Bil-bekræftelse (let ejerskabs-signal, intet VIN)

Troværdighed til Zeekr: efter at have stemt kan brugeren med ét tryk vælge sin
**7GT-variant** (Zeekrs egne navne) og dermed bekræfte ejerskab. Bevidst VIN-frit
(Torben vil ikke ligge inde med VIN) og lav friktion.

- **Varianter** (`lib/config.ts` `ZEEKR_VARIANTER`): Privilege AWD, Long Range RWD,
  Core RWD, Anden (escape).
- **DB:** `stemmer_log.ejer_variant TEXT` (idempotent ALTER — følger automatisk med på
  prod-volumen ved opstart). "Bil-bekræftet" = ejer_variant er sat. Gemmer KUN varianten,
  intet VIN/personhenførbart.
- **Flow:** stem (uændret) → lille boks "Ejer du en 7GT? Vælg variant" (kan springes
  over). `/api/bekraeft-ejer` sætter varianten på den aktuelle browsers stemme
  (vote-token); kræver at man har stemt (ellers 409).
- **Visning:** "🚗 N bil-bekræftet" på kort (FejlListe) + detaljeside.
- **Eksport:** CSV får kolonnerne **Bil-bekræftede** + **Varianter (bil-bekræftet)**;
  PDF-metalinjen viser fx "Bil-bekræftet: 8 (4× Long Range RWD, 3× Privilege AWD)".
  Så kan Zeekr se "N bekræftede ejere" + fordeling pr. variant.
- Queries: `bekraeftEjer`, `antalEjerBekraeftet`, `ejerVarianter`; `antal_ejer_bekraeftet`
  tilføjet `alleFejlMedSvar` (FejlMedSvar).

Verificeret end-to-end (stem → bekræft → tæl; ukendt variant afvist; 409 uden stemme).
Build grøn (25 sider). Næste rung hvis gaming bliver et problem: e-mail-bekræftelse
(stadig uden VIN) — ikke bygget.

---

## 2026-10-29 — SEO-pakke (OG/social, per-side metadata, sitemap, robots)

Delt på Facebook → nu gjort delevenligt og indekserbart:

- **OpenGraph + Twitter cards** (layout.tsx): `metadataBase = https://{SITE_DOMAIN}`,
  titel-template `%s – Bugherrer`, OG/Twitter-defaults + delebillede. Delinger på FB/X
  viser nu titel, beskrivelse og billede i stedet for en nøgen URL.
- **OG-delebillede** `public/og.png` (1200×630, byggeplads-tema, renderet med Chromium).
- **Per-side metadata** på `/fejl/[id]` via `generateMetadata`: hver bug får egen titel,
  beskrivelse (uddrag af beskrivelsen), canonical og OG — godt for både Google og deling
  af en konkret fejl.
- **Dynamisk sitemap** `app/sitemap.ts`: forside + statiske sider + alle fejl-sider.
- **Dynamisk robots** `app/robots.ts` (erstatter `public/robots.txt`): Allow alt, Disallow
  /admin, Sitemap- + Host-linje. Følger SITE_DOMAIN.
- Undersiders titler (faq/kontakt/links) rettet til bare navn (template tilføjer suffiks).

Verificeret end-to-end (standalone server): robots.txt, sitemap.xml og OG-tags renderer
korrekt med absolut billede-URL. Build grøn (24 sider).

**Torben bør gøre manuelt (engangs):**
1. **Facebook:** kør URL'en gennem Sharing Debugger (developers.facebook.com/tools/debug)
   og tryk "Scrape Again", så FB henter de nye OG-tags (den cacher den gamle nøgne version).
2. **Google Search Console:** tilføj bugherrer.dk (hvis ikke gjort) og indsend
   `https://bugherrer.dk/sitemap.xml`. (Du har allerede GSC på karvia.dk, så flowet er kendt.)

---

## 2026-10-27 — Links: brugermanual tilføjet

Tilføjet link på `/links` til Zeekrs officielle danske 7GT-brugermanual
(2026, Long Range RWD). URL renset for fbclid-tracking; manual-vælgende parametre
(vk/yk/lk/vn/yn/ven) bevaret.

---

## 2026-10-26 — Links: vinduesviskere tilføjet

Tilføjet link på `/links` (app/links/page.tsx): Bosch Aerotwin A620S-viskerblade hos
viskerbladet.dk, med beskrivelse om bedre viskere end de originale. URL renset for
tracking-parametre (gclid/gad_* fjernet).

---

## 2026-10-25 — Løst-tråde: notits i stedet for lås

Tråde på "Løst!"-fejl holdes bevidst **åbne** (en løst fejl kan vende tilbage efter en
OTA-opdatering — det signal vil vi fange, ikke blokere, så folk ikke opretter dubletter).
I stedet vises en grøn notits over kommentarfeltet: *"Denne bugherre er markeret som løst.
Er fejlen vendt tilbage …? Så skriv endelig herunder, så kigger vi på at genåbne den."*
Gør kommentarer på løste til regressions-meldinger frem for støj.

`Kommentarspor.tsx` fik ny prop `erLoest`; `app/fejl/[id]/page.tsx` sender
`erLoest={fejl.status === 'Løst!'}`. (Valgt A; en egentlig admin-"lås tråd" (B) kan
tilføjes senere hvis spam/rod bliver et problem.)

---

## 2026-10-25 — "Under opbygning"-banner

Tynd gul stribe (🚧) lige under headeren: "Sitet er stadig under opbygning —
kortvarige nedetider kan forekomme. Tak for tålmodigheden!" Besøgende kan lukke den
(huskes pr. browser, localStorage-nøgle `bugherrer_underopbygning_skjult_v1`).

Env-styret: **tændt som standard**, slås fra med `UNDER_OPBYGNING=0` i Coolify (læses
server-side i `layout.tsx` — ingen rebuild/kodeændring nødvendig for at toggle).
Ny fil: `components/UnderOpbygning.tsx`. Dokumenteret i `.env.example`.

---

## 2026-10-25 — Telefon-felter, admin-rediger & eskalerende eksport

Tre nye ting (DB-migrationer er idempotente `ALTER TABLE` — kører automatisk ved opstart):

**1) Telefon + telefon-OS (valgfrit).** Som Zeekrs egen app spørger vi nu (frivilligt)
om telefonmodel + OS — relevant for software-/forbindelsesfejl (CarPlay/Android Auto,
app, Bluetooth). Nye kolonner `telefon`, `telefon_os` på `fejl`. Felter i opret-flow
(`OpretFlow.tsx`, i en "valgfrit"-boks), gemmes via `/api/fejl`, vises på detaljesiden
og i admin-tabellen + rapporterne.

**2) Rediger fejl i admin.** Ny ✏️ Rediger-knap → modal, der retter titel, version,
beskrivelse og telefon-felter. Nyt endpoint `/api/admin/rediger` (login-gated).
Bruges til at rette åbenlyse slåfejl i meldinger (fx `3.0.03` → `3.0.3`). Oversættelses-
cachen ugyldiggøres automatisk (hashet på titel+beskrivelse).

**3) Eksport der ikke gentager sig selv.** To nye kolonner `sidst_sendt_stemmer` +
`sidst_sendt_dato`. Flueben **"Kun nye + eskalerende"** i eksport-panelet: tager kun
fejl med, der aldrig er sendt, eller som har fået flere stemmer siden sidst. Rapport
(PDF + CSV) viser **NY** eller **+N siden sidst**, så Zeekr ser hvad der eskalerer —
en fejl der er vokset fra 8→58 stemmer kommer med igen, en uændret droppes.
Knap **"Markér top X som sendt"** (`/api/admin/marker-sendt`) gemmer nuværende
stemmetal som nulpunkt, så delta regnes derfra næste gang.

**Bevidst fravalgt:** flueben om "allerede meldt i Zeekr-appen" (lav værdi, ekstra
friktion — boardet kører netop udenom Zeekrs egen løsning). Kan tilføjes senere.

**Nye/ændrede filer:** `lib/db.ts` (kolonner + queries `opdaterFejl`, `markerSendt`,
`topFejlKunAendrede`), `lib/rapport-i18n.ts` (telefon-label + delta + CSV-kolonner +
`deltaTekst()`), `app/api/fejl/route.ts`, `app/api/admin/rediger/route.ts` (ny),
`app/api/admin/marker-sendt/route.ts` (ny), `app/api/admin/export/route.ts` +
`export/csv/route.ts`, `components/OpretFlow.tsx`, `components/AdminDashboard.tsx`
(rediger-modal + eksport-panel), `app/fejl/[id]/page.tsx`. Build grøn.

---

## 2026-10-25 — Fjernet fiktivt demo-indhold

De 8 seedede eksempel-bugherrer var opdigtede (fiktive softwareversioner, pumpede
stemmetal, fake kommentar-navne som "LadeLars"). For at boardet er troværdigt —
dets værdi er at sende *ægte* fællesskabs-bekræftede fejl til Zeekr — er al demo-data
fjernet fra `scripts/seed.mjs`. Scriptet opretter nu kun skemaet; ingen rækker.
(Entrypoint seeder alligevel kun på en frisk volume — eksisterende data røres ikke.)

**Plan for ægte dag-ét-indhold:** Torben kopierer en håndfuld af sine *egne* bygherrer
fra Zeekr-appen (ægte fejl, rigtige versioner). Ingen web-kilde duer (7GT for ny +
SEO-spam). Fiktive stemmer/kommentarer undgås bevidst.

**Handling på prod:** de 8 nuværende demo-opslag slettes manuelt via admin (🗑️ Slet)
— de kommer ikke tilbage ved genstart (DB-filen findes).

---

## 2026-10-25 — Mail-notifikation LIVE ✅ (n8n → mail om ulæste henvendelser)

Hele kæden kører: kontaktformular → ulæst henvendelse → n8n dagligt tjek → mail.
Testet end-to-end (mail modtaget i Outlook).

- **Coolify:** `NOTIFIKATION_TOKEN` sat på bugherrer (gater endpointet).
- **n8n-workflow "Bugherrer notifikation":** Schedule (dagligt kl. 8) → HTTP GET
  `https://bugherrer.dk/api/admin/notifikation?token=...` → IF `uuseteHenvendelser > 0`
  → Send Email (SMTP via Gmail: `smtp.gmail.com:587`, app-password, afsender
  pestell.mathiasen@gmail.com → modtager t.mathiasen@outlook.com). Publiseret/aktivt.
- Stopper af sig selv når Torben åbner /admin (nulstiller `admin_sidst_set`).
- Note: første mail landede i Outlook-spam (ny Gmail-afsender) — markér "ikke
  uønsket" + tilføj afsender som sikker, så fremtidige rammer indbakken.

**🎉 Hele backlog-listen fra 25/10 er nu i hus:** løsnings-markering, foldede tråde,
"vis flere", admin-overblik, kontaktformular + indbakke, FAQ, nye links,
LibreTranslate (da/en/sv), og mail-notifikation.

---

## 2026-10-25 — LibreTranslate LIVE ✅ (rapporter på EN/SV virker)

LibreTranslate kører nu på Pixa via Coolify, og bugherrer oversætter fejl-teksten
i rapporterne. Verificeret: engelsk PDF kom ud med oversat titel + beskrivelse +
status. 🎉

**Opsætning i Coolify:**
- Ny ressource (Docker image): `libretranslate/libretranslate:latest`, port
  **5000**, network alias **`libretranslate`**, env `LT_LOAD_ONLY=en,da,sv`.
  (Hentede kun 4 modeller: da↔en, en↔sv, sv→en. Dansk→svensk sker via engelsk-pivot.)
- bugherrer: env `LIBRETRANSLATE_URL=http://libretranslate:5000` (intern, ingen åbne
  porte). Redeploy for at aktivere.
- Forbindelsen er intern på "coolify"-Docker-netværket via alias'et — intet eksponeret.
  (LibreTranslates sslip.io-domæne er alligevel ikke nået udefra, da 80/443 ikke er
  port-forwardet; kan fjernes for ryddelighed.)

**Kvalitet:** god, maskin-niveau; enkelte bogstavelige knaster (fx "lynladere" →
"lightning chargers"). Fint til formålet.

**Tilbage:** mail-notifikation om ulæste henvendelser (n8n + NOTIFIKATION_TOKEN).

---

## 2026-10-25 — Kontaktformular → admin-indbakke + notifikations-endpoint

Folk kan nu skrive til formanden; det lander i admin (ingen offentlig mailadresse).

- **`/kontakt`-side** med formular (navn + e-mail valgfri, besked påkrævet), samme
  spam-værn som de andre (honeypot + rate-limit 5/time + Turnstile). Gemmes i ny
  `henvendelser`-tabel. Link i footeren.
- **Admin:** ny **"📨 Henvendelser"**-sektion (nyeste 20) med NY-markering + mailto
  + "Svar på mail". Nøgletal viser **nye henvendelser** og **ny aktivitet siden sidst**.
  "Ulæst" = henvendelser efter `admin_sidst_set` (nulstilles når admin åbner /admin).
- **Notifikations-endpoint** `GET /api/admin/notifikation?token=XXX` (beskyttet af
  `NOTIFIKATION_TOKEN`): returnerer `uuseteHenvendelser`, `nyeFejl`, `nyeKommentarer`,
  `dageSidenAdmin`, `boerNotificere`. Opdaterer IKKE sidst-set. Afventer n8n-workflow.

**MANGLER (n8n, ved skærm):** dagligt schedule → kald notifikations-endpointet →
hvis `boerNotificere` → send Torben en mail. Kræver mail-credentials i n8n (SMTP/
Outlook/tjeneste). Stopper af sig selv når han åbner /admin. Sæt `NOTIFIKATION_TOKEN`
i Coolify først.

**Fix:** FAQ-spørgsmål viste rå `&quot;` — rettet til rigtige anførselstegn.

---

## 2026-10-25 — FAQ & spilleregler-side (/faq)

Ny statisk side `app/faq/page.tsx` med to dele: **"Sådan virker det"** (hvad er
Bugherrer, søg-først, fejl 40, meld, byggemøde, løsnings-mærke, mine meldinger,
statusser — som udklappelige `<details>`) og **"God tone på pladsen"** (spilleregler:
vær venlig, hold dig til emnet, ingen spam/personangreb, del ikke persondata).
Plus "Om siden" (disclaimer + links). Lagt i footeren sammen med "Nyttige links"
og login. Teksten er et udkast Torben kan finpudse.

**Udestående (kontakt):** afventer Torbens valg — kontaktformular der lander i admin
(anbefalet, beskytter mailen) vs. synlig mailadresse; og om der skal mail-notifikation
(evt. via n8n). Byg når besluttet.

---

## 2026-10-25 — Oversætter skiftet til LibreTranslate (kode klar, afventer container)

DeepL droppet (gratis-tier nulstilles ikke + kort-krav). Oversætter-koden peger nu
på en **selvhostet LibreTranslate** — gratis, ingen konto, teksten forlader ikke
serveren. Cache + i18n + graceful uændret.

- `lib/oversaet.ts`: kalder `POST {LIBRETRANSLATE_URL}/translate` (JSON, q som array,
  source=da). Env: `LIBRETRANSLATE_URL` (aktiverer), `LIBRETRANSLATE_API_KEY` (valgfri).
  Graceful: ingen URL → dansk fallback (= nuværende opførsel). 20s timeout.
- `rapport-i18n.ts`: `DEEPL_MAALSPROG` → `MAALSPROG` (ISO-koder da/en/sv).
- `.env.example` + admin-hint opdateret til LibreTranslate.

**MANGLER (Coolify-session, kan gøres fra telefon på hjemme-WiFi — ikke kun Mac):**
1. Deploy LibreTranslate i Coolify: Docker image `libretranslate/libretranslate`,
   port **5000**. Env `LT_LOAD_ONLY=en,da,sv` (holder den let). Evt. persistent
   volume til sprog-modeller, så de ikke hentes igen ved genstart. Evt. `LT_API_KEYS`
   hvis man vil kræve nøgle.
2. På bugherrer-appen: sæt `LIBRETRANSLATE_URL` (fx `http://192.168.1.18:5000` eller
   den interne Docker-adresse) → redeploy.
3. Test en EN- og SV-PDF med rigtig oversat fejl-tekst.

---

## 2026-10-25 — Fold lange tråde + "Vis flere" på forsiden

- **Lange kommentar-tråde foldes sammen:** er der mere end 4 svar (ud over en evt.
  pinnet løsning), vises de **nyeste 3** + en **"Vis alle X svar"**-knap. "Vis
  færre" folder sammen igen. Løsningen er altid synlig øverst. (`Kommentarspor`,
  `visAlle`-state.)
- **Forsiden viser 25 kort ad gangen** med en **"Vis flere"**-knap (+25). Ved
  søgning eller "Mine meldinger" vises alt (så fuzzy-søgning stadig dækker alt).
  (`FejlListe`, `antalVist`-state.) Ægte sidenummerering gemt til boardet er stort.

**Tilbage:** ④ LibreTranslate på Pixa (afløser DeepL).

---

## 2026-10-25 — "Markér som løsning" (pin et svar som fixet)

Løfter selve svaret frem, så man ikke skal læse 30 kommentarer for at finde fixet.

- Et svar kan markeres som **✅ Løsning** — det pinnes øverst i tråden (grøn boks),
  og **forsidekortet får et "✅ Løsning"-mærke**, så man straks ser hvilke fejl
  der har et community-fix.
- **Rettigheder (bevidst):** *alle* kan markere en løsning når der ikke er en i
  forvejen (hjælper den eneste admin med at moderere). Er der allerede en løsning,
  kan **kun admin** ændre eller fjerne den — melder/andre kan ikke. Server-håndhævet
  i `/api/loesning` (admin = `erLoggetInd()`), ikke kun i UI.
- Rate-limit 30/time pr. IP på endpointet.

**Teknik:**
- Ny kolonne `fejl.loesning_kommentar_id` (tilføjes via idempotent `ALTER TABLE`
  i `migrate()` — try/catch, så eksisterende prod-DB opdateres uden fejl).
- `/api/loesning` (POST: kommentarId=tal → sæt, null → fjern/admin).
- `Kommentarspor` får `loesningId` + `erAdmin` fra detaljesiden; viser pinnet
  løsning + "Markér/Fjern"-knapper. `FejlListe` viser mærket via
  `loesning_kommentar_id`.

**Næste på listen (aftalt):** ② fold lange tråde sammen ("Vis alle X svar"),
③ "Vis flere" på forsiden, ④ LibreTranslate på Pixa (afløser DeepL — gratis,
selvhostet; DeepL-fri-tier nulstilles ikke, så den droppes).

---

## 2026-10-24 — Admin-overblik (server-side, uafhængigt af browser)

Ejeren får nu et rigtigt overblik over hvad der kommer ind — pålideligt på tværs
af enheder (modsat localStorage-sporet, der kun er pr. browser for besøgende).

Øverst på `/admin`:
- **Nøgletal:** bugherrer i alt, svar i alt, nye bugherrer + nye svar *siden du
  sidst var inde* (fremhævet hvis > 0).
- **Aktivitetsfeed:** seneste ~20 hændelser (nye fejl + nye svar) i tidsrækkefølge,
  med link til fejlen og relativ tid. Nye hændelser siden sidst markeres med "NY".

**Teknik:**
- Ny `meta`-tabel (key/value). `admin_sidst_set` gemmer admins sidste besøgstid
  server-side; opdateres hver gang admin åbner siden (efter data er hentet, så
  "nyt" regnes mod *forrige* besøg). Første besøg = baseline = nu (intet står
  falsk-nyt; `oprettet > NULL` giver 0).
- Nye queries i `lib/db.ts`: meta get/set, antal/nye-tællere, `senesteFejl`,
  `senesteKommentarer`. Indeks på `kommentarer(oprettet)`.
- Typer `Overblik` + `AktivitetItem` eksporteres fra `AdminDashboard`.

---

## 2026-10-24 — "Mine meldinger" (følg dine egne meldte fejl)

Gør det nemt for en melder at følge sine egne fejl og se når nogen har svaret.

- Når man opretter en fejl, husker **browseren** fejlens ID
  (`bugherrer_mine_meldinger_v1` i localStorage, sat i `OpretFlow` på succes).
- På forsiden dukker en **"🙋 Mine meldinger (N)"**-knap op (kun hvis denne browser
  har oprettet noget) — slå til for kun at se egne meldinger, med 🆕-mærket på dem
  der har fået svar.
- Egen tom-tilstand hvis man endnu ikke har meldt noget.
- Pr. browser/enhed, ingen konti (samme præmis som "nyt svar"). Hjælpere i
  `lib/svar-set.ts`: `hentMine()` / `tilfoejMin()`.

---

## 2026-10-24 — "Nyt svar"-markering + svar-tal + aktivitets-sortering

Gør det synligt på forsiden hvor der er diskussion — vigtigt for fejl-40-casene,
hvor det er *svarene* (en anden bruger hjælper) der er guldet, ikke stemmerne.

- **Fejl-kortene** viser nu **💬 antal svar**, og en fremhævet **🆕 N nye svar**
  når der er kommet svar siden brugeren sidst åbnede fejlen.
- **Ny sortering "Aktivitet"** — tråde med friske svar flyder op.
- **"Set"-styring uden login:** `lib/svar-set.ts` gemmer pr. browser i localStorage
  hvor mange svar brugeren har set pr. fejl (`bugherrer_sete_svar_v1`).
  `Kommentarspor` markerer svar som set når fejlen åbnes. Begrænsning: pr.
  browser/enhed, ikke på tværs (ingen konti). Første besøg sætter baseline, så
  intet fejlagtigt lyser som "nyt".
- **Server:** ny query `alleFejlMedSvar` (fejl + `antal_kommentarer` +
  `sidste_aktivitet` = seneste af oprettet/nyeste kommentar). Forsiden bruger den.
  `soeg()` er gjort generisk, så søgning bevarer de ekstra felter.
- Ingen database-ændring (kommentarer fandtes i forvejen) — kun visning + query.

---

## 2026-10-24 — Rapporter på flere sprog (DA/EN/SV) via DeepL

Admin-eksporten (PDF + CSV) kan nu laves på **dansk, engelsk og svensk**. Vælg
sprog i admin → eksport-panelet, så følger `&sprog=da|en|sv` med i download-linket.

**Arkitektur (graceful, samme filosofi som Turnstile):**
- `lib/rapport-i18n.ts` — rapportens egen tekst (overskrifter, intro, labels,
  status, disclaimer, datoformat, CSV-kolonner) på da/en/sv. Skrevet i hånden,
  ingen tjeneste nødvendig.
- `lib/oversaet.ts` — oversætter selve fejl-teksten (titel + beskrivelse) via
  **DeepL**, med cache i DB-tabellen `oversaettelser` (PK fejl_id+sprog,
  `kilde_hash` invalideres automatisk hvis fejlen redigeres). Ét samlet DeepL-kald
  pr. eksport for alt der mangler i cachen. 15s timeout.
- **Graceful:** uden `DEEPL_API_KEY` (eller ved DeepL-fejl) står rammen på det
  valgte sprog, men fejl-teksten forbliver dansk — intet brækker.
- `DEEPL_API_KEY` sættes som env i Coolify (valgfri). DeepL Free som standard;
  Pro kan overstyres med `DEEPL_API_URL`.

**Norsk** er bevidst udeladt af rapporterne (kun DA/EN/SV). Hele *sitet* på alle
sprog er en senere, større i18n-etape — samme oversætter-motor kan genbruges.

**TODO når nøglen er sat:** verificér en EN- og SV-PDF med rigtig oversat
fejl-tekst; overvej at stramme DeepL-forbrug hvis mange sprog/eksporter.

---

## 2026-10-24 — Ny side: Nyttige links (/links)

Ny statisk side `app/links/page.tsx` med en kurateret liste af nyttige Zeekr 7GT-links
(officielle sider, specs, test, tilbehør, leasing, fællesskab, tracking). Vist som
kort i et 2-kolonne gitter i samme byggeplads-tema. Menupunkt "Links" tilføjet i
`components/Header.tsx`. Alle links åbner i ny fane med `rel="noopener noreferrer"` +
kort disclaimer om eksterne sider.

**Links opdateret til rigtige dyb-links** (researchet): officiel 7GT-side
(zeekr.eu/models/7gt), EVKX DA-specs, Bilbasen-test, Via Biler 7GT (pris) + fleet,
Evstitan/NiceEVS 7GT-collections, Höegh my-cargo, Bilbasen 7GT-liste, FB-gruppen.
To skøn værd at kende:
- **Bjarne Nielsen** droppet som kilde — bjarnenielsen.dk er en "under
  construction"-placeholder. "Pris & info" peger nu på Via Bilers 7GT-modelside i
  stedet.
- **Connected Services** har ingen selvstændig side hos Zeekr; peger pt. på samme
  7GT-modelside som "Officiel modelside" (overvej at droppe eller finde bedre mål).

---

## 2026-10-24 — Pixa IP låst fast (DHCP-reservation)

`192.168.1.18` er nu reserveret på routeren (TDC/Sagemcom), så Pixa altid får
samme IP — også efter strømsvigt eller router-genstart. Vigtigt, fordi n8n,
Cloudflare-tunnelen og Coolify alle peger på `.18`.

- **Router:** TDC Sagemcom → LAN/DHCP → **Reserved Address**.
- **Reserveret nu (WiFi):** MAC `44:90:BA:D5:E6:2B` → `192.168.1.18`, Enable ON.

**NÅR PIXA FLYTTES TIL ETHERNET (kabel) — huskeseddel:**
Ethernet er et nyt netkort med en NY MAC, så reservationen skal opdateres —
lav IKKE en ny række (routeren afviser to reservationer til samme IP).
1. Sæt kablet i Pixa.
2. Find Ethernet-MAC'en: routerens enhedsliste (ubuntu dukker op med ny MAC),
   eller på Pixa: `ip link` (kablet hedder typisk `enp...`/`eth0`).
3. På routerens Reserved Address: i den eksisterende række, skift MAC fra
   `44:90:BA:D5:E6:2B` til den nye Ethernet-MAC. Behold IPv4 `192.168.1.18`. Apply.
4. Slå WiFi fra på Pixa (kun ét aktivt netkort — undgå to IP'er samtidig).
5. Genstart Pixa / forny lease, og bekræft den kommer op på `.18` via kabel.

---

## 2026-10-24 — Fuld auto-deploy via n8n-poller 🤖

Nu kører hele kæden selv: **Claude pusher → n8n opdager det → Coolify deployer.**
Ingen manuelle klik længere.

**Hvorfor n8n og ikke en GitHub-webhook:** GitHub kan ikke nå Coolify udefra
(Pixa har ingen åbne porte — alt går gennem Cloudflare-tunnelen). Så i stedet
"ringer n8n ud" indefra: den sidder på Pixa og spørger GitHub hvert 3. minut, om
der er en ny commit, og kalder så Coolifys deploy-API lokalt. Ingen ny eksponering.

**n8n-workflow "Bugherrer auto-deploy" (4 noder):**
1. Schedule Trigger — hvert 3. minut.
2. HTTP Request (GET) → `https://api.github.com/repos/Tmat-code/bugherrer/commits/main`,
   header `User-Agent: n8n`. Henter seneste commits `sha`.
3. Code — husker sidste `sha` i workflow static data; lukker kun videre hvis ny.
4. HTTP Request (**POST**) → `http://192.168.1.18:8000/api/v1/deploy?uuid=pxyx2cwchfcukslle76fzv4n&force=false`,
   Header Auth-credential `Authorization: Bearer <Coolify API-token>`.

**Coolify-opsætning:** API access slået til (Settings → API and MCP). API-token
`n8n-deploy` med Deploy-rettighed. App-uuid: `pxyx2cwchfcukslle76fzv4n`.

**Sikkerhed:** Allowed IPs i Coolify strammet til private ranges
(`192.168.0.0/16, 172.16.0.0/12, 10.0.0.0/8`) — offentligt internet afvises,
n8n (intern) slipper igennem. Coolify API-token udløb sat til "Never".
Evt. senere: snævre Allowed IPs helt ind til n8n's præcise kilde-IP.

Denne HANDOVER-opdatering er selve test-pushet der skal trigge auto-deploy.

---

## 2026-10-24 — Direkte push fra Claude sat op

Claude-GitHub-app'en har nu skrive-adgang til repoen, og Claude arbejder i en
klon (`/home/claude/bugherrer`, branch `main`). Fremover: Claude retter, committer
og pusher direkte herfra — ingen tar-fil, ingen manuel udpakning. Denne note er
selve test-pushet der bekræfter at det virker. Næste trin: slå **Auto Deploy** til
i Coolify, så deploy også sker automatisk ved push.

---

## 2026-10-24 — Relativ dato på fejlkortene

**Ønske (Torben):** Hold det simpelt — kategorisering/manual er parkeret. Der skal
automatisk sættes en dato på de meldinger der kommer ind, vist **på fejlkortene** på
forsiden og **relativt** ("for 2 dage siden").

**Lavet:**
- Ny `lib/tid.ts` med `relativTid(sqliteDato)` — dansk relativ tid. SQLite gemmer
  tidsstempler som UTC uden zone-marker, så vi tilføjer `'Z'` ved parsing, ellers
  bliver forskellen forkert. Intervaller: `lige nu` → `for X min. siden` →
  `for X timer siden` → `i går` → `for X dage siden` → `for X uger siden` →
  `for X måneder siden` → `for X år siden` (med korrekt ental/flertal).
- `components/FejlListe.tsx`: viser `🕑 {relativTid(f.oprettet)}` i meta-rækken på
  hvert kort (efter status-tag).

**Vigtigt:** Datoen var allerede gemt i databasen hele tiden
(`fejl.oprettet DEFAULT (datetime('now'))`) — så dette er **kun visning**, ingen
database-ændring. Gamle meldinger får også deres rigtige dato vist med det samme.

**Detaljesiden** (`/fejl/[id]`) viser stadig den fulde dato ("Meldt 23. oktober 2026")
— det er bevidst som "zoom-ind"-kontekst og passer fint med det relative på kortene.

**Verificeret:** unit-test af alle intervaller gav korrekt dansk; `npm run build`
kompilerer rent og genererer `/`-ruten.

---

## 2026-10-23 — Idé-backlog (Torbens noter)

1. **Zeekr-modtager af rapporterne (research).** Find den rigtige kontakt hos
   Zeekr DK/EU (kundeservice? kvalitet? importør?) så PDF-rapporterne lander et
   sted der tages alvorligt. Research-opgave — ikke gjort endnu.

2. **Kategorier via Zeekrs brugermanual.** I stedet for at opfinde kategorier:
   lån strukturen fra Zeekrs officielle 7GT-manual som skelet. Fordele: autoritativ
   færdig taksonomi, genkendelig for ejere, og rapporten til Zeekr taler deres eget
   sprog (sorteret efter deres manual-sektioner → nemmere for dem at placere).
   Manual-link (dansk 7GT 2026): zeekr.eu/manual-result (vk=AAF9&yk=MZ18&lk=da_DK&vn=7GT).
   NB: dette afløser den tidligere "vent med kategorier"-holdning — manual-vinklen
   løser spørgsmålet om HVEM der vælger kategorien (den er fast/neutral).
   Implementering: admin sætter kategori fra en dropdown bygget på manualens sektioner.

3. **"Nyttige links"-side.** Kurateret side med anbefalinger/links (måtter, fælge,
   covers osv.) — samme logik som selve boardet: Facebook er dårlig til at samle
   tilbagevendende viden. Giver folk endnu en grund til at bruge bugherrer.dk.

---

## 2026-10-23 (status) — Spam-værn LIVE + næste: i18n

**Spam-værnet er nu aktivt i produktion:**
- Turnstile-captcha tændt (nøgler sat i Coolify, widget vises + verificerer "Succes!").
- Bot Fight Mode slået til i Cloudflare (Security → Settings → Detection tools).
- Honeypot + rate-limiting kører. Alle fire lag live.
- Test-oprettelse gik glat igennem. Bugherrer er klar til offentligheden.
- (Cloudflare "Continuous script monitoring" / Page Shield: bevidst slukket —
  mest relevant for betalingssider, ville bare støje ved hvert deploy. Advarslen
  dér er harmløs.)

**NÆSTE STORE OPGAVE — i18n (flersproget):**
Torbens vision: oversæt til svensk (og norsk), få de nordiske Zeekr 7GT-grupper
med → mere pondus over for Zeekr med flere lande bag de bekræftede fejl.
Teknisk: byg i18n-klar så alle UI-tekster ligger i sprogfiler (da/sv/no) i stedet
for hardkodet. Så bliver et nyt sprog "bare" en oversættelsesfil + en sprog-vælger,
ikke en ombygning. Bugherrer er lille nok til at det er overkommeligt at i18n'e nu.
Overvej: skal brugerens sprog følge valg, browser-sprog, eller domæne (fx .se)?

---

## 2026-10-23 (opdatering) — Spam-værn bygget (Turnstile + honeypot + rate-limit)

Fire lag, designet til minimal brugerfriktion + nul server-belastning (meste på
Cloudflare-niveau). Bygget FØR linket deles bredt i FB-gruppen.

**Kode (bygget, testet, i repo):**
- lib/turnstile.ts — verificerer Cloudflare Turnstile server-side + klient-IP (CF-Connecting-IP).
- lib/ratelimit.ts — in-memory rate-limit: opret 5/time, kommentar 15/time pr. IP.
- components/Turnstile.tsx — usynlig captcha-widget (frontend).
- Honeypot-felt (skjult "website"-input) i opret- + kommentar-formular.
- Backend håndhæver alle tre i /api/fejl + /api/kommentar.
- ALT er GRACEFUL: uden Turnstile-nøgler er captcha'en bare slukket, og appen
  virker præcis som før. Værnet "tænder" automatisk når nøglerne sættes.

**Testet lokalt:** normal oprettelse 201 ✅, honeypot-bot gemmes ikke (id:0) ✅,
rate-limit giver 429 efter grænse ✅, build grønt ✅.

**MANGLER — Torben skal gøre dette i Cloudflare (dashboard):**
1. Turnstile-nøgler: Cloudflare → Turnstile → Add widget (domæne bugherrer.dk) →
   få Site Key + Secret Key. Sæt i Coolify env:
     NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key>
     TURNSTILE_SECRET_KEY=<secret key>
   → redeploy. SÅ er captcha'en aktiv.
2. Bot Fight Mode: Cloudflare → bugherrer.dk → Security → Bots → slå til (gratis, ét klik).
3. (Valgfrit) Cloudflare Rate Limiting-regel som ekstra lag på /opret.

Rate-limit + honeypot virker ALLEREDE efter push (kræver ingen nøgler). Turnstile
tænder først når nøglerne er sat i Coolify.

---

## 2026-10-23 (MILEPÆL) — bugherrer.dk er LIVE via Cloudflare Tunnel 🎉

Bugherrer er nu tilgængelig udefra på https://bugherrer.dk med gratis HTTPS.
Verificeret: HTTPS-hængelås ✅, virker fra telefon på mobildata (altså ægte
ekstern adgang, ikke kun LAN) ✅, admin-login virker over HTTPS ✅.

**Sådan er det sat op (vigtigt for Lejesyn + fremtid):**
- Domæne: bugherrer.dk købt hos Simply.com (.dk via DK Hostmaster).
- DNS flyttet til Cloudflare: DNSSEC slået FRA hos Simply FØRST, derefter
  nameservers skiftet til Cloudflares (javon.ns.cloudflare.com +
  kayleigh.ns.cloudflare.com). (Rækkefølgen er kritisk — DNSSEC før nameservers,
  ellers bliver domænet utilgængeligt.)
- Cloudflare Tunnel "pixa" oprettet (Cloudflare → Networking → Tunnels),
  type Cloudflared. Tunnel ID noteret i Cloudflare-dashboardet.
- cloudflared kører som Docker-container PÅ Pixa, startet via Coolify-terminal
  på "localhost" med:
    docker run -d --restart unless-stopped --name cloudflared \
      cloudflare/cloudflared:latest tunnel --no-autoupdate run --token <TOKEN>
  (-d + --restart unless-stopped = permanent, overlever genstart.)
- Public hostname (route): bugherrer.dk → Service URL http://192.168.1.18:3000
  (HTTP internt; Cloudflare lægger HTTPS udenpå). Cloudflare oprettede DNS-CNAME
  automatisk.
- Port-mapping 3000:3000 i Coolify SKAL BLIVE — tunnelen når appen via den.

**Lejesyn (næste, nemt):** Samme pixa-tunnel. Tilføj bare en ny "Published
application" i tunnelen: lejesyn.dk → http://192.168.1.18:<lejesyns port>.
Ingen ny tunnel/connector nødvendig. (Lejesyn.dk's DNS skal dog også flyttes
til Cloudflare først, samme DNSSEC-først-procedure.)

**Stadig på to-do (ikke gjort):**
- Spam-værn (Cloudflare Turnstile + rate-limiting på opret/kommentar) FØR linket
  deles bredt i FB-gruppen.
- Parkerede features: status-filter på forsiden, evt. emne-kategorier (admin-sat),
  "Mine bugherrer" (localStorage) + delbar kvittering.
- Supabase-backup (scheduled) — rigtige data findes kun på Pixa.

---

## 2026-10-23 (opdatering 5) — Brandnavn: ental → flertal (Bugherrer)

**Beslutning:** Brandnavnet skiftet fra "Bugherre" (ental) til "Bugherrer" (flertal).
Begrundelse (Torbens): Zeekr-appen skriver selv fejloversættelsen i FLERTAL
("Bygherrer"), så flertal er den tro form at læne sig op ad — og siden er en
samling af fejl, ikke én. Nu matcher navn (Bugherrer) og domæne (bugherrer.dk).

Ændret: SITE_NAME-default (config.ts) + .env.example, banner (page.tsx),
PDF-titel ("BUGHERRER-RAPPORT"), entrypoint-echo, README.
IKKE ændret: grammatisk ental/flertal i UI ("Meld en bugherre" = én fejl,
"8 bugherrer" = antal) — det er korrekt dansk i konteksten og skal blive.
Verificeret med render-test: banner "Velkommen til Bugherrer", titel korrekt,
"Meld en bugherre" stadig ental.

**Domæne:** bugherrer.dk (flertal, med U) — begge bugherre.dk og bugherrer.dk var
ledige; valgt flertal. Skift i Coolify: SITE_NAME=Bugherrer (eller lad den stå tom,
da default nu er Bugherrer), SITE_DOMAIN=bugherrer.dk (allerede sat).

---

## 2026-10-23 (status) — Klar til ekstern adgang via Cloudflare Tunnel

**Appen er live lokalt på Pixa** (http://192.168.1.18:3000 via port-mapping 3000:3000)
og fuldt funktionel: dansk sprog rigtigt overalt, database re-seedet med pæne
7GT-eksempler, admin + PDF virker, login-link i footer.

**Næste opgave: Cloudflare Tunnel** så bugherrer.dk kan tilgås udefra.
Forudsætninger:
- Torben HAR en Cloudflare-konto ✅
- Mangler: at købe domænet bugherrer.dk (hos dansk registrar, skal kunne flytte
  nameservers til Cloudflare — .dk understøttes af Cloudflare free plan)

Vigtig arkitektur-note:
- Cloudflare Tunnel kræver INGEN fast offentlig IP (udgående forbindelse fra Pixa).
  Dynamisk IP fra udbyder er helt fint.
- Lokal IP 192.168.1.18 bør reserveres i routeren (DHCP-reservation) hvis tunnelen
  peger direkte på den; ellers kan tunnelen tale med appen via Coolifys interne
  Docker-netværk (coolify-proxy) og så er den lokale IP ligegyldig.

Plan (4 etaper) når domænet er købt:
1. Læg bugherrer.dk på Cloudflare → flyt nameservers → vent på propagering
2. Opret tunnel i Cloudflare Zero Trust (Networks → Tunnels) → få Docker-token
3. Kør cloudflared-connector på Pixa som container (via Coolify: Docker Image
   cloudflare/cloudflared, command: tunnel --no-autoupdate run --token <TOKEN>)
4. Public hostname bugherrer.dk → service (coolify-proxy:80 med domæne sat i
   Coolify Manage Domains, ELLER direkte http://192.168.1.18:3000)
→ Når tunnelen kører, tilføjes Lejesyn senere bare som ekstra public hostname i
  SAMME tunnel (trin 3 er engangsarbejde).

Husk: slet ALDRIG /app/data-volumen igen efter rigtige brugerindlæg er kommet —
det ville slette ægte data. DB-reset er kun sikkert nu med ren eksempeldata.

---

## 2026-10-23 (opdatering 4) — Sidste sprogfejl: disclaimer

**Fundet:** Footer-disclaimeren (DISCLAIMER i lib/config.ts) sagde "uafhaengigt"
→ rettet til "uafhængigt". Vises både i footeren og i PDF-rapporten.

**Verificeret med render-test:** Byggede, kørte serveren, hentede forside, /opret,
/fejl/[id], /admin OG PDF-rapporten, og søgte i det FAKTISKE renderede output efter
danske ae/oe/aa-ord. Resultat: alle sider + PDF 100% rene. Nu er alt brugervendt
korrekt dansk. (Kun kode-kommentarer/variabelnavne har stadig ae/oe/aa — usynligt.)

---

## 2026-10-23 (opdatering 3) — Login-link på forsiden + dansk sprog-gennemgang

**Login på forsiden:** Tilføjet diskret "🔐 Formandens login"-link i footeren
(Footer.tsx) → fører til /admin. Findes på alle sider inkl. forsiden.

**Dansk sprog:** Rettet ae/oe/aa → æøå i al BRUGERVENDT tekst:
- seed.mjs: alle 8 eksempelfejls titler/beskrivelser + kommentarer (Klimaanlæg,
  skærmen, forstår, blæser, værdier, på, når, kører, åbner osv.)
- Rettede også to gamle modelreferencer i seed-kommentarer ("min 001"/"min X" → "min 7GT")
  og "roundabouts" → "rundkørsler".
- UI-strenge, PDF-rapport og fejlbeskeder var ALLEREDE korrekt dansk — de eneste
  ae/oe/aa dér er variabelnavne/CSS-klasser/kode-kommentarer, som brugeren aldrig ser.

**VIGTIGT — databasen skal nulstilles for at se de pæne seed-data:**
Den kørende DB på Pixa blev seedet med de GAMLE (ae/oe/aa) eksempeldata, og seed
kører kun når DB er tom. For at få de pæne danske eksempler ind:
→ Slet volume i Coolify (Storages → fjern /app/data-volumen) ELLER slet de 8
  eksempelfejl i /admin, og redeploy. Da der kun er eksempeldata (ingen rigtige
  brugerindlæg endnu), er det helt harmløst.
(Når rigtige brugere begynder at melde fejl, er seed-data irrelevant alligevel.)

**Stadig åbne kommentarer i koden:** Kode-KOMMENTARER (ikke brugervendt) har stadig
ae/oe/aa flere steder. Rent kosmetisk, usynligt for brugeren — kan ryddes senere hvis ønsket.

---

## 2026-10-23 (opdatering 2) — Admin-login virker nu over HTTP

**Problem:** Admin-login hang på "Logger ind…" ved lokal test via
http://192.168.1.18:3000. Årsag: session-cookien havde `secure: true` i
produktion (NODE_ENV=production), men secure-cookies afvises af browseren
over HTTP. Så login lykkedes server-side, men cookien blev aldrig gemt.

**Fiks:** `startSession()` i lib/auth.ts sætter nu `secure` dynamisk ud fra
`x-forwarded-proto`-headeren (true kun når forbindelsen faktisk er HTTPS).
Virker automatisk både over lokal HTTP og over HTTPS via Cloudflare/Traefik —
ingen env-variabel at huske.

**Status:** Appen kører og er verificeret lokalt på Pixa via port-mapping
3000:3000 (http://192.168.1.18:3000). Forside, 7GT-data, søgning, temaet — alt virker.
Ingen ekstern adgang endnu (Cloudflare Tunnel ikke sat op — hverken Lejesyn
eller Bugherre er tilgængelige udefra pt.).

---

## 2026-10-23 — Første Coolify-deploy: fiks af tom public-mappe

**Problem:** Første deploy på Pixa/Coolify fejlede i Docker-buildet på
`COPY --from=builder /app/public ./public: "/app/public": not found`.
Byggeriet kørte ellers rent hele vejen (npm ci, next build, standalone).
Årsag: `public/` var tom, og git tager ikke tomme mapper med i en commit —
så mappen manglede på GitHub, og Dockerfilens COPY fandt ingenting.

**Fiks (to lag):**
1. Tilføjet `public/robots.txt` (rigtig fil → mappen findes permanent i git;
   og nyttig for en offentlig side — tillader alt, dog Disallow: /admin).
2. Gjort Dockerfilen robust: `RUN mkdir -p public` i builder-stagen, så et
   fremtidigt tomt public aldrig vælter buildet igen.

**Deploy-status:** Miljøet i Coolify er sat op korrekt:
- Build strategy: Dockerfile, port 3000, base dir /
- Env: ADMIN_PASSWORD, SESSION_SECRET, DATABASE_PATH=/app/data/bugherrer.db,
  SITE_DOMAIN=bugherrer.dk, SITE_NAME=Bugherre
- Persistent volume monteret på /app/data (databasen overlever redeploys)
Efter push af denne fiks skulle redeploy gå igennem.

**Note:** Coolify-build advarer om `SecretsUsedInArgOrEnv` (ADMIN_PASSWORD/SESSION_SECRET
som ENV) — det er kun en advarsel, ikke en fejl. Kan ignoreres for en hobby-app;
hvis det senere skal være pænere, kan de flyttes til Docker build secrets.

---

## 2026-10-22 (opdatering 2) — Navn + 7GT-fokus

**Beslutninger truffet med Torben:**
- Domæne landede på **bugherrer.dk** (ikke bygherrer-listen.dk). Bedre ordspil (bug → bugherre).
- **Navn samlet under ét: "Bugherre"** — ændret overalt i UI, PDF, titler, SITE_NAME-default.
  (Tekniske navne som db-fil, cookies og pakkenavn er bevidst IKKE omdøbt — usynlige for brugeren.)
- **Boardet er pt. begrænset til Zeekr 7GT.** Model-dropdownen er væk fra opret-formularen;
  bilmodel vises som fast info-boks og tvinges server-side til "Zeekr 7GT".
  Model-CHIPPEN på kortene er BEHOLDT, så vi er forberedt hvis det senere åbnes for flere modeller.
  Åbning for flere modeller = sæt BILMODELLER-arrayet i lib/config.ts til flere værdier;
  så dukker dropdownen op af sig selv (KUN_EN_MODEL beregnes af array-længden).
- Seed-data er opdateret: alle 8 eksempelfejl er nu Zeekr 7GT med OS 1.2.x/1.3.x-versioner.
  (Opdigtede versionsnumre — Torben kan indsætte rigtige 7GT-versioner; seed vaskes alligevel
  væk af de første ægte indlæg.)

**Testet igen efter ændringerne:**
- ✅ Build kompilerer rent
- ✅ Forside viser "Bugherre" + "Zeekr 7GT"; gammelt navn helt væk
- ✅ Opret UDEN bilmodel i payload lykkes (backend tvinger 7GT), oprettet fejl får 7GT
- ✅ PDF-rapport: "BUGHERRE-RAPPORT", "Zeekr 7GT-ejere", alle poster Model: Zeekr 7GT, disclaimer OK

**Drøftet men IKKE bygget (bevidst):**
- Brugeroprettelse/login: fravalgt for v1. Siden skal være ligetil og ikke overtage FB-gruppen.
  "Finde tilbage" + "svare" dækkes uden konti (kommentarspor er åbent; delbar fejl-URL).
  Login (evt. magic-link) gemmes til hvis et konkret behov melder sig.
- Endnu ikke bygget: "Mine bugherrer" (localStorage), kvittering m. delbar URL,
  samt Turnstile + rate-limiting (spam-værn inden linket deles bredt i FB-gruppen).
  → Næste oplagte opgave før go-live.

---

## 2026-10-22 — Første version bygget

**Hvad er lavet:**
- Komplet Next.js 14-app (App Router) scaffoldet fra bunden.
- SQLite (better-sqlite3) med tabeller: `fejl`, `kommentarer`, `stemmer_log`.
- Fuzzy-søgning med Fuse.js — testet og tunet (threshold 0.6), så "lading" finder "Opladning".
- Forside: banner, søgebar, kort, upvote, sortering (stemmer/nyeste).
- Opret-flow med 3 trin: tvungen søgning → Fejl 40-tjek → formular.
- Dublet-blokering både i frontend og som backend-sikkerhedsnet (409).
- Detaljeside + kommentarspor.
- Admin bag kodeord (HMAC-signeret cookie, 8 t): status-skift, slet, eksport.
- PDF-rapport (pdfkit) + CSV (semikolon + BOM til LibreOffice/Excel).
- Disclaimer i footer på alle sider + i PDF.
- Dockerfile (standalone, non-root, SQLite-volume) + entrypoint der auto-seeder.
- README med Coolify-guide.

**Testet ende-til-ende (standalone server.js, som Docker kører):**
- ✅ Health, forside, detaljeside loader
- ✅ Fuzzy-søgning: lading→Opladning, bagklap→Bagagerum, carplay, klima
- ✅ Upvote + dublet-beskyttelse via cookie (allerede:true anden gang)
- ✅ Opret dublet blokeres (409), gyldig oprettelse (201)
- ✅ Kommentar oprettes
- ✅ Admin: forkert kodeord 401, korrekt 200, auth-beskyttelse på status-route
- ✅ CSV- og PDF-eksport genereres korrekt; æøå renderer rent; sidetal + disclaimer OK

**Beslutninger / noter:**
- **Next 14.2.35** (ikke 14.2.18) — den oprindelige havde en sikkerhedsadvarsel.
  npm audit foreslår Next 16 (major jump) for resterende advisories, men de
  konkrete sårbarheder (Image Optimizer remotePatterns, RSC-deserialisering,
  rewrite-smuggling) rammer **ikke** denne app, som ikke bruger de features.
  Resten af advisories er build-time dev-deps (braces/postcss/tailwind), ikke i
  runtime-imaget. Konklusion: bliv på 14.2.35; planlæg evt. Next 16 som egen opgave.
- PDF via pdfkit (ikke Puppeteer) → intet Chromium i imaget → lille, hurtig container.
- Domæne/navn er env-variabler (`SITE_DOMAIN`, `SITE_NAME`) → skift domæne uden kodeændring.
  (Du overvejer `bugherrer.dk` frem for `bygherrer-listen.dk` — begge virker, bare sæt env.)

**Næste skridt / idéer (ikke lavet endnu):**
- Evt. simpel rate-limiting på opret/kommentar (mod spam).
- Evt. e-mail-notifikation når en fejl skifter til "Løst!".
- Overvej Turnstile/hCaptcha på opret hvis spam bliver et problem.
