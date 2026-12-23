# MacroFriendly – Roadmap e avanzamento

Ultimo aggiornamento: 23 dicembre 2026

Questo file dice **cosa stiamo costruendo**, **come abbiamo deciso di farlo**, **cosa è fatto** e **cosa manca**. Il lavoro è diviso nelle stesse milestone usate su GitHub ([milestone](https://github.com/macrofriendly/macrofriendly/milestones), [board](https://github.com/orgs/macrofriendly/projects)).

Le specifiche complete restano in `Dispensa-AI-specifiche.md`: questo file è il diario di bordo, le specifiche sono il progetto.

## Come si aggiorna

Il file si aggiorna **nella stessa PR** che chiude un pezzo di lavoro o che porta una decisione:
1. spunta i sottostep finiti (`- [x]`) e aggiungi il numero della PR;
2. se hai preso una decisione, aggiungi una riga al [Registro delle decisioni](#registro-delle-decisioni) e, se cambia le specifiche, aggiorna anche quelle;
3. aggiorna la tabella [Stato a colpo d'occhio](#stato-a-colpo-docchio) e la data in alto.

Il template delle PR ha una casella apposta che lo ricorda.

Legenda: ✅ fatta · 🚧 in corso · ⬜ da fare

---

## Cosa stiamo costruendo

**MacroFriendly** (nome di lavoro iniziale "Dispensa AI", dominio macrofriendlyapp.com) è un'app iOS + Android per tenere la dispensa di casa con:
- i valori nutrizionali della **marca esatta** (da Open Food Facts, correggibili a mano);
- le **porzioni reali** (fette, vasetti, pezzi interi: niente "un terzo di fetta");
- un **connettore MCP** che permette a Claude, ChatGPT e Gemini di leggere la dispensa, proporre pasti con porzioni intere (insieme ai target macro di PrecisionFit) e scalare le scorte quando l'utente conferma.

Percorso di rilascio: demo locale sul Mac → beta personale (TestFlight, test chiuso Android) → pubblicazione gratuita sugli store. Lingue: italiano e inglese.

## Come lo costruiamo

| Pezzo | Scelta |
|---|---|
| App mobile | Expo (React Native) + TypeScript, development build (non Expo Go) |
| Database e login | Supabase: Postgres, Auth, Row Level Security, Edge Functions |
| Connettore AI | Server MCP in TypeScript con OAuth (hosting da decidere: Supabase Edge Functions o Cloudflare Workers) |
| Scanner | expo-camera, prima della beta |
| Traduzioni | i18next |
| Build e store | EAS Build / EAS Submit |
| Repo | GitHub pubblico `macrofriendly/macrofriendly`, AGPL-3.0 + CLA, CI su ogni PR |

Le decisioni importanti, con data e motivo, sono nel [Registro delle decisioni](#registro-delle-decisioni) in fondo.

---

## Stato a colpo d'occhio

| Milestone | Stato | Issue |
|---|---|---|
| [0 · Setup GitHub](#0--setup-github) | ✅ fatta | 1/1 chiuse |
| [1 · Supabase](#1--supabase) | ✅ fatta | 4/4 chiuse |
| [2 · Design system](#2--design-system) | ✅ fatta | 2/2 chiuse |
| [3 · Local demo app](#3--local-demo-app) | 🚧 in corso | 4/8 chiuse |
| [4 · MCP server](#4--mcp-server) | ⬜ da fare | 0/3 |
| [5 · Store accounts](#5--store-accounts) | ⬜ da fare | 0/3 |
| [6 · Beta](#6--beta) | ⬜ da fare | 0/5 |
| [7 · Release](#7--release) | ⬜ da fare | 0/2 |

**Prossimo passo:** i client OAuth Google (issue #38).

---

## 0 · Setup GitHub

✅ **Fatta l'11/12/2026**

**La milestone è finita quando:** il repo ha licenza, file della community, CLA, protezione di `main` e una CI che blocca le PR con errori; tutte le issue della milestone sono chiuse.

- [x] **Repository e segreti** – repo pubblico con licenza AGPL-3.0, `.gitignore` che esclude `.env` e `node_modules`, `.env.example`.
  *Fatto quando:* `git check-ignore .env` stampa la regola che lo esclude.
- [x] **File della community** – README, CONTRIBUTING, codice di condotta (PR #1).
  *Fatto quando:* GitHub li mostra nella scheda "Community standards".
- [x] **CLA** – CLA Assistant di SAP con testo in un Gist (PR #2, #3).
  *Fatto quando:* su una PR di prova compare il controllo `license/cla`.
- [x] **Template per issue e PR** (PR #4).
  *Fatto quando:* "New issue" propone i moduli e una nuova PR si apre con il template.
- [x] **Protezione di `main`** – ruleset "main protection": niente push diretti, PR obbligatoria, controlli obbligatori.
  *Fatto quando:* un push diretto su `main` viene rifiutato.
- [x] **Board GitHub Projects** "MacroFriendly roadmap" con milestone e issue.
  *Fatto quando:* ogni issue è sulla board, e chiudendola la card va in Done.
- [x] **Prima GitHub Action**: lint (ESLint) e typecheck (TypeScript) su ogni PR e su `main` (PR #32, issue #5).
  *Fatto quando:* "Lint and typecheck" compare come **Required** sulle PR.
- [ ] **Chiudere la milestone su GitHub.**
  *Fatto quando:* la milestone compare tra le "Closed".

## 1 · Supabase

✅ **Fatta l'11/12/2026** (manca solo la chiusura su GitHub)

**La milestone è finita quando:** esiste il progetto online in UE, lo schema con RLS è nel repo come migrazioni con test che passano, funzionano login email/password e Google sul progetto online, e un utente può eliminare il proprio account con tutti i dati.

- [x] **Progetto Supabase** `macrofriendly-dev` in UE, CLI installata e repo collegato (PR #33, issue #6).
  *Fatto quando:* `supabase start` avvia lo stack locale e `supabase link` punta al progetto online.
- [x] **Schema e Row Level Security** – tabelle `products`, `portion_units`, `stock_items`, `consumption_log` con RLS e 10 test pgTAP (PR #34, issue #7).
  *Fatto quando:* `supabase test db` passa e le migrazioni sono applicate online.
- [x] **Login email e password**, in locale e online (PR #35, correzione PR #36).
  *Fatto quando:* registrazione, conferma email e login via API restituiscono un token, e con quel token si vedono solo i propri dati.
- [x] **Login Google** con client OAuth Web, in locale e online (PR #37, issue #8).
  *Fatto quando:* il login dal browser crea un utente con provider "google" in *Authentication → Users*.
- [x] **Eliminazione account** – Edge Function `delete-account` (PR #39, issue #9), pubblicata sul progetto online.
  *Fatto quando:* con il token dell'utente risponde `{"deleted":true}` e l'utente sparisce con tutti i suoi dati; senza token risponde con un errore. In *Edge Functions* online compare `delete-account`.
- [ ] **Chiudere la milestone su GitHub.**
  *Fatto quando:* la milestone compare tra le "Closed".

**Lasciato per dopo (già assegnato ad altre milestone):**
- client OAuth Google per iOS e Android → milestone 3 (issue #38);
- SMTP esterno per le email di auth → milestone 6;
- revoca dei token Apple quando si elimina l'account → milestone 6, insieme a Sign in with Apple.

**Facoltativo, consigliato:** una GitHub Action che esegue i test pgTAP (`supabase test db`) su ogni PR che tocca `supabase/`.

## 2 · Design system

✅ **Fatta**

**La milestone è finita quando:** stile visivo e componenti di base sono definiti, scritti nel repo e visibili in una schermata di prova, in tema chiaro e scuro; le issue #10 e #11 sono chiuse.

- [x] **Stile visivo** – colori, tipografia, spaziature, tema chiaro e scuro (issue #10): token in `mobile/src/theme/tokens.json`, file tipizzati in `mobile/src/theme/*.ts`, riferimento in `docs/DESIGN.md` (PR #40).
  *Fatto quando:* esiste un file di token (es. `mobile/src/theme/`) con colori, font e spaziature, e una pagina di riferimento (immagine o documento) li mostra.
- [x] **Componenti di base** – bottone, campo di testo, card, elemento di lista (issue #11): in `mobile/src/components/`, visibili nella schermata di prova `/components` (bottone "Vedi componenti" in home, solo in sviluppo; PR #43).
  *Fatto quando:* ogni componente usa solo i token del tema, funziona in chiaro e scuro, e compare in una schermata di prova dell'app.

Nota: i componenti vivono dentro l'app Expo, quindi il secondo sottostep richiede di aver fatto almeno "Creare l'app Expo" della milestone 3.

## 3 · Local demo app

🚧 **In corso**

**La milestone è finita quando:** sul simulatore iOS e sull'emulatore Android si può fare login (email e Google), aggiungere un prodotto da EAN, gestirlo in dispensa con le quattro modalità di quantità, correggerne i valori ed eliminare l'account; lint e typecheck passano in CI; tutte le issue della milestone sono chiuse.

- [x] **Creare l'app Expo** con TypeScript, ESLint e struttura delle cartelle (issue #12): app in `mobile/` con Expo Router e development build; come preparare il Mac in [`docs/AMBIENTE.md`](AMBIENTE.md) (PR #42).
  *Fatto quando:* l'app parte come development build sul simulatore iOS e sull'emulatore Android, e la CI esegue lint e typecheck sul suo codice.
- [x] **Traduzioni IT/EN** con i18next (issue #13): testi in `mobile/src/i18n/locales/` (PR #45).
  *Fatto quando:* cambiando la lingua del dispositivo i testi cambiano, e nessun testo visibile è scritto direttamente nei componenti.
- [ ] **Client OAuth Google per iOS e Android** (issue #38).
  *Fatto quando:* i client esistono in Google Cloud e i loro ID sono in `auth.external.google`, con il client Web per primo.
- [ ] **Schermate di login** email/password e Google (issue #14).
  *Fatto quando:* registrazione, login e logout funzionano su iOS e Android, e la sessione resta dopo il riavvio dell'app.
  Il login con email e password è fatto (PR #47); il login Google aspetta i client OAuth (issue #38).
- [x] **EAN a mano e Open Food Facts** – bottone fotocamera visibile ma inattivo (issue #15, PR #54).
  *Fatto quando:* inserendo un EAN vero compaiono nome, marca e macro per 100 g, e il prodotto viene salvato come copia dell'utente; un EAN inesistente mostra un messaggio chiaro.
- [ ] **Dispensa con quattro modalità di quantità** – confezioni/pezzi, grammi residui, porzioni intere, freschi con valori CREA (issue #16).
  *Fatto quando:* per ogni modalità si può aggiungere, modificare e consumare una scorta, e consumare porzioni "solo intere" non lascia frazioni.
- [ ] **Correzione manuale dei valori** (issue #17).
  *Fatto quando:* i valori corretti vengono salvati, il prodotto risulta "verificato" e le correzioni non toccano i dati di altri utenti.
- [x] **Eliminazione account dall'app** – bottone nelle impostazioni con conferma, che chiama `delete-account` (issue #18, PR #56).
  *Fatto quando:* dopo la conferma l'utente viene disconnesso, e in Supabase non restano né l'utente né i suoi dati.

## 4 · MCP server

⬜ **Da fare**

**La milestone è finita quando:** Claude, collegato al server MCP in locale con OAuth, legge la dispensa e la scala solo dopo conferma; le issue #19, #20 e #21 sono chiuse.

- [ ] **Decidere l'hosting**: Supabase Edge Functions o Cloudflare Workers.
  *Fatto quando:* la scelta è nel Registro delle decisioni e nelle specifiche.
- [ ] **Server MCP con gli strumenti della dispensa** – `leggi_dispensa`, `dettaglio_prodotto`, `cerca_prodotto`, `aggiungi_scorta`, `consuma` (issue #19).
  *Fatto quando:* ogni strumento ha un test, `consuma` scala la scorta e scrive nel `consumption_log` in un'unica operazione, e nessuno strumento vede dati di altri utenti.
  ⚠️ La descrizione della issue #19 cita ancora "log meal": va aggiornata, perché `registra_pasto` è stato eliminato.
- [ ] **OAuth per il server MCP** (issue #20).
  *Fatto quando:* l'utente autorizza l'assistente con il proprio account MacroFriendly e può revocare l'accesso.
- [ ] **Test in locale con Claude** (issue #21).
  *Fatto quando:* in una conversazione con Claude si legge la dispensa, si ottiene un piano con porzioni intere e, dopo conferma, la dispensa viene scalata.

## 5 · Store accounts

⬜ **Da fare**

**La milestone è finita quando:** gli account sviluppatore Apple e Google sono attivi e la privacy policy è pubblicata; le issue #22, #23 e #24 sono chiuse.

- [ ] **Account Apple Developer** (99 $/anno) (issue #22).
  *Fatto quando:* l'account è attivo e si può creare un'app in App Store Connect.
- [ ] **Account Google Play Console** (25 $ una tantum) (issue #23).
  *Fatto quando:* l'account è verificato e si può creare un'app in Play Console.
- [ ] **Privacy policy GDPR** pubblicata su macrofriendlyapp.com (issue #24).
  *Fatto quando:* la pagina è online in italiano e inglese e descrive dati raccolti, finalità, conservazione ed eliminazione dell'account.

## 6 · Beta

⬜ **Da fare**

**La milestone è finita quando:** l'app con scanner e Sign in with Apple è in TestFlight e ha completato il test chiuso Android; il connettore è stato provato con ChatGPT e Gemini; tutte le issue della milestone sono chiuse.

- [ ] **Scanner con expo-camera** (issue #25).
  *Fatto quando:* inquadrando un codice a barre si apre lo stesso flusso dell'EAN a mano, su iPhone e Android veri.
- [ ] **Sign in with Apple**, con revoca dei token quando si elimina l'account (issue #26).
  *Fatto quando:* il login con Apple funziona su iPhone, e `delete-account` revoca anche il token Apple.
- [ ] **SMTP esterno** per le email di Supabase Auth.
  *Fatto quando:* le email di conferma e di reset arrivano da un mittente del dominio macrofriendlyapp.com, senza i limiti dell'SMTP predefinito.
- [ ] **TestFlight** con tester interni (issue #27).
  *Fatto quando:* una build EAS è installabile da TestFlight.
- [ ] **Test chiuso Android**: almeno 12 tester per 14 giorni consecutivi (issue #28).
  *Fatto quando:* Play Console permette di richiedere l'accesso alla produzione.
- [ ] **Test del connettore con ChatGPT e Gemini** (issue #29).
  *Fatto quando:* per ciascuno è scritto cosa funziona e cosa no (es. limite di sola lettura su ChatGPT).

## 7 · Release

⬜ **Da fare**

**La milestone è finita quando:** l'app è scaricabile gratis da App Store e Google Play; le issue #30 e #31 sono chiuse.

- [ ] **Schede degli store in italiano e inglese** – screenshot, descrizioni, moduli privacy (issue #30).
  *Fatto quando:* le schede sono complete e accettate da entrambi gli store.
- [ ] **Stato di trader UE (DSA) e attribuzione Open Food Facts** (ODbL) nell'app e nella scheda (issue #31).
  *Fatto quando:* lo stato di trader è dichiarato in entrambi gli store e l'attribuzione è visibile nell'app.
- [ ] **Pubblicazione**.
  *Fatto quando:* l'app supera la revisione ed è scaricabile da tutti.

---

## Registro delle decisioni

Le decisioni più recenti in alto. Se una decisione cambia le specifiche, va aggiornato anche `Dispensa-AI-specifiche.md`.

| Data | Decisione | Perché |
|---|---|---|
| 23/12/2026 | Dopo l'eliminazione dell'account la sessione si chiude con `signOut({ scope: "local" })`; se `delete-account` risponde con un errore, l'app esce solo se Supabase Auth conferma che l'utente non esiste più (`user_not_found`) | La sessione locale si chiude anche offline o se l'utente non esiste più; un'eliminazione fallita non disconnette e non sembra riuscita |
| 23/12/2026 | Ricerca per EAN con l'API v2 di Open Food Facts chiamata direttamente dall'app; EAN normalizzato e controllato con la cifra di controllo; salvataggio solo con "Salva prodotto", senza mai sovrascrivere una riga esistente; i prodotti incompleti si completano a mano prima di salvare, senza zeri inventati; un prodotto salvato per sbaglio si può eliminare | La v2 dà i campi che servono, mentre lo schema della v3.6 può cambiare spesso; senza un server di mezzo c'è meno da mantenere; così le correzioni dell'utente restano e i valori non sono falsati |
| 23/12/2026 | Il link di conferma email apre l'app su `macrofriendly://sign-in`, con il flusso PKCE | Nessun token nell'URL, nessuna nuova route né dipendenza |
| 22/12/2026 | Schermate di login: email e password subito; il bottone Google resta nascosto finché non è impostato `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (su iOS serve anche l'ID client iOS) | Il login Google richiede i client OAuth iOS e Android (#38) |
| 22/12/2026 | Sessione salvata con AsyncStorage e schermate protette con `Stack.Protected`; variabili dell'app in `mobile/.env`; `mobile/app.config.ts` aggiunge il plugin Google Sign-In | È il metodo della guida Supabase; Expo legge `.env` solo dalla cartella dell'app e `app.json` non legge variabili |
| 17/12/2026 | Traduzioni con `i18next` + `react-i18next` + `expo-localization`: lingua presa dal dispositivo, inglese se non è né italiano né inglese; testi in `mobile/src/i18n/locales/{it,en}.json` con chiavi tipizzate su `en.json`; per ora nessun selettore di lingua nell'app | Nessun testo scritto nei componenti e chiavi sbagliate bloccate dal typecheck; `expo-localization` è nativo, serve una nuova development build |
| 16/12/2026 | Font Plus Jakarta Sans e Inter caricati all'avvio con `useFonts` (non con il plugin `expo-font`); icone dell'interfaccia con Lucide (`lucide-react-native` + `react-native-svg`), importate una per una | Stessi nomi di font su iOS e Android senza ricompilare; l'import singolo evita di mettere nel bundle tutte le ~1.700 icone |
| 16/12/2026 | Componenti di base in `mobile/src/components/`, colori presi con l'hook `useTheme()`; per ora testi con il font di sistema, Plus Jakarta Sans e Inter si caricano in un passo successivo | Si evitano dipendenze nuove finché non servono; i componenti non cambiano quando arrivano i font |
| 16/12/2026 | App Expo in `mobile/`, collegata alla root con npm workspaces: un solo `package-lock.json`, lint e typecheck dalla root; `overrides` fissa `react` alla versione dell'SDK | Una sola installazione per CI e sviluppo; senza l'override npm installa due copie di React. L'override va aggiornato a ogni aggiornamento dell'SDK |
| 16/12/2026 | Navigazione con Expo Router (route come file in `mobile/src/app/`) | È il router predefinito di Expo e mantenuto insieme all'SDK |
| 16/12/2026 | Development build locali (`npx expo run:ios` / `run:android`), non Expo Go né EAS; `ios/` e `android/` generate e fuori da git | Servono moduli nativi (es. Google Sign-In) che Expo Go non ha; le build locali sono gratis. Sul Mac Intel si passa a EAS quando Xcode non sarà più supportato |
| 16/12/2026 | Bundle id e package Android `com.macrofriendlyapp`, schema URL `macrofriendly` | Identificativo univoco sugli store, non modificabile dopo la pubblicazione |
| 16/12/2026 | ESLint 10 senza `eslint-config-expo`, con solo `eslint-plugin-react-hooks` per `mobile/` | `eslint-config-expo` supporta al massimo ESLint 9 |
| 16/12/2026 | Emulatore Android con Android 15 (API 35), avviato dal Terminale | Su Mac Intel Android 37 non si avvia; dettagli in `docs/AMBIENTE.md` |
| 15/12/2026 | Tema in `mobile/src/theme/`: `tokens.json` è la fonte, i file `.ts` ne copiano i valori come numeri senza `px` e nomi in camelCase; le scale di colore (`sage-*` ecc.) restano solo nel JSON | React Native vuole numeri, non stringhe CSS; i componenti usano solo i token semantici |
| 11/12/2026 | Eliminazione account tramite Edge Function `delete-account` con `@supabase/server`; i dati si cancellano con `on delete cascade` | La cancellazione richiede la secret key, che non può stare nell'app; servirà anche per revocare i token Apple |
| 11/12/2026 | Client OAuth Google per iOS e Android rimandati alla milestone 3 (#38) | Servono il bundle id e l'impronta del certificato di firma, che arrivano con l'app |
| 11/12/2026 | Login Google su mobile con pannello nativo (`@react-native-google-signin/google-signin`) e `signInWithIdToken` | Metodo indicato dalla guida Supabase; funziona nella development build |
| 11/12/2026 | Le modifiche alla configurazione online passano dal repo: PR, merge, poi `supabase config push --remote`; se l'elenco mostra voci inattese si risponde No | `config.jsonc` resta la fonte di verità per locale e online |
| 11/12/2026 | Serve un SMTP esterno per le email di auth prima della beta | L'SMTP predefinito di Supabase ha limiti bassi e non è adatto agli utenti reali |
| 11/12/2026 | `registra_pasto` eliminato: `consuma` scala la dispensa e scrive nel log in un'unica operazione | I pasti li gestisce PrecisionFit |
| 11/12/2026 | Ogni prodotto è una copia per utente, anche quelli da Open Food Facts; `user_id` null solo per i dati CREA | Le correzioni restano personali |
| 11/12/2026 | Chiavi Supabase nuove: publishable nell'app, secret solo lato server; niente chiavi legacy anon/service_role | Le chiavi legacy vengono deprecate all'inizio del 2027 |
| 11/12/2026 | Progetto Supabase `macrofriendly-dev` in UE | GDPR |
| 11/12/2026 | Node 24 (LTS) con fnm; TypeScript 6.0 e ESLint 10 | TypeScript 7 non è ancora supportato da `typescript-eslint` |
| 11/12/2026 | CLA con CLA Assistant di SAP, testo adattato dall'Apache ICLA v2.2 | CLA Assistant Lite è stato archiviato a marzo 2026 |
| 11/12/2026 | Licenza AGPL-3.0 con CLA | Permette di distribuire sugli store con termini diversi e di cambiare licenza in futuro |
| — | Prima una demo locale sul Mac, gli account store dopo | Si sviluppa senza costi fino a quando serve la beta |

**Decisioni ancora aperte**
- Hosting del server MCP: Supabase Edge Functions o Cloudflare Workers (milestone 4).
- Quale servizio SMTP usare (milestone 6).
