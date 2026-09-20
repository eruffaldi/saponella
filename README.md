# Saponella

Platform arcade a schermata singola: sei una ranocchia che soffia bolle di sapone. Intrappola i nemici nelle
bolle, poi falle scoppiare (anche a catena, per moltiplicare i punti) prima che si liberino più arrabbiati.
Ventidue schemi disegnati a mano in ordine di difficoltà, sei tipi di nemici, bonus, sei power-up, scudo,
SBRIGATI! e una tempesta inseguitrice se te la prendi comoda. In più una modalità **CASUALE** con schemi
infiniti, alcuni a forma di lettera dell'alfabeto.

Output: **un solo file HTML** (`dist/saponella.html`, ~85 KiB), offline, apribile anche da `file://`.

## Come si gioca

| Azione | Tastiera | Touch |
|---|---|---|
| Muovi | ← → / A D | croce direzionale (metà sinistra/destra) |
| Salta | Z · Spazio · ↑ · W | SALTO |
| Bolla | X · Invio · J · Ctrl | BOLLA |
| Scudo | C · Shift · ↓ | SCUDO |
| Pausa / Audio | P · Esc / M | icone in alto a destra |

- Le piattaforme si attraversano dal basso; cadendo dal varco del pavimento si rientra dall'alto.
- Tieni premuto SALTO mentre cadi su una bolla per rimbalzarci sopra invece di romperla: si possono scalare
  più bolle di fila e arrivare dove le piattaforme non portano. Basta premere poco prima del contatto.
- Senza SALTO, toccare una bolla la fa scoppiare — anche di lato o da sotto.

### Scudo

Hai poche cariche: **2 per vita**, massimo 4, ripristinate all'inizio di ogni livello. Premendo SCUDO,
per 300 ms i nemici vicini vengono respinti, i semi in volo deviati e tu sei invulnerabile. Chi è stato
respinto non ferisce finché rotola via, così lo scudo non ti uccide appena finisce.

Il power-up **Scudo** aggiunge una carica e potenzia lo scudo: da lì in poi i nemici colpiti restano anche
**storditi per 2 secondi**, il tempo di imbottigliarli con calma. Si perde quando perdi una vita.
Le cariche rimaste sono i pallini nell'HUD: azzurri se normale, dorati se potenziato.
- Bolle con nemico che si toccano scoppiano insieme: ogni nemico vale 1000 × 2^(n−1).
### Fase d'ingresso

All'inizio di ogni schema i nemici **entrano dall'alto, si posano e restano fermi per due secondi e
mezzo**: non inseguono e non fanno male, ma si possono già imbottigliare. È la finestra per studiare lo
schema, piazzarsi e aprire con una cattura — come nell'originale.

### Ripiani e blocchi

I ripiani si attraversano dal basso e di lato: ci si sale saltandoci dentro. I **blocchi** sono invece
pieni in tutte le direzioni — fermano chi li tocca di lato e non si attraversano dal basso, ma ci si può
stare sopra e scavalcarli con un salto pieno. Agli estremi di un ripiano servono a tenere i camminatori
sul posto: rimbalzano avanti e indietro senza cadere, e diventano un ostacolo anche per te.

### Acqua

Ogni tanto una **bolla d'acqua** entra da un varco del pavimento e sale. Toccandola si rompe e libera un
**fiotto** che scorre sui ripiani e cade a cascata dai bordi: travolge i nemici, che lasciano un
**diamante**, e trascina anche te. Per liberarti dalla corrente basta **saltare**.

Attenzione al tempo: più il livello dura, più i nemici diventano veloci (fino a +50%) e più spesso
tentano di saltare da un ripiano all'altro — prima ancora che scatti SBRIGATI.

### Nemici

| Nemico | Comportamento | Punti |
|---|---|---|
| Molla | giocattolo a carica che cammina e ogni tanto salta | 500 |
| Svolazzo | vola in diagonale rimbalzando sui bordi | 700 |
| Saltarello | salta verso di te a intervalli | 1000 |
| Spruzzo | si ferma e sputa un seme quando sei allineato davanti a lui; una bolla ferma il seme | 800 |
| Gommolo | palla di gomma che rimbalza senza sosta e ti punta | 1200 |
| Spettro | attraversa le piattaforme e ti insegue; a tratti diventa incorporeo, e allora non ferisce ma non si cattura | 1500 |

### Modalità

- **CAMPAGNA**: 22 schemi disegnati a mano in un unico elenco, **dal più facile al più duro**, poi un
  giro nuovo con tutti i nemici arrabbiati. L'ordine non è scritto a mano: viene da una metrica
  (pericolosità dei nemici presenti + quanto lo schema è stretto), e un test verifica che l'elenco sia
  ordinato, così aggiungere uno schema lo colloca da sé.
  Si apre con **Scaffali** (quattro ripiani della stessa larghezza con **blocchi agli estremi**, doppio
  accesso sopra e sotto, un camminatore per ripiano) e si chiude con
  **Cattedrale** (22°, undici nemici); in mezzo gli altri due schemi più ampi, **Anello** e **Corona**.
  Sono tutti originali: l'impianto del genere, non il ricalco dei livelli di un gioco esistente.
  Qualche schema ha una **camera** che i soli salti non raggiungono: ci si entra guadagnando quota
  rimbalzando sulle bolle, come nell'originale. Da ogni camera si può sempre tornare indietro, e
  né il giocatore né i nemici ci compaiono dentro.
