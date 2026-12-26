# Saponella — suoni e jingle

Sei jingle chiptune (stile 8 bit) per Saponella, omaggio a Bubble Bobble.
Sono tutti costruiti sulla stessa melodia, ricavata da una registrazione cantata
e fissata in Do maggiore.

## Contenuto

| Evento di gioco        | WAV                               | MIDI                              | Durata | Note |
|------------------------|-----------------------------------|-----------------------------------|--------|------|
| Inizio partita         | wav/saponella_inizio_partita.wav  | midi/saponella_inizio_partita.mid | 5,8 s  | tema intero + fanfara |
| Inizio schema          | wav/saponella_inizio_schema.wav   | midi/saponella_inizio_schema.mid  | 1,8 s  | frase 1 veloce, note che scivolano su |
| Morte                  | wav/saponella_morte.wav           | midi/saponella_morte.mid          | 2,7 s  | scoppio bolla + tema in minore che cala |
| Hurry up (negativo)    | wav/saponella_hurry_up.wav        | midi/saponella_hurry_up.mid       | 2,7 s  | frase 1 acuta, +1 semitono, trillo d'allarme |
| Speed up (positivo)    | wav/saponella_speed_up.wav        | midi/saponella_speed_up.mid       | 2,7 s  | spazzata, frase 1 su una quarta, scintillio |
| Fulmine                | wav/saponella_fulmine.wav         | midi/saponella_fulmine.mid        | 2,8 s  | schiocco, tema in minore grave, tuono morbido |

Tutti sono **one-shot**: si suonano una volta sola, nessun loop.

## Il tema

Tre frasi di 5 note, a 152 bpm (croma = 1 passo):

    Frase 1:  Do  Fa(2)  Do'  La   Si(3)
    Frase 2:  Do  Fa(2)  La   Re'  Si(3)
    Frase 3:  Do  Sol(2) Mi   Do   Do(3)

I numeri tra parentesi sono le durate in crome. Morte e Fulmine usano la frase 1
in minore: Do Fa Do' La♭ Si♭.

## WAV

- 44,1 kHz, 16 bit, mono, normalizzati a -1 dBFS, con una leggera eco già inclusa.
- Sono il riferimento sonoro: è il suono esatto da usare in gioco.
- Nell'HTML single-file: incorporali in base64 (`data:audio/wav;base64,...`),
  decodificali una volta con `AudioContext.decodeAudioData` e suonali con un
  `AudioBufferSourceNode`. Se il peso conta, convertili prima in OGG/Opus.

## MIDI

- Tipo 1, 480 PPQ, **tempo fisso 120 bpm**: 1 secondo = 960 tick.
  Quindi i tempi nel MIDI coincidono con i secondi del WAV.
- Una traccia per voce, canali e programmi General MIDI:

| Canale | Traccia                 | Programma GM            | Ruolo |
|--------|-------------------------|-------------------------|-------|
| 1      | Lead (pulse 25/50%)     | 81 Square Lead          | melodia |
| 2      | Lead thin (pulse 12.5%) | 82 Sawtooth Lead        | raddoppio, trilli, scintillii |
| 3      | Bass (triangle)         | 39 Synth Bass 1         | basso |
| 4      | Zap / sweep             | 82 Sawtooth Lead        | scariche del fulmine |
| 5      | Thunder                 | 48 Timpani              | tuono (una nota lunga) |
| 10     | Drums / noise           | batteria GM             | 36 cassa, 38 rullante, 42 hi-hat, 49 crash (scoppio/schiocco) |

- **Cosa il MIDI non porta**: glissati (pitch slide), vibrato, forma d'onda
  esatta ed eco. Le spazzate sono scritte come note brevi in successione, quindi
  restano. Lo scoppio della bolla e lo schiocco del fulmine diventano un crash.
  Per un suono identico ai WAV, nel synth del gioco: onda quadra (duty indicato
  nel nome della traccia) per i lead, triangolare per il basso, rumore per la
  batteria.
- Per leggerli da TypeScript: `@tonejs/midi` (`new Midi(arrayBuffer)`) restituisce
  tracce e note con tempo in secondi, pronte per un synth Web Audio con
  `OscillatorNode` (`type: 'square'` / `'triangle'`).

## Rigenerare o modificare

`sorgente/synth.py` genera WAV e MIDI insieme (richiede Python con `numpy`,
`scipy`, `mido`):

    cd sorgente && mkdir -p out && python3 synth.py

Ogni jingle è un blocco commentato (`# 1) GAME START`, ... `# 6) LIGHTNING`).
Il tema è nelle liste `P1`, `P2`, `P3`, in semitoni rispetto alla tonica.
