/** Simple SVG donut. parts: [{ value, color, label }] */
export default function Donut({ parts, size = 180, stroke = 26, center, sub }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  const live = parts.filter((p) => p.value > 0);
  const total = live.reduce((a, p) => a + p.value, 0) || 1;
  let off = 0;
  return (
    <svg className="donut" viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={live.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(', ')}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {live.map((p) => {
          const l = (C * p.value) / total;
          const el = <circle key={p.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={stroke} strokeDasharray={`${Math.max(0.5, l - (live.length > 1 ? 1.5 : 0))} ${C}`} strokeDashoffset={-off} style={{ transition: 'stroke-dasharray .5s, stroke-dashoffset .5s' }} />;
          off += l;
          return el;
        })}
      </g>
      {center && <text x="50%" y="48%" textAnchor="middle" className="dn-c">{center}</text>}
      {sub && <text x="50%" y="60%" textAnchor="middle" className="dn-s">{sub}</text>}
    </svg>
  );
}
