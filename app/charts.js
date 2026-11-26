// Dompet Wijaya — grafik SVG buatan sendiri (tanpa library).
// Tiga jenis grafik: donat untuk porsi kategori, batang untuk perbandingan
// antar bulan, dan garis untuk pengeluaran harian. Semua mengembalikan string
// SVG yang aman disisipkan ke halaman.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const large = endDeg - startDeg > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

export function donutChart(slices, size = 260) {
  // slices: [{ label, value, color }]
  const total = slices.reduce((a, s) => a + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 6;
  const rInner = rOuter * 0.62;
  if (total <= 0) {
    return `<svg class="chart-box" viewBox="0 0 ${size} ${size}" role="img" aria-label="Belum ada pengeluaran bulan ini"><circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="#e7ede7" stroke-width="${rOuter - rInner}"/><text x="${cx}" y="${cy}" text-anchor="middle" fill="#5d6f66" font-size="14">Belum ada data</text></svg>`;
  }
  let angle = 0;
  const paths = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / total) * 360;
      const d = arcPath(cx, cy, rOuter, rInner, angle, angle + Math.max(sweep - 1.2, 0.5));
      angle += sweep;
      return `<path d="${d}" fill="${s.color}"><title>${s.label}</title></path>`;
    })
    .join('');
  const top = slices.reduce((a, s) => (s.value > a.value ? s : a), slices[0]);
  return `<svg class="chart-box" viewBox="0 0 ${size} ${size}" role="img" aria-label="Donat pengeluaran per kategori">
    ${paths}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5d6f66">Terbesar</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="14" font-weight="700" fill="#22302a">${top.label}</text>
  </svg>`;
}

export function barChart(groups, width = 640, height = 260) {
  // groups: [{ label, a, b }] — a = bulan lalu, b = bulan ini
  const max = Math.max(1, ...groups.flatMap((g) => [g.a, g.b]));
  const padL = 8;
  const padB = 26;
  const padT = 12;
  const innerH = height - padT - padB;
  const slot = (width - padL * 2) / groups.length;
  const barW = Math.min(34, slot / 3.2);
  const bars = groups
    .map((g, i) => {
      const x = padL + i * slot + slot / 2;
      const hA = (g.a / max) * innerH;
      const hB = (g.b / max) * innerH;
      return `<rect x="${(x - barW - 3).toFixed(1)}" y="${(padT + innerH - hA).toFixed(1)}" width="${barW}" height="${hA.toFixed(1)}" rx="3" fill="#b9cdbd"><title>${g.label} bulan lalu</title></rect>
      <rect x="${(x + 3).toFixed(1)}" y="${(padT + innerH - hB).toFixed(1)}" width="${barW}" height="${hB.toFixed(1)}" rx="3" fill="#2f9e6e"><title>${g.label} bulan ini</title></rect>
      <text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#5d6f66">${g.label}</text>`;
    })
    .join('');
  return `<svg class="chart-box" viewBox="0 0 ${width} ${height}" role="img" aria-label="Batang perbandingan antar bulan">
    <line x1="${padL}" y1="${padT + innerH}" x2="${width - padL}" y2="${padT + innerH}" stroke="#dfe7de" stroke-width="1"/>
    ${bars}
  </svg>`;
}

export function lineChart(points, width = 640, height = 240) {
  // points: [{ label, value }] — satu nilai per hari
  const max = Math.max(1, ...points.map((p) => p.value));
  const padL = 10;
  const padR = 10;
  const padT = 16;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const step = points.length > 1 ? innerW / (points.length - 1) : 0;
  const coords = points.map((p, i) => [
    padL + i * step,
    padT + innerH - (p.value / max) * innerH,
  ]);
  const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L ${(padL + innerW).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${padL} ${(padT + innerH).toFixed(1)} Z`;
  const dots = coords
    .filter((_, i) => points[i].value > 0)
    .map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#1f6b45"/>`)
    .join('');
  const labels = [0, Math.floor(points.length / 2), points.length - 1]
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .map((i) => `<text x="${coords[i][0].toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#5d6f66">${points[i].label}</text>`)
    .join('');
  return `<svg class="chart-box" viewBox="0 0 ${width} ${height}" role="img" aria-label="Garis pengeluaran harian">
    <path d="${area}" fill="#dff2e6" opacity="0.7"/>
    <path d="${line}" fill="none" stroke="#1f6b45" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${labels}
  </svg>`;
}
