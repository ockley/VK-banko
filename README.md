# DMJX Julebanko — Opråber på VK's bekendtgørelse (BEK nr 114)

En mobil-først (og storskærmsklar) julebanko-opråber, hvor hvert eneste opråb er bygget af ord fra **Bekendtgørelse om uddannelsen til professionsbachelor i visuel kommunikation (BEK nr 114 af 27/01/2023)**.

Bygget i ren **Vanilla JavaScript (native ES-moduler)** uden Vite, bundlere eller eksterne afhængigheder — lige til at lægge på GitHub Pages.

## Funktioner
- **Hurtig mobil-indtastning:** Tast 2 cifre i bunden (`08`, `46` osv.) eller 1 ciffer + `OK` — oplagt til fysiske bankobrikker.
- **Digital tromle:** Tryk `🎄 Træk tal` for at trække et tilfældigt af de resterende tal (`01–90`).
- **Korte rim & udråb (≤ 5 stavelser):** Prioriterer ægte enderim på tallets danske udtale (fx `49` *niogfyrre* → *Gennemføre!*) og undgår gentagelser globalt i hele spillet.
- **Striks BEK vs. § 5-fravigelse:**
  - **Striks BEK** (standard): 100 % ordrette ord fra BEK nr 114.
  - **§ 5-fravigelse**: Tillader kontrollerede bøjningslempelser (fx flertal → ental) og viser automatisk en note nedenunder.
- **Bankotavle (1–90), Manuel rettelse & Nyt spil:** Åbnes via `Tavle` på mobil og vises fast på desktop. Brug **`✎ Ret tal`** for at sætte/fjerne tal uden at råbe op, og **`Nyt spil`** (2-trins bekræftelse) for at starte forfra.

## Modulstruktur
- `index.html` & `styles.css` — Mobil-først layout + storskærmsvisning
- `js/app.js` — DOM-binding og UI-rendering
- `js/game-store.js` — Ren spil-tilstand (historik, global huskeliste, manuel rettelse, nyt spil)
- `js/storage.js` — `localStorage`-persistens
- `js/callout-engine.js` — Opråbs- og rimmotor (≤ 5 stavelser)
- `js/curated-gems.js` — Kuraterede BEK-guldkorn (nemt at redigere/udvide)
- `js/danish-numbers.js` — Danske talnavne, endelsesrim og stavelsestælling
- `data/bek114-model.js` — Kompakt browser-klar datamodel bygget fra `data/bek114-raw.txt`

## Kør lokalt
ES-moduler kræver HTTP (ikke `file://`):

```bash
npm run dev
```

Åbn `http://localhost:8080` i browseren.

## Udgiv på GitHub Pages (uden Vite/build)
1. Kør evt. `npm test` for at sikre, at alt er grønt.
2. Push mappen til et GitHub-repository (`git init`, `git add .`, `git commit`, `git push`).
3. Gå til **Settings → Pages → Build and deployment → Deploy from a branch** (`main` / `/ (root)`).
4. `.nojekyll` er allerede med, så GitHub Pages serverer alle filer direkte. Åbn linket i Chrome på Android og vælg evt. **Føj til startskærm**.

## Datamodel & test
```bash
npm run build:model
npm test
```
