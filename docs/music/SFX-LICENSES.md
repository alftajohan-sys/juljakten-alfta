# Licensdokumentation — Ljudeffekter & Foley (v3.76)

Samtliga **36 nya ljudeffekter** i `assets/sfx-v1/` (OGG Vorbis + MP3) är **100 % originalgenererade lokalt** med fysikinspirerad syntes i Python (modalresonans, filtrerat brus, mjuka envelopper och lätt rumsreflektion) och kodade lokalt med FFmpeg (`imageio-ffmpeg`).

- **Inga upphovsrättsskyddade inspelningar**
- **Inga externa ljudbibliotek eller kommersiella ljudeffekter**
- **Inga SoundFonts användes för ljudeffekterna**
- Alla 16 godkända musikspår i `assets/music-v1/` samt de godkända steg-ljuden i snö/asfalt är **helt orörda**.

Källskriptet sparas lokalt under utveckling som `generate_sfx.py` (utanför produktionsexporten).

## Dedikerat Foley-paket för Interflora (`assets/sfx-interflora-v1/`)
För att matcha den lugna atmosfären i *Interflora — Vinterträdgårdens Ljus* (G-dur, 84 BPM 3/4-vals) använder Interflora **37 egna, mjuka, ASMR-inspirerade originalljud** (74 filer: 210,4 KB OGG + 304,8 KB MP3 = **515,1 KB**, helt separerade från `assets/sfx-v1/`):
- `flora-pot-ceramic-1..4` — dämpad keramik mot varmt träbord
- `flora-basket-1..4` — mjuk flätad korg mot bänk
- `flora-soil-1..5` — mjuk, kornig jordrörelse utan väsande diskant
- `flora-flower-1..5` — stilla blad- och stjälkprassel
- `flora-foliage-1..5` — mossa, grankvist, kotte & mjukt tygprassel
- `flora-cinnamon-1..4` — torr, ihålig träkontakt (kanelstänger)
- `flora-ornament-1..4` — viskande mjuk nedläggning mot mossa
- `flora-handover-1..4` — mjukt silkespapper & lyft vid kundöverlämning
- `flora-complete-1..2` — varm, stilla G-dur-harpliknande ackordglans (komponerad i samma tonart som Interfloras godkända musik)

100 % lokalt syntetiserad Foley (`generate_interflora_sfx.py`), inga externa samplingar, inspelningar eller SoundFonts.

## Dedikerat Foley-paket för Alftaskolan (`assets/sfx-school-v1/`)
För att matcha Vildas rörelser och det energiska soundtracket *Jakten på Vildas Ryggsäck* (a-moll / C-dur, 144 BPM) använder Alftaskolan **8 egna originalljud** (16 filer: 58,6 KB OGG + 62,8 KB MP3 = **121,4 KB**, separerade från `assets/sfx-v1/`):
- `school-jump-1..4` — kort, lekfullt uppåtsvisch med mjuk retro-plattformskaraktär (spelas direkt vid hoppstart, ej vid landning)
- `school-slide-1..4` — fullt knäglid (~0,96–1,02 s): mjuk klädrörelse + slät korridorfriktion, avbryts mjukt när glidet slutar eller avbryts

100 % lokalt syntetiserad Foley (`generate_school_sfx.py`), inga externa samplingar, inspelningar eller SoundFonts.
