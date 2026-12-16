# MacroFriendly

App per la dispensa di casa con i valori nutrizionali della marca esatta e porzioni reali. Fresca e "food", con un tocco sportivo: il verde salvia del mercato, il blu petrolio dell'allenamento, la menta come dettaglio. Le tre macro hanno colori fissi che non si usano per nient'altro.

## Principi

1. **Le macro si riconoscono a colpo d'occhio.** Carboidrati rosso pomodoro, proteine rosa, grassi giallo-arancio, in ogni schermata e in ogni grafico. Sono sempre accompagnati da etichetta (C, P, G) e valore scritto: il colore aiuta, non basta da solo.
2. **Il cibo prima del marchio.** Ogni prodotto si presenta con l'icona della sua categoria ("prodotto tipo": qualsiasi pasta mostra la pasta), su un riquadro pastello. Niente loghi delle marche.
3. **Numeri chiari.** Quantità e grammi in cifre tabellari (larghe uguali), così restano allineati in colonna. Porzioni intere quando il prodotto lo richiede: "3 vasetti", mai "2,6 vasetti".
4. **Calmo e leggibile.** Fondi chiari leggermente verdi, molto spazio, angoli morbidi. Contrasto WCAG AA in tema chiaro e scuro.

## Colori

| Ruolo | Token | Chiaro | Scuro | Uso |
|---|---|---|---|---|
| Primario, salvia | `primary` | #507A27 | #A5CC86 | bottoni principali, link, indicatore attivo |
| Secondario, petrolio | `secondary` | #2E5B72 | #173B4C | card della banda In evidenza, riquadro Rimasti |
| Accento, menta | `accent` | #9BEAD2 | #77D2B8 | badge Verificato, stati positivi |
| Fondo | `background` | #F6F7F2 | #0F130E | fondo schermata |
| Superficie | `surface` | #FFFFFF | #1A1F17 | card, liste |
| Testo | `text` / `text-muted` | #171C14 / #5B6356 | #EEF2EA / #A6AEA0 | testo principale e secondario |

Ogni colore ha una scala di 10 sfumature (`sage-50` … `sage-900`, `petrol-*`, `mint-*`, `neutral-*`, `carbs-*`, `protein-*`, `fat-*`), calcolate in OKLCH con passi di luminosità uniformi. Nei componenti si usano i token semantici; le scale servono per casi nuovi.

Regole:
- Testo bianco solo su `primary` (chiaro) e `secondary`. Su `accent` il testo è `on-accent`.
- `secondary` e `accent` non entrano mai nei grafici delle macro.
- `error` (#B42318) è rosso come i carboidrati: va sempre con icona e messaggio e mai accanto a un grafico delle macro.

## Macro

| Macro | Barre | Testo a colori | Etichetta |
|---|---|---|---|
| Carboidrati | `macro-carbs` #E03C31 / #FD6E5E | `macro-carbs-text` #C02B23 / #FFA194 | C |
| Proteine | `macro-protein` #EC5FA4 / #ED71AB | `macro-protein-text` #B13375 / #FD9AC5 | P |
| Grassi | `macro-fat` #F5A524 / #EEB05D | `macro-fat-text` #92600A / #EEB05D | G |

Sempre in quest'ordine: C, P, G. La barra impilata mostra la quota di energia (carboidrati e proteine × 4 kcal, grassi × 9 kcal). Rosso e rosa restano distinguibili anche con deuteranopia e protanopia perché hanno luminosità molto diverse. Mai testo sopra le barre.

## Tipografia

- **Plus Jakarta Sans** (`display`): titoli, nomi di prodotto nelle card, numeri grandi. Pesi 700–800.
- **Inter** (`text`): testi, liste, etichette. Pesi 400–600, cifre tabellari.

Entrambe da Google Fonts. In Expo: pacchetti `@expo-google-fonts/plus-jakarta-sans` e `@expo-google-fonts/inter`, caricati all'avvio con `useFonts` di `expo-font` (`mobile/src/theme/useAppFonts.ts`); `textStyle()` sceglie il file giusto per famiglia e peso. Dimensione minima 11 px (`micro`), solo per le legende.

## Spaziature, angoli e tocco

Scala su base 4: `space-xs` 4, `space-sm` 8, `space-md` 12, `space-lg` 16, `space-xl` 24, `space-2xl` 32, `space-3xl` 48. Margine laterale delle schermate `space-xl`. Angoli: `radius-md` 12 per icone in lista, `radius-lg` 20 per card, `radius-pill` per bottoni, chip e barre. Ogni area toccabile è almeno `touch-min` (44 pt, 48 dp su Android).

## Schermate

- **Home.** In alto titolo "La tua dispensa" e bottone rotondo Aggiungi (`primary`). Poi la banda **In evidenza**: card `secondary` larghe 300 pt, una alla volta con la successiva che si intravede; si scorre con il dito o con le frecce, i puntini indicano la posizione. Sotto, **Tutto in dispensa**: righe con icona di categoria, nome, marca e quantità rimasta. Toccando una card o una riga si apre la pagina dei valori.
- **Valori nutrizionali.** Bottone Indietro, icona e nome, chip (categoria, posizione, fonte, Verificato), riquadro Rimasti, interruttore "Per 100 g / Per porzione", calorie grandi, barra impilata, una riga per macro, poi fibre, zuccheri e sale.

## Icone

- Categorie di prodotto: illustrazioni a colori (candidata: Microsoft Fluent Emoji, licenza da verificare) oppure icone a linea con tratto `category-tile-ink` su riquadro pastello. Da decidere.
- Interfaccia: icone a linea, tratto 2, angoli arrotondati: Lucide (`lucide-react-native`, licenza ISC). Mai emoji come icone dell'interfaccia.

## Voce

Italiano semplice e diretto, seconda persona: "La tua dispensa", "Rimasti", "Aggiungi". Unità sempre scritte (g, ml, pezzi, vasetti). Numeri con la virgola decimale italiana.
