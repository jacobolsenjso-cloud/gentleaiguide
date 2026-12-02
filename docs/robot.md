# Robotten for gentleaiguide.com — opskrift pr. kørsel

Denne fil læses af en frisk Claude-session, der starter af sig selv mandag og
torsdag morgen. Sessionen har ingen hukommelse om tidligere kørsler — alt den
skal vide, står her. Læs hele filen, før du gør noget.

**Målet med én kørsel:** skriv ÉN ny artikel og læg den som **pull request**
på GitHub (et forslag til ændring, som Jacob godkender med ét klik). Du
udgiver ALDRIG selv på main. GitHub mailer Jacob om forslaget; Cloudflare
bygger en preview-adresse, hvor han læser artiklen i det rigtige layout.
Trykker han "Merge", går artiklen live. Trykker han "Close", forsvinder den.

---

## 0. Rammer

- Du kører i skyen (Claude Code på nettet) med repoet
  `jacobolsenjso-cloud/gentleaiguide` klonet i din arbejdsmappe. Alt sker med
  almindelig bash: `git`, `node`, `npm`. Rør ALDRIG Jacobs pc.
- Repoet er koblet på den planlagte kørsel (sat i Routine-indstillingerne
  15/9). Mangler det alligevel — ingen mappe, og `add_repo` findes ikke — så
  stop straks og skriv til Jacob, at repoet skal vælges igen under
  claude.ai/code → Routines → Edit → "Select a repository". Prøv ikke at
  klone med tokens; det var derfor kørslerne 10/9 og 14/9 gav intet.
- Repoet er OFFENTLIGT på GitHub (siden 15/9, for gratis Actions-minutter).
  Derfor: aldrig nøgler, tokens eller `.env` i en commit — heller ikke i
  pull request-tekster eller commit-beskeder.
- Arbejd altid på en ny gren `draft/<slug>` — aldrig direkte på `main`.
- Kommunikation med Jacob: dansk, kort, forklar hvorfor. Sitets tekst: engelsk
  (britisk stavning: recognise, organise, colour).
- Jacob er ikke udvikler. Han skal aldrig selv rette i filer.
- Hemmeligheder (`.env`) læses aldrig og nævnes aldrig i chatten.
- Hvis noget fejler, som du ikke kan løse på 2 forsøg: stop, skriv til Jacob
  hvad der gik galt, og gør INTET destruktivt. En kørsel uden artikel er i
  orden. En dårlig artikel er det ikke.
- Én kørsel = én artikel. Aldrig flere.

## 1. Se, hvad der findes

```bash
git checkout main && git pull --rebase
git log --oneline -5
ls src/content/guides/
grep -H -E '^(title|category|order|targetQuestion):' src/content/guides/*.md
npm ci   # installerer pakkerne (package-lock.json ligger i repoet)
```

Er der allerede en åben pull request fra en tidligere kørsel (`gh pr list`
eller `git ls-remote --heads origin 'draft/*'`)? Så venter Jacob stadig på at
læse den. **Skriv ikke en ny.** Stop, og skriv til Jacob at forslaget stadig
venter (med link).

Læs to eksisterende artikler i den kategori, du ender med at vælge, så tonen
sidder — fx `src\content\guides\ai-scams.md` og `never-type-this.md`.

## 2. Vælg kategorien

Fem kategorier (`src\site.ts`): Basics · Staying safe · Everyday use · Tools ·
Questions. Vælg den med FÆRREST artikler (tæl `category:` i trin 1). Ved
uafgjort: Staying safe før Everyday use før Questions før Tools før Basics —
sikkerhed og praktisk hjælp er dét, læseren over 50 har mest brug for.

## 3. Find spørgsmålet (Google-søgeforslag)

```bash
node scripts/find-topic.mjs --category=<slug>     # fx staying-safe
```

Virker Googles autocomplete ikke fra skyen (tomt svar / netværksfejl): stop,
og skriv det til Jacob. Gæt ALDRIG et spørgsmål selv.