- **CASUALE**: schemi generati all'infinito da un seme estratto a inizio partita, in quattro famiglie
  (lettera dell'alfabeto, specchio, gradinata, arcipelago). I nemici nuovi si sbloccano man mano, e dallo
  schema 13 partono già arrabbiati. Ogni schema viene scartato se contiene un punto non raggiungibile.

Nel titolo, ← → scelgono la modalità e BOLLA avvia.

### Power-up

Compaiono dopo 10 s di livello in un punto raggiungibile, oppure cadono da una catena con almeno 2 nemici.
Restano 10 s (lampeggiano prima di sparire), al massimo 2 alla volta.

| Oggetto | Effetto | Durata |
|---|---|---|
| Scarpette rosse | cammini più veloce (×1,5) | fino alla prossima vita persa |
| Caramella rosa | le bolle arrivano quasi al doppio della distanza | fino alla prossima vita persa |
| Caramella blu | spari il doppio delle bolle | fino alla prossima vita persa |
| Clessidra | nemici e tempesta congelati e innocui | 6 s |
| Bomba di sapone | tutti i nemici a schermo finiscono nelle bolle | istantaneo |
| Cuore | una vita in più (max 9) | istantaneo |
| Scudo | +1 carica di scudo e scudo potenziato (respinge e stordisce) | fino alla prossima vita persa |

I poteri attivi sono mostrati in alto, accanto al numero del livello.

## Modalità sviluppatore

Serve a provare un livello preciso senza rigiocare tutto. È spenta di default e non si attiva per caso:
apri il file con `#dev` nell'indirizzo (`saponella.html#dev`, funziona anche da disco), premi **F1**,
esegui `__SAPONELLA__.dev()` dalla console, oppure tocca il pulsante **DEV** in alto a destra, accanto
a pausa e audio. Un secondo tocco li spegne. F1 apre e chiude il pannello con l'elenco dei comandi.

| Tasto | Comando | Tasto | Comando |
|---|---|---|---|
| `[` `]` | livello precedente/successivo | `1`–`9` | salta al livello N |
| `F2` / `Tab` | elenco livelli con i nomi | | |
| `V` | passa classica ⇄ casuale | `F` | cambia famiglia di schema |
| `L` `;` | lettera precedente/successiva | `R` | ricarica il livello |
| `G` | invulnerabilità | `K` | svuota i nemici |
| `B` | power-up a caso | `H` | vita extra |
| `.` | avanza di un fotogramma | | |

Su telefono compare una barra di pulsanti con gli stessi comandi, **SCEGLI** compreso.

Il selettore (`F2`) mostra l'elenco con i nomi: ← → scorrono, SALTO e SCUDO saltano di quattro voci,
BOLLA conferma. Mentre è aperto il gioco resta fermo. Elenca i 12 schemi, i 6 livelli classici o i
primi 24 schemi casuali, a seconda della modalità.

Una partita in cui è stato usato un comando **non aggiorna il record** e lo dichiara nel pannello; il badge
DEV nell'HUD è verde se la partita è ancora valida, rosso se è stata toccata. Con la modalità spenta la
simulazione è identica a quella di una build senza codice di sviluppo (verificato bit per bit).

## Uso locale

Unica interfaccia richiesta: `make` + Docker.

```
make test    # tsc --noEmit + 111 test (unitari e smoke jsdom sul file impacchettato)
make build   # test, poi dist/saponella.html (si ferma se un test fallisce)
make dev     # ricompila a ogni modifica di src/*.ts, serve su http://localhost:3000
make check   # solo type-check
make clean
```

(`make dev` non ricarica le modifiche a `src/index.html`: riavviarlo.)

## Architettura

```
src/game/      simulazione pura: tipi, livelli ASCII, fisica, IA, regole (nessun DOM/render/audio)
               reach.ts  modello di raggiungibilità (grafo di posizioni, portata del salto dalle costanti reali)
               generator.ts  schemi casuali: font 5x7 per le lettere + tre famiglie geometriche
               schemi.ts  i 12 schemi disegnati a mano
src/render/    sprite ASCII + renderer Canvas 2D (logica 256×224, disegno a ×3)
src/audio/     effetti sintetizzati con Web Audio
src/input.ts   tastiera + touch multi-tocco
src/index.ts   loop a passo fisso 60 Hz
scripts/bundle.ts  esbuild → IIFE → Base64 in <script type="text/plain"> + bootstrap inline
```

Codifica scelta: **Base64** (decodifica nativa immediata; il payload è piccolo, Base85 risparmierebbe ~3 KiB).
Il payload non viene analizzato come JS durante il parsing; il bootstrap lo decodifica dopo `DOMContentLoaded`
e lo inietta come script classico (compatibile con `file://`).

Requisiti, tracciabilità, rischi e decisioni: [SPEC.md](SPEC.md).

## Attribuzioni e licenze

Nessuna libreria, font, immagine o suono di terzi è incluso nel file finale: grafica (sprite ASCII disegnati
per questo progetto), livelli ed effetti sonori (sintesi Web Audio) sono originali. Il testo usa i font di sistema.

Strumenti di sviluppo (solo build/test, non distribuiti):

| Pacchetto | Licenza | Fonte |
|---|---|---|
| TypeScript | Apache-2.0 | https://github.com/microsoft/TypeScript |
| esbuild | MIT | https://github.com/evanw/esbuild |
| Vitest | MIT | https://github.com/vitest-dev/vitest |
| jsdom | MIT | https://github.com/jsdom/jsdom |
| tsx | MIT | https://github.com/privatenumber/tsx |
| @types/node, @types/jsdom | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
