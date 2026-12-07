<script>
  /**
   * Weiche Bergkette als SVG-Fläche. Die Punkte werden aus einem Seed berechnet
   * und mit Catmull-Rom-Kurven verbunden, damit die Hänge rund wirken.
   * @type {{ seed?: number, height?: number, base?: number, steps?: number, fill?: string, class?: string }}
   */
  let { seed = 1, height = 260, base = 0.6, steps = 12, fill = 'var(--color-sage)', class: className = '' } = $props();

  const W = 1600;
  const H = 400;

  const d = $derived.by(() => {
    let s = seed * 9301;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    /** @type {[number, number][]} */
    const pts = [];
    for (let i = -1; i <= steps + 1; i += 1) {
      const x = (i / steps) * W;
      const wave = Math.sin(i * 0.9 + seed) * 0.5 + Math.sin(i * 2.1 + seed * 3) * 0.25;
      const y = H * base - (wave * 0.6 + rnd() * 0.4) * height * 0.55;
      pts.push([x, Math.max(10, Math.min(H - 10, y))]);
    }
    // Catmull-Rom zu kubischen Bézier-Kurven
    let path = `M${pts[1][0]} ${pts[1][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 2; i += 1) {
      const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      path += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return `${path} L${W} ${H} L0 ${H} Z`;
  });
</script>

<svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" class={className} aria-hidden="true">
  <path {d} {fill} />
</svg>
