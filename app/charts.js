// Charts for The Hearth Ledger: a donut of where November's money went and
// bars of the last six months of spending. Plain SVG built by hand — no library,
// no network, and the numbers always match the store exactly.

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function donut(rows, size) {
  const total = rows.reduce((sum, r) => sum + r.spent, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 6;
  const rInner = size / 2 - 42;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="#e8e0d2" stroke-width="36"/></svg>`;
  }
  let angle = 0;
  const slices = rows
    .filter((r) => r.spent > 0)
    .map((r) => {
      const share = r.spent / total;
      const start = angle;
      angle += share * 360;
      const end = angle;
      const gap = share > 0.02 ? 1.2 : 0;
      return `<path d="${arcPath(cx, cy, rInner, rOuter, start + gap, end - gap)}" fill="${r.color}"><title>${r.name}: $${r.spent.toFixed(0)} of $${total.toFixed(0)}</title></path>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Where November's money went">${slices}<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString('en-US')}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">spent in Nov</text></svg>`;
}

export function monthBars(history, width, height) {
  const max = Math.max(...history.map((h) => h.spent));
  const pad = { left: 8, right: 8, top: 14, bottom: 26 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const slot = innerW / history.length;
  const barW = Math.min(46, slot * 0.56);
  const bars = history
    .map((h, i) => {
      const x = pad.left + i * slot + (slot - barW) / 2;
      const hgt = (h.spent / max) * innerH;
      const y = pad.top + innerH - hgt;
      const hot = i === history.length - 1;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${hgt.toFixed(1)}" rx="6" fill="${hot ? '#c96f3f' : '#2e6b4f'}" opacity="${hot ? 1 : 0.82}"><title>${h.month}: $${h.spent.toLocaleString('en-US')}</title></rect><text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-value">$${h.spent.toLocaleString('en-US')}</text><text x="${(x + barW / 2).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="bar-label">${h.month}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by month, June to November 2026">${bars}</svg>`;
}
