# ImpaginaPrint — PRD
## Problema originale
"ho bisogno di un programma che mi permette di creare un pdf o un'immagine per stampare in formato A4, A3, 32x45cm, A5. Inserendo un'immagine e le dimensioni richieste nel formato richiesto" + fronte/retro con posizioni corrispondenti, crocini solo sul fronte.

## Architettura
- FastAPI `/api/generate` (Pillow + reportlab), senza DB/login
- React single page: controlli + anteprima SVG live (lib/layout.js = stesso algoritmo del backend)

## Implementato (2026-06)
- Formati A4/A3/32x45/A5, verticale/orizzontale, dimensioni in cm, copie (0=max), spaziatura, margini, riempi/adatta/deforma, blocco proporzioni, info DPI
- Fronte/retro: retro speculare (lato lungo) o capovolto (lato corto); crocini solo sul fronte
- Export PDF (2 pagine se fronte/retro), PNG/JPG 150/300/600 dpi (ZIP se fronte/retro)

## Iterazione 2 (2026-06)
- Più immagini per foglio, ognuna con copie e dimensione proprie (in fronte/retro: dimensione condivisa, retro dedicato per immagine)
- Impaginazione a righe con creazione automatica di più fogli, navigazione fogli in anteprima
- Rifila bordi (lato client, annullabile); pulsante "Foglio pieno"; crocini per singola immagine (solo fronte)

## Iterazione 3 (2026-06)
- Preset fototessera (CIE 35×45, Passaporto 35×45 e 35×40, Patente 35×45) per immagine e in fronte/retro, con popover "i" delle regole ICAO
- Formati rapidi: biglietto visita 85×55, cartolina 150×100, A6 148×105, invito 120×170, invito quadro 150×150, invito DL 210×99 (regole fototessera solo informative)

