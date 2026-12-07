/**
 * Inhalte der Seite. Livadhi ist eine erfundene Marke für dieses Schulprojekt.
 * @typedef {'spike' | 'lance' | 'tiny' | 'needle' | 'lavender' | 'daisy' | 'berry'} SprigKind
 * @typedef {{
 *   id: string, name: string, latin: string, category: 'Tee' | 'Gewürz' | 'Öl',
 *   altitude: number, price: number, size: string, kind: SprigKind, tint: string,
 *   rank: number, taste: string, prepare: string, origin: string, captions?: string[], steep?: number
 * }} Product
 */

/** @type {Product[]} */
export const PRODUCTS = [
  { id: 'bergtee', steep: 8, captions: ['Wild am Hang', 'Getrocknet', 'In der Kanne'], name: 'Bergtee', latin: 'Sideritis raeseri', category: 'Tee', altitude: 1800, price: 9.5, size: '40 g', kind: 'spike', tint: '#EDE0BF', rank: 1, taste: 'Mild, blumig, leicht nach Zitrone', prepare: '1 Zweig pro Tasse, 8 Minuten ziehen lassen', origin: 'Theth, Prokletije' },
  { id: 'salbei', steep: 6, captions: ['Wild am Hang', 'Getrocknet', 'In der Kanne'], name: 'Salbei', latin: 'Salvia officinalis', category: 'Tee', altitude: 900, price: 7.8, size: '50 g', kind: 'lance', tint: '#DCDDC6', rank: 3, taste: 'Herb, warm, etwas bitter', prepare: '1 TL pro Tasse, 6 Minuten', origin: 'Hänge über dem Drin' },
  { id: 'thymian', name: 'Thymian', latin: 'Thymus serpyllum', category: 'Gewürz', altitude: 1400, price: 6.9, size: '30 g', kind: 'tiny', tint: '#E8DCD6', rank: 2, taste: 'Würzig, harzig, sonnig', prepare: 'Zu Lamm, Bohnen und Brot', origin: 'Valbona' },
  { id: 'oregano', name: 'Oregano', latin: 'Origanum vulgare', category: 'Gewürz', altitude: 1100, price: 6.4, size: '30 g', kind: 'tiny', tint: '#E6E0C8', rank: 4, taste: 'Kräftig, pfeffrig', prepare: 'Am Ende über Tomaten und Käse', origin: 'Tomorr' },
  { id: 'lavendel', name: 'Lavendel', latin: 'Lavandula angustifolia', category: 'Öl', altitude: 700, price: 14, size: '10 ml', kind: 'lavender', tint: '#E2D9E3', rank: 6, taste: 'Blumig, beruhigend', prepare: '3 Tropfen in warmes Wasser', origin: 'Hügel bei Shkodër' },
  { id: 'minze', steep: 5, captions: ['Wild am Bach', 'Frische Blätter', 'Im Glas'], name: 'Minze', latin: 'Mentha spicata', category: 'Tee', altitude: 600, price: 6.5, size: '40 g', kind: 'lance', tint: '#D7DDC8', rank: 5, taste: 'Frisch, kühl, süßlich', prepare: '5 Blätter pro Glas, heiß oder kalt', origin: 'Bachufer im Kir-Tal' },
  { id: 'rosmarin', captions: ['Wild an der Küste', 'Frisch geschnitten', 'In der Küche'], name: 'Rosmarin', latin: 'Salvia rosmarinus', category: 'Gewürz', altitude: 400, price: 5.9, size: '30 g', kind: 'needle', tint: '#D9DCCD', rank: 7, taste: 'Harzig, kampferartig', prepare: 'Zu Kartoffeln und Ofengemüse', origin: 'Küste bei Velipojë' },
  { id: 'kamille', steep: 5, name: 'Kamille', latin: 'Matricaria chamomilla', category: 'Tee', altitude: 500, price: 7.2, size: '40 g', kind: 'daisy', tint: '#F0E5C9', rank: 8, taste: 'Weich, honigartig', prepare: '2 TL pro Tasse, 5 Minuten', origin: 'Wiesen bei Koman' },
  { id: 'wacholder', captions: ['Wild am Hang', 'Die Beeren', 'Als ätherisches Öl'], name: 'Wacholder', latin: 'Juniperus communis', category: 'Öl', altitude: 1600, price: 16.5, size: '10 ml', kind: 'berry', tint: '#D8DAD2', rank: 9, taste: 'Waldig, klar, kühl', prepare: '2 Tropfen in die Duftlampe', origin: 'Dajti-Massiv' }
];

