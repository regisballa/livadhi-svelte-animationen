# Livadhi | Bergkräuter aus Albanien

Website einer **fiktiven** Marke für Bergkräuter. Schulprojekt zum Thema
**Svelte-Animationen: Transitions, Crossfade und FLIP**.

Alle Animationen nutzen nur das, was in Svelte eingebaut ist:
`svelte/transition`, `svelte/animate`, `svelte/motion` und `svelte/easing`.
Keine Animations-Bibliothek (kein GSAP, kein Framer Motion). Alle Grafiken sind SVG und werden im Code berechnet.

## Design-System „Nature Distilled“

Erstellt mit dem UI/UX-Pro-Max-Plugin (Stil „Nature Distilled“, Schriftpaar „Wellness Calm“).

| Rolle | Farbe | Kontrast auf Creme |
|---|---|---|
| Hintergrund (Creme) | `#F5F0E1` | |
| Sand (Flächen) | `#ECE3D0` | |
| Text (Ink) | `#2A2620` | 13,2 : 1 |
| Nebentext | `#5E574B` | 6,3 : 1 |
| Aktion (Terrakotta) | `#9A3412` | 6,4 : 1 |
| Natur-Akzent (Oliv) | `#5A6A2E` | 5,2 : 1 |
| Deko (Clay) | `#C67B5C` | nur Deko |

- **Schriften:** Lora (Überschriften, mit Kursiv) und Raleway (Text)
- **Formen:** Bilder im Bogen wie ein Bergtor (`.arch`), Journal-Bilder mit einer großen runden Ecke
- **Details:** Papierkorn, warmes Licht, weiche Schatten
- **Barrierefreiheit:** alle Textfarben mindestens 4,5 : 1, sichtbarer Fokus, weniger Bewegung bei `prefers-reduced-motion`

## Technik

- Svelte 5 (Runes: `$state`, `$derived`, `$effect`, `$props`, Attachments mit `{@attach}`)
- Vite
- Tailwind CSS v4
- JavaScript (kein TypeScript), JSDoc-Kommentare

## Starten

```bash
npm install
npm run dev
```

Build für die Online-Version: `npm run build` (Ordner `dist/`, z. B. für Vercel oder Netlify).

## Wo welche Animation steckt

| Svelte-Feature | Wo auf der Seite | Datei |
|---|---|---|
| `crossfade` | Logo fliegt vom Ladebildschirm in die Navigation | `Loader.svelte`, `Nav.svelte` |
| `crossfade` | Produktbild und Name fliegen von der Karte ins Detail-Fenster | `ProductCard.svelte`, `ProductModal.svelte` |
| `crossfade` + `fallback` | Kreis fliegt beim Kauf in den Warenkorb | `shop.svelte.js`, `Nav.svelte` |
| `crossfade` | Aktiver Filter und aktive Jahreszeit (Hintergrund-Pille) | `Shop.svelte`, `Seasons.svelte` |
| `animate:flip` | Produktraster beim Filtern und Sortieren | `Shop.svelte` |
| `animate:flip` | Kräuter-Chips im Erntekalender, Artikel im Warenkorb | `Seasons.svelte`, `Cart.svelte` |
| `draw` | Kräuterzweige und Icons zeichnen sich selbst | `Sprig.svelte`, `Icon.svelte` |
| `fly`, `fade`, `scale`, `slide`, `blur` | Warenkorb, Toast, FAQ, Zähler, Menü | mehrere |
| eigene Transitions | `maskUp`, `curtain`, `blurUp`, `unveil` | `lib/transitions.js` |
| `\|global` | Gestaffelte Wörter, Blätter und Menü-Links in verschachtelten Blöcken | `Hero.svelte`, `Sprig.svelte`, `Nav.svelte` |
| `Spring` | Schwebende Blätter, Zeiger der Jahresuhr, Neigung des Laufbands | `Hero.svelte`, `Seasons.svelte`, `Marquee.svelte` |
| `Tween` | Ladezähler, Statistik-Zahlen, Preise, Versand-Balken | `Loader.svelte`, `Stats.svelte`, `Cart.svelte` |
| `crossfade` | Kraut fliegt von der Auswahl ins Rezept der Teemischung | `Mixer.svelte` |
| `fly` + `bounceOut` | Blatt fällt in die Tasse | `Mixer.svelte` |
| `Tween` + `interpolate` | Füllstand und Farbe des Tees, Geschmacks-Balken | `Mixer.svelte`, `lib/color.js` |
| `draw` + `scale` | Die 12 Regionen von Albanien zeichnen sich nacheinander, Punkte springen auf | `OriginMap.svelte`, `lib/albania.js` |
| `crossfade` | Ring wandert von Punkt zu Punkt auf der Karte | `OriginMap.svelte` |
| `fly` + `Tween` | Quiz-Fragen gleiten, Fortschrittsbalken | `Quiz.svelte` |
| `crossfade` | Quiz-Ergebnis fliegt ins Produkt-Fenster | `Quiz.svelte`, `Gallery.svelte` |
| `Tween` + `interpolate` | Tag und Nacht: die ganze Farbpalette wechselt weich | `lib/theme.svelte.js`, `Nav.svelte` |
| `Spring` | Kräuter-Stapel zum Wischen, Sterne-Bewertung | `Discover.svelte`, `Rating.svelte` |
| `animate:flip` + `Tween` | Vergleich: Spalten rücken nach, Höhen-Balken wachsen | `Compare.svelte` |
| `fly` + `draw` | Kasse in drei Schritten, Häkchen zeichnet sich | `Checkout.svelte` |
| `draw` | Häkchen bei „Vergleichen“ auf der Karte | `ProductCard.svelte` |
| Scroll-Reveal | Svelte-Transitions beim Scrollen (ohne Layout-Sprung) | `lib/scroll.js` → `reveal()` |
| Scroll-Fortschritt | Text färbt sich Wort für Wort, horizontale Schritte, Parallax | `Manifest.svelte`, `Process.svelte`, `Hero.svelte` |