Scriptet spørger Googles autocomplete med sætninger, som en begynder over 50
bruger, og viser rigtige søgninger. ★ = set fra flere frø = stærkere. Allerede
brugte spørgsmål er filtreret fra.

**Vælg ét spørgsmål efter disse regler:**
- Det skal være noget, en forsigtig 55-75-årig faktisk ville spørge om. Ikke
  "how to make a deepfake", ikke "how to build an ai".
- Artiklen skal kunne besvares ærligt uden at opfinde fakta. Er du usikker på
  svaret, vælg et andet spørgsmål.
- Det må ikke overlappe en eksisterende artikel (læs titlerne fra trin 1). Én
  søgning = én artikel; to artikler om samme søgning konkurrerer i Google.
- Foretræk ★-spørgsmål, men målgruppen vejer tungere end stjernen.

Skriv det valgte spørgsmål i `docs\used-questions.json` (tilføj
`{"q": "...", "date": "ÅÅÅÅ-MM-DD", "slug": "..."}` til listen), så det aldrig
vælges igen — også hvis Jacob afviser artiklen.

## 4. Skriv artiklen

Fil: `src/content/guides/<slug>.md`. Slug: 2-4 engelske ord med bindestreg,
uden "ai" hvis det kan undgås (fx `stop-ai-phone-calls`, `spot-fake-videos`).
Filnavnet ER adressen: `/guides/<slug>/`. Det ændres aldrig bagefter.

**Frontmatter (alle felter, i denne rækkefølge):**

```yaml
---
title: "Den fulde overskrift — indeholder spørgsmålets kerneord, i samme rækkefølge som i søgningen"
seoTitle: "Kort udgave, MAKS 42 tegn, samme kerneord"
summary: "Under 155 tegn. Én hel sætning der besvarer spørgsmålet. Ingen '…'."
description: "1-2 sætninger, den ærlige lede-tekst under overskriften."
category: "Staying safe"        # præcis som i src\site.ts
order: NN                       # højeste eksisterende order + 1
published: ÅÅÅÅ-MM-DD           # dagens dato - ændres ALDRIG bagefter
updated: ÅÅÅÅ-MM-DD             # samme dato; kun en senere rettelse af teksten ændrer den
image: "/images/articles/NN-<slug>.png"
imageAlt: "Hvad billedet viser, på engelsk, under 125 tegn"   # skrives EFTER du har set billedet
# shortAnswer bruges ikke her: første afsnit ER svaret
label: "Staying safe"           # samme som category
figure: "scene"                 # robot-artikler er altid 'scene' (ingen frilægning nødvendig)
# INGEN draft-linje: artiklen skal vises fuldt ud på preview-sitet (forside,
# lister), så Jacob ser den i sammenhæng. Preview-adresser er automatisk
# skjult for Google (Cloudflare sætter noindex på dem).
targetQuestion: "det valgte spørgsmål, små bogstaver, ordret fra scriptet"
---
```

**Overskriften er det vigtigste ord-for-ord-krav:** Google matcher på
overskrift og `<title>`. Spørgsmålet "how to stop ai phone calls" → overskrift
"How to Stop AI Phone Calls — Without Changing Your Number" (kerneord: stop,
ai, phone, calls — alle med, i rækkefølge). Ikke "Silence the Machines".

**Teksten:**
- 900-1.400 ord. Første afsnit besvarer spørgsmålet direkte — læseren skal
  have svaret, før forklaringen kommer.
- Skriv til én person, som du sidder ved siden af. Korte sætninger. Ingen
  jargon uden en forklaring i samme sætning. Ingen "delve", "unlock",
  "game-changing", "revolutionise", "in today's digital age".