## Iterazione 4 (2026-06)
- Forma rotonda/ovale + contorno (solo fronte), croci di taglio interne, riempi/adatta/deforma per immagine, dimensioni sotto upload
- Biglietto bomboniera 9×2,5: immagine nella metà destra (fronte), testo auto-adattato nella metà destra (retro); font Edwardian/Snell/Alex Brush/Times (con alternative Google gratuite) + upload font utente; colore testo. Composizione lato client (canvas) inviata come PNG
- Formato foglio spostato nella prima scheda sotto il caricamento immagine
- Modelli salvati (IndexedDB nel browser: immagine, testi, stili, font personalizzati), testo fronte (accanto/sopra), grassetto/corsivo/allineamento
- Fix: testo retro sempre editor principale, testo fronte attivabile con interruttore; dimensioni diverse per immagine anche in fronte/retro
- Pulsante "Migliora immagine" (upscale fino a 3x, livelli auto, saturazione, nitidezza; annullabile); testo biglietti composto a 600 dpi e incorporato a 600 dpi nel PDF (hires)
- Editor immagine nel riquadro (ritaglio libero/come formato, luminosità/contrasto/saturazione, migliora, sfondo, rifila, originale) + "Fine" → mini anteprima foglio live nel riquadro; formato predefinito 10×15
- Formato predefinito immagini 9,5×13,5; esempio con 5 foto utente in /esempi/foto_9.5x13.5.pdf
- Editor solo opzionale (pulsante Modifica), foto caricata usata così com'è; pulsante "Salva" lavoro completo + sezione 5 "Lavori salvati" (IndexedDB v2 store works)
- Testi, forme (rettangolo/quadrato, ovale/cerchio) e colore sfondo per fronte e retro (lib/deco.js, DecoPanel), composti lato client a 600 dpi
- Colore linee di taglio (p.cut_color, anche contorni ovali), 4 colori rapidi + selettore
- Ordine scheda: caricamento → foglio → forma → misure → riempi/adatta/deforma → copie+foglio pieno → Formati rapidi (bomboniera + fototessera visibili, altri a scomparsa) → testi bomboniera → testi/forme/sfondo
- Editor visuale DecoStage: elementi spostabili col mouse/dito, angoli = ingrandimento proporzionale, lati = deformazione; slider rimossi; più testi/riquadri/cerchi con chip di selezione
- Rotazione elementi (maniglia + slider, snap 45°), angoli arrotondati riquadri, forma cuore
- Cancellazione elementi: X rossa sul selezionato, tasto Canc/Backspace, X sulle etichette, "Cancella tutto" per lato
- Ritaglio: modalità predefinita "Libero (lati indipendenti)", maniglie laterali sempre visibili anche su touch
- Editor immagine: ruota 90° sx/dx, specchia, capovolgi, raddrizza ±15° (zoom automatico senza angoli vuoti)
- Duplica elemento (testo/forma) con stesso stile; Annulla/Ripeti globale (header + Ctrl+Z/Ctrl+Y, raggruppamento 400ms, lib/useHistory.js)
- Foglio "Su misura" (sheet=custom, custom_w/custom_h 2–100 cm) al posto di 25×35; limite 160MP per PNG/JPG
- Barra strumenti in alto (Toolbar.jsx): formato foglio + su misura, orientamento, Fronte/Retro, Gomma, Annulla/Ripeti
- Gomma (EraserDialog.jsx): cancella/ripristina a pennello, dimensione, annulla tratto (Ctrl+Z), scelta immagine/lato, trasparente → bianco in stampa
- Formati rapidi spostati nella barra in alto (tendina FormatsMenu, applica a tutte le immagini e alle nuove finché attivo); rimossi dalle schede
- Layout v2: barra in alto a tendine (Formati rapidi, Margini, Taglio e retro, Strumenti, Annulla/Ripeti); formato foglio + orientamento sotto il caricamento della prima immagine; riquadro di caricamento mostra solo l'immagine; anteprima quadrata con zoom 50–400% (Ctrl+rotellina); strumenti Gomma, Matita, Pennarello, Evidenziatore, Ripristina (dall'originale)
- Layout v3: barra opzioni a sinistra (1/4, tutta altezza: formati rapidi, taglio e retro, strumenti, annulla/ripeti, schede immagine), anteprima a destra 3/4 con zoom, sotto barra misure+margini (MarginsBar) e barra esportazione; su smartphone anteprima fissa in alto (50vh)
- Caricamento multiplo dal riquadro Fronte (crea una scheda per immagine con la stessa misura); pulsante "Stessa misura per tutte le immagini"
- "Modifica tutte le immagini insieme" (linkAll, attivo di default): ogni comando di una scheda si applica a tutte, tranne le foto
- Smartphone: anteprima fissa in alto (40vh) con pulsante Riduci/Mostra, margini nelle opzioni a griglia, esportazione fissa in basso (useDesktop media query, nessun testid duplicato); PC invariato
- Schede immagine compatte in elenco (miniatura + Modifica, Ritaglia, Testo, Riquadro, Cerchio); il clic su un'opzione apre l'editor unificato (immagine + testo e forme nella stessa anteprima); la scheda selezionata si espande; misure in cm dell'immagine selezionata nella barra in basso accanto ai margini; formato foglio sotto l'elenco
- Riordino schede (trascina maniglia o frecce su/giù, annullabile), clic su un'immagine nell'anteprima grande per selezionarla (evidenziata), pizzica per zoom su smartphone
- Formato foglio (A4/A3/32×45/A5/Su misura + orientamento) spostato nella barra in basso a sinistra, prima delle misure immagine e dei margini (campi margini ridotti); tolto dalla colonna sinistra
- Biglietto bomboniera: testo adattato automaticamente con margine minimo 3 mm dalle linee di taglio (misura reale dei glifi), cursore "Dimensione testo" (20–100%, Auto)
- Frecce su/giù (±0,1 cm; ±0,5 per foglio su misura) su tutti i campi in cm (misure immagine, margini, spaziatura, foglio su misura)
- Installabile come app (PWA): manifest it, icone 192/512/maskable/apple-touch/favicon con logo CMYK, titolo ImpaginaPrint, service worker senza cache
- PC: strumenti in colonna a destra dell'anteprima (foglio, misure immagine, margini) senza scorrimento; in basso icona Salva + pulsante Genera con freccia opzioni (PDF/PNG/JPG, dpi). Smartphone: dock in basso con icone Foglio/Misure/Margini che aprono un pannello sopra l'anteprima, + Salva e Genera
- Smartphone: editor (modifica, ritaglio, testo, forme) a schermo intero al posto dell'anteprima provvisoria nella scheda, zoom 100–400% con pulsanti e due dita (anche spostamento con due dita)
- Gomma: cancella in bianco (predefinito) o trasparente; "Scarica PNG" scarica l'immagine con le parti trasparenti
- Testo scritto direttamente nel riquadro sull'anteprima (secondo tocco = scrivi; nuovo testo già in scrittura); nel pannello restano solo le opzioni di stile
- Riempi/Adatta/Deforma più visibili: avviso quando la foto ha quasi le proporzioni del riquadro, miniatura della scheda con forma e adattamento reali, zona vuota di "Adatta" in grigio chiaro nell'anteprima (non in stampa)
- Smartphone dock: Misure + Margini in un solo pulsante "Misure"; nuovo pulsante "Modifica" che apre l'editor dell'immagine selezionata
- Smartphone v2: barra in alto a icone quadrate (Formati, F/R, Taglio, Fronte/Retro, Annulla/Ripeti); anteprima ~80% schermo; dock in basso a icone (Immagini, Foglio, Misure, Modifica, Ritaglia, Testo, Riquadro, Cerchio, Cuore, Gomma, Salva, Genera); testi/forme modificati direttamente sopra la foto nel foglio (TileOverlay + DecoStage overlay), modifica/ritaglio immagine al posto dell'anteprima
- Contorno delle immagini rotonde/ovali facoltativo e spento di default (nessuna linea guida in anteprima se spento); interruttori con stato acceso azzurro
- Ingrandimento/riduzione proporzionale ±1 cm (sel-scale-up/down, senza deriva); forma e contorno non condivisi con "Modifica tutte insieme" → rotonde e squadrate nello stesso foglio
- Testo bomboniera centrato visivamente (orizzontale e verticale) nel riquadro destro; grassetto più marcato (contorno dello stesso colore, entro i 3 mm)
- Segni di taglio esterni che si incrociano all'angolo (dal bordo esterno fino a 2 mm oltre l'angolo), così dopo il primo taglio resta la linea dell'altro lato
- Scrittura nel riquadro: testo visibile (carattere, colore, stile, allineamento) con cursore che segue le lettere e gli a capo
- Dimensione testo regolabile per ogni testo/forma: − / cursore / + (20–150%, Auto = riempie il riquadro); biglietto bomboniera max 100% per i 3 mm

## Backlog
- P1: abbondanza (bleed); limite dimensione upload
- P2: preset (biglietti da visita, cartoline), sovrapposizione registro fronte/retro