## Interaktive Extras

| Funktion | Beschreibung | Datei |
|---|---|---|
| Foto-Lupe | Beim Hover zeigt ein runder Ausschnitt das echte Foto unter der Zeichnung (Spring) | `ProductCard.svelte` |
| 3D-Neigung | Karten neigen sich mit der Maus, mit Lichtreflex (Spring) | `ProductCard.svelte` |
| Merkliste | Herz mit Funken-Animation, wird im Browser gespeichert | `ProductCard.svelte`, `shop.svelte.js` |
| Live-Suche | Sucht in Name, Geschmack und Herkunft, Karten gleiten mit FLIP | `Shop.svelte` |
| Ziehzeit-Timer | Für jeden Tee, läuft weiter, wenn das Fenster zu ist, mit Meldung am Ende | `BrewTimer.svelte`, `TimerChip.svelte`, `timer.svelte.js` |
| Rückgängig | Gelöschte Artikel im Korb zurückholen | `shop.svelte.js`, `Toast.svelte` |
| Aktueller Bereich | Punkt unter dem Menüpunkt wandert per crossfade | `Nav.svelte` |
| Jahresuhr | Startet bei der aktuellen Jahreszeit, Ring ist klickbar | `Seasons.svelte` |
| Teemischung | Bis zu drei Kräuter, Tasse füllt sich, Name nach dem Geschmack | `Mixer.svelte` |
| Karte | Wo jedes Kraut wächst, Punkte sind Knöpfe | `OriginMap.svelte` |
| Tee-Quiz | Vier Fragen, am Ende der passende Tee | `Quiz.svelte` |
| Entdecken | Karten wischen: rechts merken, links weiter (auch mit Knöpfen und Pfeiltasten) | `Discover.svelte` |
| Vergleichen | Bis zu drei Kräuter nebeneinander | `Compare.svelte` |
| Kasse (Demo) | Drei Schritte, es wird nichts gesendet und nichts bezahlt | `Checkout.svelte` |
| Bewertung | Eigene Sterne pro Kraut, im Browser gespeichert | `Rating.svelte` |
| Tag und Nacht | Knopf in der Navigation, Wahl bleibt gespeichert, alle Texte mit mindestens 4,5 : 1 Kontrast | `theme.svelte.js` |
| Live-Uhrzeit | Echte Uhrzeit in Theth (Zeitzone Europe/Tirane) | `Hero.svelte` |

## Ordnerstruktur

```
src/
  App.svelte
  app.css                  Tailwind + Farben und Schriften
  lib/
    transitions.js         eigene Transitions
    crossfades.js          gemeinsame crossfade-Paare
    scroll.js              Attachments: reveal, inview, scrollProgress, parallax, magnetic
    shop.svelte.js         Warenkorb, Merkliste, Vergleich, Bewertungen, Suche, Meldungen
    theme.svelte.js        Tag und Nacht (Tween über die ganze Farbpalette)
    color.js               Farben mischen (interpolate für Tween)
    timer.svelte.js        Ziehzeit-Timer
    storage.js             sicherer Zugriff auf localStorage
    sprig.js               berechnet die Kräuter-Zeichnungen
    data.js                Inhalte
  components/
    sections/              Loader, Nav, Hero, Marquee, Manifest, Shop, Mixer, Process, OriginMap, Stats, Seasons, Quiz, Discover, Quote, Journal, Faq, Newsletter, Footer
    shop/                  ProductCard, ProductModal, Gallery, BrewTimer, Rating, Cart, Checkout, Compare
    ui/                    Sprig, Icon, Mountains, ScrollBar, Toast
```

Hinweis: Livadhi ist eine erfundene Marke. Der Shop ist eine Demo, es wird nichts bestellt oder gesendet.

## Quellen

- Fotos: Unsplash und Pexels
- Karte von Albanien: [simplemaps.com](https://simplemaps.com) (frei, auch kommerziell)