/**
 * Bildunterschriften für die drei Fotos im Slider, je nach Kategorie.
 * @param {Product} product
 * @returns {string[]}
 */
export function captionsFor(product) {
  if (product.captions) return product.captions;
  if (product.category === 'Öl') return ['Wild am Hang', 'Aus der Nähe', 'Als ätherisches Öl'];
  if (product.category === 'Gewürz') return ['Wild am Hang', 'Getrocknet', 'In der Küche'];
  return ['Wild am Hang', 'Getrocknet', 'In der Tasse'];
}

/**
 * Passende andere Kräuter: zuerst gleiche Kategorie, dann nach Beliebtheit.
 * @param {Product} product
 * @param {number} [count]
 */
export function related(product, count = 3) {
  return PRODUCTS.filter((p) => p.id !== product.id)
    .toSorted((a, b) => Number(b.category === product.category) - Number(a.category === product.category) || a.rank - b.rank)
    .slice(0, count);
}

/**
 * Sucht in Name, lateinischem Namen, Kategorie und Geschmack.
 * Groß-/Kleinschreibung und Umlaute werden ignoriert.
 * @param {Product} product
 * @param {string} query
 */
export function matches(product, query) {
  const clean = (/** @type {string} */ text) => text.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const q = clean(query.trim());
  if (!q) return true;
  return clean(`${product.name} ${product.latin} ${product.category} ${product.taste} ${product.origin}`).includes(q);
}

export const CATEGORIES = /** @type {const} */ (['Alle', 'Tee', 'Gewürz', 'Öl']);

export const SORTS = [
  { id: 'rank', label: 'Beliebt' },
  { id: 'price-asc', label: 'Preis aufsteigend' },
  { id: 'price-desc', label: 'Preis absteigend' },
  { id: 'altitude', label: 'Höhe' }
];

export const STEPS = [
  { no: '01', title: 'Sammeln', text: 'Kurz nach Sonnenaufgang, wenn der Tau getrocknet ist. Von Hand, mit Schere und Korb.', meta: '05:30 Uhr, 1.200 bis 1.800 m', icon: 'basket' },
  { no: '02', title: 'Trocknen', text: 'Zehn Tage im Schatten auf Holzrahmen. Kein Ofen, keine Sonne. So bleiben Farbe und Öl im Blatt.', meta: '10 Tage bei 22 °C', icon: 'frame' },
  { no: '03', title: 'Sortieren', text: 'Blatt für Blatt. Stängel und Staub kommen raus. Was bleibt, riecht nach dem Hang, auf dem es wuchs.', meta: '100 % Handarbeit', icon: 'bowl' },
  { no: '04', title: 'Abfüllen', text: 'In Glas und Papier. Kein Plastik, keine Aromen, nichts dazu. Jedes Glas trägt den Namen der Sammlerin.', meta: 'Glas, Papier und Leinen', icon: 'jar' },
  { no: '05', title: 'Zu dir', text: 'Wir verschicken jeden Dienstag. In drei bis fünf Tagen steht der Berg in deiner Küche.', meta: '3 bis 5 Tage', icon: 'cup' }
];

export const STATS = [
  { value: 1800, suffix: ' m', label: 'Höchste Sammelstelle', format: true },
  { value: 38, suffix: '', label: 'Familien sammeln für uns', format: false },
  { value: 0, suffix: '', label: 'Pestizide, nie', format: false },
  { value: 9, suffix: '', label: 'Kräuter im Sortiment', format: false }
];