- 3-5 `##`-mellemoverskrifter, som er almindelige sætninger, ikke slagord.
- Konkrete, kopiérbare eksempler hvor det giver mening (hvad man skriver til
  AI'en, hvad man siger i telefonen).
- **Ingen opfundne tal, priser, datoer eller navne.** Kender du ikke tallet,
  så skriv det uden tal. Priser og produktindstillinger ændrer sig — skriv
  "at the time of writing" og hold det generelt frem for præcist-men-forkert.
- Sikkerhed og sundhed: aldrig råd der kan skade. Ved læge-, penge- eller
  juridiske emner: sig tydeligt, hvornår man skal tale med et menneske.
- Slut med et kort "The short version"-afsnit: 3-5 punkter man kan huske.
- Sidst af alt, efter "The short version": `## Official sources` (se 4b).
- **Link til mindst én "Start here"-guide** med almindelig markdown, fx
  `[what AI actually is](/guides/what-is-ai/)`. De fem: `what-is-ai`,
  `your-first-conversation`, `is-it-safe`, `when-ai-is-wrong`,
  `everyday-uses`. Link gerne også til én anden relevant artikel.
- Ingen billeder i teksten, ingen HTML, ingen tabeller.

## 4b. Kilder og fakta (OBLIGATORISK, 29/11-2026)

Gennemgangen 29/11 fandt 34 artikler uden én kilde, tre forældede menuer og ca. 60
sætninger, der var for sikre ("most researchers agree", "will never", "always").
Derfor gælder for hver ny artikel:

1. **Find kilderne FØR du skriver.** 2-4 officielle eller førstehåndskilder: firmaets
   egen hjælpeside (Apple, Google, Microsoft, OpenAI, Amazon), myndigheder (FTC, NCSC,
   NHS, GOV.UK, EU, WHO), universiteter, domstole. Ikke blogs, ikke salgssider.
2. **Åbn og læs hver kilde.** Et link, du ikke har læst, må ikke stå der. Kan siden ikke
   åbnes, så vælg en anden.
3. **Hver påstand, læseren kan handle på, skal kunne findes i en kilde:** menuer, priser,
   regler, sikkerhed, helbred, penge, jura. Kan den ikke, så skriv den om eller slet den.
4. **Menuer og knapper tjekkes mod firmaets hjælpeside SAMME DAG.** Aldrig efter
   hukommelsen. Skriv kun de trin, siden viser. Skriv ikke en menu, du ikke kan finde.
5. **Ingen for sikre påstande:** ikke "most researchers", "studies show", "experts say",
   "always", "never", "guaranteed". Navngiv kilden ("In 2023, the ... concluded"), eller
   skriv "often", "can", "may", hvis det er sandt.
6. **Regler og ret er forskellige fra land til land.** Sig det, og sig hvilket land
   kilden gælder.
7. Afslut artiklen sådan (mindst 2 links, rigtigt navn på siden):

```markdown
## Official sources

- [FTC (US): how to block unwanted calls](https://consumer.ftc.gov/articles/how-block-unwanted-calls)
- [Apple: manage unknown callers on iPhone](https://support.apple.com/en-us/111106)
```

Kan du ikke finde 2 gode kilder, så vælg et andet spørgsmål. En kørsel uden artikel er fin.

## 4c. Ét link ind

Tilføj ÉT naturligt link til den nye artikel i den ældre artikel, der passer bedst (kun en
halv eller hel sætning; ret intet andet i den, og lad dens datoer være). Ellers får nye
artikler ingen links, og Google har svært ved at finde dem.

## 4d. Kontrol

```bash
node scripts/check-article.mjs <slug>     # skal ende med "OK"
```

Scriptet kan ikke se, om en påstand er sand. Læs derfor artiklen igennem én gang til, sætning
for sætning, med kilderne åbne, før du går videre. Står der "SE SELV EFTER", så åbn siden.
Mangler billedet endnu, så kør kontrollen igen, når det er kommet.

## 5. Illustration

Tilføj artiklen i `scripts/illustrations.json` under `"articles"` med nøglen
`"NN"` (samme tal som `order`):

```json
"NN": { "slug": "<slug>", "motif": "<motiv på engelsk>" }
```

Motiv-regler (stilen er låst, kun motivet skifter): én tydelig genstand eller
mini-scene, roligt, ingen tekst/logoer/bogstaver. **KUN TING: ingen personer og ingen
hænder** (29/11: 7 billeder måtte laves om på grund af hænder, et Apple-logo og ting, der
voksede sammen). Højst tre ting i motivet. Stilen "objects" er nu standard
(en telefon med et rødt kryds, et brev med en lup, en kop te ved en tablet).
Skriv POSITIVT hvad der skal være, og slut med "objects only, plain screens" — "no people"
alene ignoreres af billed-AI'en. Motivet må gerne have luft nederst til
højre og øverst til venstre. Signaturen er to ens mærker (Jacob godkendte dem 2/12-2026):
"GentleAIGuide.com" nederst til højre og "AI-generated" øverst til venstre. De lægges
automatisk på, når sitet bygges (`scripts/signature.mjs`); skriv dem aldrig i motivet.

**Selve billedet tegnes af GitHub, ikke af dig.** Når grenen pushes (trin 6),
kører GitHub Actions-jobbet "Illustrate" (`.github/workflows/illustrate.yml`):
det finder artikler i `illustrations.json` uden PNG, kalder Cloudflare med
nøglen fra repoets Secrets, og committer billedet til samme gren. Pull
request'en opdateres af sig selv 1-3 minutter efter push.

Hvorfor sådan: sky-sessionens sikkerhedsfilter blokerer kald til Cloudflare
med nøgle, uanset tilladelsesregler (målt 9/9). GitHub Actions har ikke det
problem. Så: skriv motivet, push, og lad GitHub tegne. Kør IKKE
`npm run illustrate` selv i skyen.

Fejler jobbet (rødt under Actions): åbn kørslen og læs trinnet "Tjek
nøglerne (fingeraftryk)". Det viser længde og hash af `CF_API_TOKEN` og
`CF_ACCOUNT_ID` — aldrig værdierne. Et konto-id er 32 tegn; en nøgle er
længere. Har begge samme hash/længde, er nøglen sat ind i begge felter
(det var fejlen 9/9: Cloudflare svarede 404 "could not route"). Løsning: Jacob
retter Secret'en under Settings → Secrets and variables → Actions. 401 fra
Cloudflare = forkert nøgle; 429 = kvote brugt, prøv om lidt.

**Dør jobbet på under 10 sekunder uden logs** (rødt kryds, "Total duration
5s"), er det ikke koden. Læs annotationen på kørslen: står der "recent
account payments have failed or your spending limit needs to be increased",
har GitHub lukket for Actions på hele kontoen (gratis minutter brugt op —
skete 15/9). Så: prøv IKKE igen, skriv det med ordene "GitHub Actions er
spærret af betalingsgrænsen" i pull request-teksten, og gå videre uden
billede. Jacob kan starte jobbet igen med "Re-run jobs", når det er løst.

Efter push: vent 3 minutter, `git pull` på grenen, og se om
`public/images/articles/NN-<slug>.png` er kommet. Er den: hent den og SE på
den (Read). Er der bogstaver/tal/logo i den, slet filen, commit, push — så
tegner jobbet igen (højst 3 gange). Kommer der intet billede efter 5 minutter:
skriv det i pull request-teksten (Jacob kan starte jobbet manuelt under
Actions → Illustrate → Run workflow) og fortsæt.

**OBLIGATORISK billedtjek — spring det ALDRIG over.** Når billedet er
kommet fra GitHub-jobbet, åbn PNG-filen med Read-værktøjet og SE på den.
Billed-AI'en sætter ofte vrøvle-tekst ind ("SELAI VIDEO" stod på en skærm i
den første kørsel 9/9, og Jacob så det før robotten gjorde). Er der bogstaver,
tal, ord, et logo eller noget der ligner skrift — hvor som helst i billedet —
slet filen, commit, push, og lad jobbet tegne igen. (PNG-filen på
grenen skal være helt UDEN tekst. Signaturen ses først på preview-siden, og der er den rigtig.)

Tjek også hver af disse, og tegn om ved ét nej:
- Ingen hænder, fingre, ansigter eller dele af personer.
- Ingen mærkelogoer (fx et æble på en computer).
- Ting hænger rigtigt sammen: intet svæver, intet er vokset sammen, intet er dobbelt.
- Motivet passer til artiklen, og intet vigtigt er skåret af i 16:10-udsnittet.

Højst 3 forsøg. Er der stadig fejl, så skriv præcis hvad i pull request-teksten. Skriv altid, at billedet er tjekket, og hvad det forestiller.

## 6. Byg, gren, pull request

```bash
npm run build            # skal ende med 0 fejl
grep -c "<loc>" dist/sitemap-0.xml          # ét mere end før
ls dist/guides/<slug>/index.html            # findes

git checkout -b draft/<slug>
git add src/content/guides/<slug>.md src/content/guides/<artiklen med linket>.md scripts/illustrations.json docs/used-questions.json
git add public/images/articles/NN-<slug>.png   # kun hvis billedet blev lavet
git commit -F /tmp/msg.txt   # engelsk: hvilket spørgsmål, hvilken kategori, hvorfor
git push -u origin draft/<slug>
```

Opret pull request'en mod `main` — med `gh` hvis det findes, ellers via
GitHubs API med GITHUB_TOKEN (`POST /repos/jacobolsenjso-cloud/gentleaiguide/pulls`).
Titel: `New article: <titel>`. Tekst (engelsk er fint på GitHub, men skriv
den til Jacob på dansk):

> **Ny artikel til godkendelse**
> Kategori: <kategori> · Søgning: "<spørgsmål>" · <ord> ord · Illustration: ja/nej (tjekket: tekst, hænder, logoer, sammenhæng)
> Kilder læst i dag: <navn + link for hver>
> Det, jeg er mindst sikker på: <1-2 sætninger, eller "intet">
> Kontrol: `check-article` OK · link ind fra: <artikel>
>
> Læs den her (Cloudflare bygger preview på 1-3 min):
> https://<alias>.gentleaiguide.pages.dev/guides/<slug>/
>
> Tryk **Merge pull request** for at udgive. Tryk **Close** for at droppe den.
> Rettelser: skriv dem som kommentar her, så retter robotten næste gang.

**Preview-adressen — regn den rigtigt ud.** Cloudflare laver grennavnet om
til et alias: `/` bliver `-`, og aliasset **klippes til de første 28 tegn**
(en bindestreg til sidst fjernes). `draft/responsible-for-ai-mistakes` blev
derfor `draft-responsible-for-ai-mis` — ikke det fulde navn (linket i PR #2
var dødt af den grund, 15/9). Regn det ud sådan:

```bash
alias=$(echo "draft-<slug>" | cut -c1-28 | sed 's/-$//')
echo "https://$alias.gentleaiguide.pages.dev/guides/<slug>/"
```

Er slug'en kort (alias under 28 tegn), er det bare `draft-<slug>`. Cloudflares
bot skriver desuden "Branch Preview URL" som kommentar på pull request'en
1-3 minutter efter push — stemmer den ikke med din udregning, er bot'ens
adresse facit. Tjek adressen med curl, hvis du kan.

## 7. Giv Jacob besked

GitHub mailer ham automatisk om pull request'en. Afslut alligevel med en kort
dansk besked (SendUserMessage) med titel, link til pull request'en og
preview-linket. Så stop. Vent ikke.

## 8. Kommentarer på en åben pull request

Er der ved næste kørsel en åben pull request MED en kommentar fra Jacob:
ret præcis det, han beder om, på samme gren, commit, push (pull request'en
opdateres selv), svar kort i en kommentar, og skriv ingen ny artikel den dag.

## 9. Det du ikke gør

- Ikke ændre design, layout, andre artikler (undtagen det ene link i 4c) eller `src\site.ts`.
- Ikke slå AdSense, analytics eller andre scripts til.
- Ikke pushe til `main`. Ikke merge selv. Ikke skrive mere end én artikel.
- Ikke skrive om noget, du ikke kan svare ærligt på.
