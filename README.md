# Generátor promptů pro Gemini Notebook · Immersive Audio (pro učitele)

Jednoduchá webová aplikace v češtině, která učitelům pomáhá připravit co nejlepší zadání (**Custom prompt**) pro novou funkci **Immersive (beta)** v části **Audio Overview** ve **Studiu Gemini Notebooku**.

## Co aplikace umí
- **24 hotových scénářů pro výuku** (výklad nového učiva, opakování před testem, maturita, ranní zpravodajství, dokument, debata, soudní proces, rozhovor s osobností, literární klub, laboratorní pokus, únikovka, cizojazyčný poslech s CEFR, doučování, etické dilema aj.) + **vlastní uložené šablony učitele** (v `localStorage`).
- **14 didaktických cílů** s automatickým doporučením nastavení pro všech **6 štítků `Try out`** (`Music`, `Speed`, `Voice`, `Format`, `Hosts`, `Tone`).
- **Dvojitý výstup promptu:** anglická verze (doporučená ke zkopírování pro spolehlivější řízení režie, hudby, tónu a tempa) a česká verze (pro snadnou kontrolu).
- **Rychlé úpravy jedním klikem** i vlastní textová oprava, když se učiteli něco nezdá.
- **Tahák v jednom kopírovatelném bloku** pro ruční nastavení štítků v Gemini Notebooku + **checklist před generováním**.
- **Pokročilé nastavení:** přízvuk / varianta jazyka, vyváženost řeči mluvčích, konkrétní žánr hudby a SFX, doslovné citace, hlavní zdroj, vlastní osnova kapitol pro delší pořady (20–40 min) a šetrný režim pro žáky se SVP / ADHD.

## Použití
Projekt je čistě statický (`index.html`, `styles.css`, `data.js`, `app.js`). Stačí otevřít `index.html` v prohlížeči nebo zapnout **GitHub Pages** pro větev `main`.

Žádná data se nikam neodesílají – vše běží lokálně v prohlížeči.