export const SEASONS = [
  { id: 'fruehling', name: 'Frühling', months: 'März bis Mai', angle: 0, text: 'Der Schnee zieht sich zurück. Die ersten Blätter sind zart und mild, perfekt für Tee.', herbs: ['minze', 'salbei', 'kamille', 'thymian'] },
  { id: 'sommer', name: 'Sommer', months: 'Juni bis August', angle: 90, text: 'Hochsaison in den Bergen. Bergtee blüht über 1.500 m, die Hänge riechen nach Thymian.', herbs: ['bergtee', 'lavendel', 'thymian', 'oregano', 'salbei'] },
  { id: 'herbst', name: 'Herbst', months: 'September bis November', angle: 180, text: 'Die Kräuter werden harziger. Rosmarin und Wacholderbeeren sind jetzt am stärksten.', herbs: ['rosmarin', 'wacholder', 'oregano', 'salbei'] },
  { id: 'winter', name: 'Winter', months: 'Dezember bis Februar', angle: 270, text: 'Der Berg ruht. Wir trocknen, sortieren und füllen ab, was der Sommer uns gegeben hat.', herbs: ['wacholder', 'rosmarin'] }
];

export const FAQ = [
  { q: 'Woher kommen die Kräuter genau?', a: 'Aus den Albanischen Alpen (Prokletije) und den Bergen um Tomorr und Dajti. Jede Packung nennt den Hang und die Höhe.' },
  { q: 'Sind die Kräuter wild gesammelt?', a: 'Ja. Wir sammeln nur, was nachwächst, und lassen immer zwei Drittel jeder Pflanze stehen.' },
  { q: 'Wie lange halten die Kräuter?', a: 'Trocken und dunkel gelagert etwa 18 Monate. Das Aroma ist im ersten Jahr am stärksten.' },
  { q: 'Gibt es Plastik in der Verpackung?', a: 'Nein. Glas, Papier und ein Leinenband. Alles kann wiederverwendet oder kompostiert werden.' }
];

/**
 * Journal-Artikel. body: Absätze. Ein Absatz, der mit "> " beginnt, wird als Zitat gesetzt.
 * Das zweite Foto des Artikels erscheint nach dem Absatz mit dem Index imageAfter.
 */
