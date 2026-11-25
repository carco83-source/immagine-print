Crea un'app web chiamata **ImpaginaPrint** (tutta in italiano) per impaginare immagini da stampare e generare PDF o immagini (PNG/JPG) pronte per la stampa. Nessun login, nessun database sul server: lavori, modelli e caratteri personalizzati si salvano nel browser. Tema scuro "studio di stampa" (sfondo #0B0F17, pannelli #111827, accenti ciano #00A8E8, magenta #E6007E, giallo #FFD100, blu #2563EB, viola #9333EA), logo con 4 barre verticali colorate (ciano, magenta, giallo, bianco). Installabile su telefono come app (PWA, nome e icona ImpaginaPrint).

## 1. Foglio
- Formati: A4, A3, 32×45 cm, A5 e **Su misura** (larghezza e altezza del foglio in cm, da 2 a 100). Il file generato ha esattamente la misura scelta.
- Verticale / Orizzontale (non per Su misura).
- Margini superiore, inferiore, sinistro, destro e spaziatura tra immagini in cm, con pulsanti rapidi "0 / 0,5 / 1 cm".
- Tutti i campi numerici in cm hanno frecce ▲▼ (passo 0,1 cm; 0,5 cm per il foglio su misura).

## 2. Immagini
- Si possono caricare più immagini insieme (clic o trascina). Ogni immagine ha una scheda compatta (A, B, C…) con miniatura e pulsanti Modifica, Ritaglia, Testo, Riquadro, Cerchio, Sostituisci, Rimuovi.
- Per ogni immagine: **Forma** (Squadrata o Rotonda/Ovale, scelta prima delle misure; con rotonda opzione "Contorno (solo fronte)"), **larghezza e altezza in cm** (con blocco proporzioni), **Riempi / Adatta / Deforma** subito dopo le misure, **numero di copie** con "Foglio pieno". Avviso quando la foto ha quasi le stesse proporzioni del riquadro (le tre modalità sembrano uguali). La miniatura della scheda mostra forma e adattamento reali; nell'anteprima la parte vuota di "Adatta" è grigio chiaro (in stampa bianca).
- Misura iniziale 9,5 × 13,5 cm. Interruttore "Modifica tutte le immagini insieme" (attivo di default): ogni comando di una scheda si applica a tutte (tranne la foto). Se spento, pulsante "Stessa misura per tutte".
- Le schede si riordinano trascinandole (o con frecce su/giù): l'ordine delle schede è l'ordine sul foglio. Cliccando un'immagine nell'anteprima la si seleziona.
- Impaginazione automatica a righe, centrata; se le copie non entrano si creano automaticamente più fogli (navigazione tra fogli nell'anteprima). Indicazione DPI effettivi di ogni immagine.
- Al caricamento la foto resta com'è; solo uno sfondo a quadretti finti o trasparente viene sostituito con il bianco (annullabile).

## 3. Editor immagine (pulsante Modifica)
- Ritaglio con maniglie su 4 angoli e **4 lati indipendenti** ("Libero" di default, oppure "Come formato" con le proporzioni della misura di stampa).
- Ruota 90° sinistra/destra, Specchia, Capovolgi, **Raddrizza** ±15° (zoom automatico senza angoli vuoti).
- Luminosità, Contrasto, Saturazione; **Migliora** (ingrandimento fino a 3×, auto-livelli, colori, nitidezza; annullabile); Rimuovi sfondo a quadretti; **Rifila** (toglie bordi uniformi, es. screenshot); Originale; Fine.
- Strumenti (menu): **Gomma** (cancella in **bianco** di default, opzione **Trasparente (PNG)**, pulsante "Scarica PNG"), **Matita, Pennarello, Evidenziatore** con colori, **Ripristina** (dall'originale), dimensione pennello, annulla tratto (Ctrl+Z).

## 4. Testi, forme e sfondo (fronte e retro)
- Su ogni lato: colore di sfondo opzionale, e quanti elementi si vuole: **Testo, Riquadro (angoli arrotondati), Cerchio/Ovale, Cuore**.
- Si modificano direttamente sull'anteprima con mouse/dito: trascina per spostare, **angoli = ingrandimento proporzionale**, **lati = deforma**, maniglia di **rotazione** (aggancio a 0°/45°/90°), X rossa e tasto Canc per eliminare, Duplica, Cancella tutto.
- **Il testo si scrive direttamente nel riquadro** (nuovo testo subito in scrittura; secondo tocco su un elemento per scriverci). Nel pannello restano solo le opzioni: carattere, colore, grassetto, corsivo, allineamento sinistra/centro/destra, riempimento, opacità, bordo e suo colore. Il testo si adatta da solo alla misura del riquadro.
- Caratteri: Edwardian Script ITC, Snell Roundhand, Alex Brush, Times New Roman (se non installati usa Great Vibes, Pinyon Script, Alex Brush, Tinos) + caricamento dei propri file .ttf/.otf (salvati nel browser).

## 5. Formati rapidi (menu a tendina)
- **Biglietto bomboniera** 9 × 2,5 cm (attiva fronte/retro): sul fronte l'immagine va nello spazio di destra 4,5 × 2,5 cm (con Riempi/Adatta/Deforma); sul retro il testo va nello spazio di destra 4,5 × 2,5 cm, adattato automaticamente e **sempre ad almeno 3 mm dalle linee di taglio**, con cursore "Dimensione testo" (Auto–20%). Testo anche sul fronte opzionale (accanto o sopra l'immagine).
- **Fototessera CIE · Passaporto · Patente** 35 × 45 mm, con icona "i" che mostra le regole ICAO (solo indicative, non bloccano la generazione): foto recente max 6 mesi, sfondo chiaro uniforme, espressione neutra con occhi aperti, viso 70–80% dell'altezza, niente occhiali scuri e capo scoperto salvo motivi religiosi.
- Altri formati: Biglietto da visita 85×55, Cartolina 150×100, Cartolina A6 148×105, Invito 120×170, Invito quadro 150×150, Invito DL 210×99 mm, Misura libera. Il formato scelto si applica a tutte le immagini.

## 6. Fronte/retro e taglio
- Fronte/retro: ogni immagine ha il suo retro dedicato, che cade esattamente dietro il fronte; girata sul lato lungo (speculare) o sul lato corto (ruotato 180°). Il retro può essere solo testo/sfondo, senza foto. Immagini di misure diverse anche in fronte/retro.
- Segni di taglio **solo sul fronte**: crocini esterni a ogni immagine e **croci interne** dove le immagini si toccano (nere con alone bianco); colore delle linee di taglio a scelta; contorno per immagini rotonde.

## 7. Esportazione e salvataggio
- Pulsante **Genera** con freccia per opzioni: PDF (una pagina per foglio, retro come pagina successiva), PNG o JPG a 150/300/600 dpi (ZIP se più fogli o fronte/retro). Testi e grafiche dei biglietti sempre ad alta definizione (600 dpi nel PDF). Le parti trasparenti escono bianche.
- Icona **Salva lavoro** (nome, miniatura): lista "Lavori salvati" con Apri ed Elimina. **Modelli salvati** per i biglietti (immagine, testi, stili, font). Tutto nel browser (IndexedDB).
- **Annulla / Ripeti** di tutto il lavoro (pulsanti + Ctrl+Z / Ctrl+Y).

## 8. Disposizione
- **PC**: colonna sinistra (1/4) con barra strumenti in alto (Formati rapidi, Taglio e retro, Strumenti, Annulla/Ripeti) e le schede delle immagini; al centro anteprima grande con zoom 50–400% (pulsanti, Ctrl+rotellina); colonna destra con Foglio (formati + orientamento), misure in cm dell'immagine selezionata e margini, senza scorrimento; in fondo icona Salva + pulsante Genera.
- **Smartphone**: in alto icone quadrate (Formati, F/R, Taglio, Fronte/Retro, Annulla, Ripeti); anteprima che occupa circa l'80% dello schermo con zoom a due dita; in basso barra di icone quadrate (Immagini, Foglio, Misure, Modifica, Ritaglia, Testo, Riquadro, Cerchio, Cuore, Gomma, Salva, Genera). Testi e forme si modificano direttamente sopra la foto nel foglio, con una striscia bassa di opzioni e pulsante Fine; Modifica/Ritaglia aprono l'editor nello spazio dell'anteprima. Nessuna finestra o anteprima separata.

## Tecnica (suggerita)
React + FastAPI. Il server riceve le immagini e i parametri (foglio, margini, elementi con misure/copie/forma/adattamento, fronte/retro, taglio, formato, dpi) e genera il PDF con reportlab o PNG/JPG con Pillow (correzione orientamento EXIF). Testi, forme e biglietti vengono composti nel browser su canvas e inviati come immagini ad alta risoluzione. Anteprima in SVG con lo stesso algoritmo di impaginazione del server.
