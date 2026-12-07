/**
 * Erzeugt die Geometrie für einen gezeichneten Kräuterzweig (SVG, viewBox 0 0 200 280).
 * Alles ist berechnet, es gibt keine Bilddateien. Ein Seed sorgt dafür,
 * dass derselbe Zweig bei jedem Laden gleich aussieht.
 */

/**
 * Kleiner deterministischer Zufallsgenerator (mulberry32).
 * @param {string} text
 */
function seeded(text) {
  let a = 0;
  for (const char of text) a = (Math.imul(a ^ char.charCodeAt(0), 2654435761) + 7) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Einstellungen je Pflanzentyp */
const KINDS = {
  spike: { leaves: 10, len: 34, width: 9, angle: 52, fill: '#C7CDAE', bloom: 'spike', bloomColor: '#E2B65B', branch: true },
  lance: { leaves: 10, len: 46, width: 14, angle: 48, fill: '#B5C7A2', bloom: null, bloomColor: '', branch: true },
  tiny: { leaves: 22, len: 13, width: 6, angle: 58, fill: '#A7BB92', bloom: 'cluster', bloomColor: '#B7A3D6', branch: true },
  needle: { leaves: 34, len: 26, width: 2.6, angle: 62, fill: '#8EA684', bloom: 'dots', bloomColor: '#A9B9DA', branch: true },
  lavender: { leaves: 10, len: 34, width: 3.4, angle: 30, fill: '#AEBAA3', bloom: 'lavender', bloomColor: '#9B86C4', branch: true },
  daisy: { leaves: 14, len: 22, width: 3, angle: 55, fill: '#A6BB8C', bloom: 'daisy', bloomColor: '#FFFDF6', branch: true },
  berry: { leaves: 28, len: 20, width: 2.4, angle: 60, fill: '#7E9A86', bloom: 'berries', bloomColor: '#55708E', branch: true }
};

/**
 * Punkt und Richtung auf einer kubischen Bézier-Kurve.
 * @param {number[][]} p vier Kontrollpunkte
 * @param {number} t 0..1
 */
function bezier(p, t) {
  const u = 1 - t;
  const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
  const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
  const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
  const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** @param {number[][]} p */
const pathOf = (p) => `M${p[0].join(' ')} C${p[1].join(' ')} ${p[2].join(' ')} ${p[3].join(' ')}`;

/**
 * @param {string} kind
 * @param {string} seed
 */
export function buildSprig(kind, seed) {
  const cfg = KINDS[/** @type {keyof typeof KINDS} */ (kind)] ?? KINDS.lance;
  const rnd = seeded(seed + kind);
  const bend = (rnd() - 0.5) * 50;

  const main = [
    [100, 272],
    [100 + bend * 0.1, 200],
    [100 + bend * 0.6, 110],
    [100 + bend, 24]
  ];
  const side = rnd() > 0.5 ? 1 : -1;
  const start = bezier(main, 0.42);
  const branch = [
    [start.x, start.y],
    [start.x + side * 10, start.y - 40],
    [start.x + side * 40, start.y - 70],
    [start.x + side * 58, start.y - 112]
  ];

  const stems = [{ d: pathOf(main), w: 1.6, curve: main, scale: 1 }];
  if (cfg.branch) stems.push({ d: pathOf(branch), w: 1.2, curve: branch, scale: 0.72 });

  /** @type {{ transform: string, d: string, rib: string | null, fill: string, t: number }[]} */
  const leaves = [];
  /** @type {{ cx: number, cy: number, rx: number, ry: number, rot: number, fill: string, t: number }[]} */
  const blooms = [];

  for (const stem of stems) {
    const count = Math.round(cfg.leaves * stem.scale);
    const flowerZone = cfg.bloom === 'spike' || cfg.bloom === 'lavender' ? 0.7 : 0.94;
    for (let i = 0; i < count; i += 1) {
      const t = 0.06 + (i / count) * (flowerZone - 0.06);
      const point = bezier(stem.curve, t);
      const dir = i % 2 === 0 ? 1 : -1;
      const grow = (1 - t * 0.55) * stem.scale * (0.85 + rnd() * 0.3);
      const len = cfg.len * grow;
      const w = cfg.width * grow;
      const angle = point.angle + dir * (cfg.angle + (rnd() - 0.5) * 14);
      leaves.push({
        transform: `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
        d: `M0 0 C${(len * 0.25).toFixed(1)} ${(-w).toFixed(1)} ${(len * 0.75).toFixed(1)} ${(-w).toFixed(1)} ${len.toFixed(1)} 0 C${(len * 0.75).toFixed(1)} ${w.toFixed(1)} ${(len * 0.25).toFixed(1)} ${w.toFixed(1)} 0 0Z`,
        rib: w > 5 ? `M0 0 L${(len * 0.82).toFixed(1)} 0` : null,
        fill: cfg.fill,
        t
      });
    }

    // Blüten und Beeren
    const tip = bezier(stem.curve, 1);
    if (cfg.bloom === 'spike' || cfg.bloom === 'lavender') {
      const n = cfg.bloom === 'spike' ? 9 : 12;
      for (let i = 0; i < n; i += 1) {
        const t = 0.72 + (i / n) * 0.3;
        const p = bezier(stem.curve, Math.min(1, t));
        for (const dir of [-1, 1]) {
          blooms.push({ cx: p.x + dir * (cfg.bloom === 'spike' ? 4.5 : 3.2) * stem.scale, cy: p.y, rx: (cfg.bloom === 'spike' ? 5 : 3.6) * stem.scale, ry: (cfg.bloom === 'spike' ? 3.6 : 2.6) * stem.scale, rot: p.angle + dir * 30, fill: cfg.bloomColor, t });
        }
      }
    } else if (cfg.bloom === 'cluster') {
      for (let i = 0; i < 14; i += 1) {
        const a = rnd() * Math.PI * 2;
        const r = rnd() * 9 * stem.scale;
        blooms.push({ cx: tip.x + Math.cos(a) * r, cy: tip.y + Math.sin(a) * r, rx: 2.6, ry: 2.6, rot: 0, fill: cfg.bloomColor, t: 0.95 });
      }
    } else if (cfg.bloom === 'daisy') {
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * 360;
        const rad = (a * Math.PI) / 180;
        blooms.push({ cx: tip.x + Math.cos(rad) * 9 * stem.scale, cy: tip.y + Math.sin(rad) * 9 * stem.scale, rx: 7 * stem.scale, ry: 2.8 * stem.scale, rot: a, fill: cfg.bloomColor, t: 0.95 });
      }
      blooms.push({ cx: tip.x, cy: tip.y, rx: 5.5 * stem.scale, ry: 5.5 * stem.scale, rot: 0, fill: '#E2B65B', t: 1 });
    } else if (cfg.bloom === 'berries') {
      for (let i = 0; i < 7; i += 1) {
        const p = bezier(stem.curve, 0.25 + rnd() * 0.7);
        blooms.push({ cx: p.x + (rnd() - 0.5) * 22, cy: p.y + (rnd() - 0.5) * 10, rx: 4.4, ry: 4.4, rot: 0, fill: cfg.bloomColor, t: 0.9 });
      }
    } else if (cfg.bloom === 'dots') {
      for (let i = 0; i < 5; i += 1) {
        const p = bezier(stem.curve, 0.55 + rnd() * 0.4);
        blooms.push({ cx: p.x + (rnd() - 0.5) * 18, cy: p.y, rx: 2.6, ry: 2.6, rot: 0, fill: cfg.bloomColor, t: 0.9 });
      }
    }
  }

  return { stems: stems.map(({ d, w }) => ({ d, w })), leaves, blooms };
}