export const JOURNAL = [
  {
    id: 'j1',
    folder: 'journal-1',
    tag: 'Zubereitung',
    title: 'Wie man Bergtee richtig zieht',
    date: '12. Nov. 2026',
    read: '4 Min.',
    art: 'cup',
    tint: '#EDE0BF',
    lead: 'Ein Zweig, heißes Wasser und acht Minuten Geduld. Mehr braucht guter Bergtee nicht. Aber die Details machen den Unterschied.',
    imageAfter: 2,
    imageCaption: 'Erst ziehen lassen, dann eingießen.',
    body: [
      'In Albanien kennt fast jede Familie Bergtee. Im Winter trinkt man ihn heiß gegen die Kälte, im Sommer kalt mit einem Löffel Honig. Auf Albanisch heißt er einfach çaj mali, Tee vom Berg.',
      'Du brauchst nicht viel: einen Zweig pro Tasse, frisches Wasser und etwas Zeit. Wichtig ist die Temperatur. Das Wasser soll kochen, dann eine Minute ruhen. Etwa 90 Grad sind ideal.',
      'Brich den Zweig in drei oder vier Stücke und leg sie in eine Kanne. Gieß das Wasser darüber und mach sofort den Deckel zu. Nach acht Minuten ist der Tee fertig.',
      '> Der Tee ist fertig, wenn er die Farbe von Honig hat.',
      'Wer es stärker mag, macht es wie viele Großmütter in den Bergen: Den Zweig drei Minuten im kleinen Topf kochen lassen. Der Geschmack wird dann tiefer und etwas bitterer.',
      'Ein guter Zweig reicht für zwei Aufgüsse. Der zweite ist milder und wird oft am Abend getrunken. Zitrone passt immer, Zucker brauchst du nicht.'
    ]
  },
  {
    id: 'j2',
    folder: 'journal-2',
    tag: 'Reise',
    title: 'Ein Morgen über den Wolken von Theth',
    date: '28. Okt. 2026',
    read: '6 Min.',
    art: 'peaks',
    tint: '#DCDDC6',
    lead: 'Um halb fünf ist es im Tal noch dunkel. Wir gehen mit zwei Sammlerinnen los, hinauf zu den Hängen, auf denen der Bergtee wächst.',
    imageAfter: 2,
    imageCaption: 'Die Wolken hängen noch an den Gipfeln.',
    body: [
      'Theth liegt tief in den Albanischen Alpen. Im Sommer ist das Dorf voller Wanderer, aber um diese Uhrzeit hört man nur den Fluss und ein paar Hunde.',
      'Der Weg führt zuerst durch einen Buchenwald, dann über steile Wiesen. Die Sammlerinnen gehen schnell und reden wenig. Sie kennen jeden Stein.',
      'Bergtee wächst nur weit oben, zwischen Felsen, wo es im Sommer heiß und trocken ist. Hier gibt es keinen Traktor und keine Maschine. Nur Hände, Scheren und Körbe.',
      '> Wir nehmen zwei Zweige und lassen einen stehen. So ist der Hang nächstes Jahr wieder voll.',
      'Geschnitten wird immer über dem Boden, nie mit der Wurzel. Jede Pflanze bekommt Zeit, sich zu erholen. Darum sammeln wir auf jedem Hang nur alle zwei Jahre.',
      'Um zehn Uhr sind die Körbe voll. Unten im Dorf warten Kaffee, Brot und Käse. Und die Holzrahmen, auf denen die Ernte die nächsten zehn Tage trocknet.'
    ]
  },
  {
    id: 'j3',
    folder: 'journal-3',
    tag: 'Handwerk',
    title: 'Warum wir nur im Schatten trocknen',
    date: '03. Okt. 2026',
    read: '4 Min.',
    art: 'frame',
    tint: '#E8DCD6',
    lead: 'Sonne trocknet schnell. Aber sie nimmt den Kräutern genau das, was sie besonders macht: Farbe und Duft.',
    imageAfter: 2,
    imageCaption: 'Getrocknet wird im Schatten, mit Luft von allen Seiten.',
    body: [
      'Der Geschmack eines Krauts steckt in seinen ätherischen Ölen. Diese Öle sind empfindlich. Bei direkter Sonne und viel Hitze verfliegen sie einfach.',
      'Darum trocknen wir langsam: bei etwa 22 Grad, im Schatten und mit viel frischer Luft. Das dauert ungefähr zehn Tage, manchmal zwölf, wenn es regnet.',
      'Unsere Holzrahmen stehen in einer alten Scheune. Sie hat Spalten in den Wänden, durch die der Wind geht. Früher war das ein Nachteil, heute ist es unser wichtigstes Werkzeug.',
      '> Ein gutes Kraut ist nach dem Trocknen noch grün.',
      'Jeden Morgen wenden wir die Blätter von Hand. So trocknen sie gleichmäßig und nichts wird feucht oder schimmelig.',
      'Und wann ist ein Kraut fertig? Ganz einfach: Nimm ein Blatt zwischen zwei Finger. Wenn es raschelt und bricht, ist es bereit für das Glas.'
    ]
  }
];

/** @param {number} value */
export const euro = (value) => value.toLocaleString('de-AT', { style: 'currency', currency: 'EUR' });

/* ---------------------------------------------------------------------------
   Teemischung: Farbe des Aufgusses und Geschmack (0 bis 3) pro Kraut
--------------------------------------------------------------------------- */
export const MIX_HERBS = [
  { id: 'bergtee', color: '#D6AE4F', notes: { frisch: 1, blumig: 3, wuerzig: 0, herb: 1 } },
  { id: 'kamille', color: '#E8BE45', notes: { frisch: 0, blumig: 3, wuerzig: 0, herb: 0 } },
  { id: 'minze', color: '#8FA757', notes: { frisch: 3, blumig: 0, wuerzig: 1, herb: 0 } },
  { id: 'salbei', color: '#A6A257', notes: { frisch: 1, blumig: 0, wuerzig: 1, herb: 3 } },
  { id: 'thymian', color: '#B9884A', notes: { frisch: 0, blumig: 1, wuerzig: 3, herb: 1 } },
  { id: 'rosmarin', color: '#988F50', notes: { frisch: 1, blumig: 0, wuerzig: 2, herb: 2 } }
];

export const NOTES = [
  { id: 'frisch', label: 'Frisch', name: 'Bergbach' },
  { id: 'blumig', label: 'Blumig', name: 'Sommerwiese' },
  { id: 'wuerzig', label: 'Würzig', name: 'Hirtenfeuer' },
  { id: 'herb', label: 'Herb', name: 'Steinpfad' }
];

/* ---------------------------------------------------------------------------
   Karte: Wo die Kräuter wachsen (Breite, Länge, Region). Im Norden leicht
   verschoben, damit sich die Punkte nicht überdecken.
--------------------------------------------------------------------------- */
/** @type {Record<string, { lat: number, lon: number, region: string }>} */
export const ORIGINS = {
  bergtee: { lat: 42.4, lon: 19.77, region: 'AL10' },
  thymian: { lat: 42.47, lon: 20.02, region: 'AL07' },
  kamille: { lat: 42.12, lon: 19.88, region: 'AL10' },
  minze: { lat: 42.24, lon: 19.6, region: 'AL10' },
  salbei: { lat: 41.97, lon: 19.8, region: 'AL10' },
  lavendel: { lat: 42.05, lon: 19.48, region: 'AL10' },
  rosmarin: { lat: 41.87, lon: 19.47, region: 'AL10' },
  wacholder: { lat: 41.36, lon: 19.95, region: 'AL11' },
  oregano: { lat: 40.66, lon: 20.18, region: 'AL01' }
};

/* ---------------------------------------------------------------------------
   Quiz: Jede Antwort gibt einzelnen Kräutern Punkte
--------------------------------------------------------------------------- */
export const QUIZ = [
  {
    q: 'Wann trinkst du am liebsten Tee?',
    answers: [
      { label: 'Am Morgen', points: { minze: 2, bergtee: 1, rosmarin: 1 } },
      { label: 'Am Nachmittag', points: { bergtee: 2, thymian: 1, salbei: 1 } },
      { label: 'Am Abend', points: { kamille: 3, salbei: 1 } }
    ]
  },
  {
    q: 'Welcher Geschmack gefällt dir?',
    answers: [
      { label: 'Frisch', points: { minze: 3 } },
      { label: 'Blumig', points: { bergtee: 2, kamille: 2 } },
      { label: 'Würzig', points: { thymian: 3, rosmarin: 1 } },
      { label: 'Herb', points: { salbei: 3 } }
    ]
  },
  {
    q: 'Wie geht es dir gerade?',
    answers: [
      { label: 'Ich bin müde', points: { minze: 2, rosmarin: 2 } },
      { label: 'Ich bin gestresst', points: { kamille: 2, bergtee: 1 } },
      { label: 'Ich bin erkältet', points: { salbei: 2, thymian: 2, bergtee: 1 } },
      { label: 'Mir geht es gut', points: { bergtee: 2, minze: 1 } }
    ]
  },
  {
    q: 'Wo trinkst du ihn?',
    answers: [
      { label: 'Zu Hause auf dem Sofa', points: { kamille: 2, bergtee: 1 } },
      { label: 'Draußen in der Natur', points: { bergtee: 2, thymian: 1 } },
      { label: 'Beim Lernen oder Arbeiten', points: { minze: 2, rosmarin: 1, salbei: 1 } }
    ]
  }
];

/** Kurzer Satz zum Quiz-Ergebnis */
/** @type {Record<string, string>} */
export const QUIZ_TEXT = {
  bergtee: 'Mild und blumig. Der Klassiker aus den Bergen für jeden Moment.',
  kamille: 'Weich und ruhig. Perfekt, wenn der Tag zu Ende geht.',
  minze: 'Frisch und wach. Gut für den Morgen und lange Lernstunden.',
  salbei: 'Herb und warm. Tut gut, wenn der Hals kratzt.',
  thymian: 'Würzig und sonnig. Schmeckt nach einem Sommertag am Hang.',
  rosmarin: 'Klar und kräftig. Macht den Kopf frei.',
};
