import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { DayStat } from '../types';
import { formatEUR } from '../lib/utils';

/** Custom SVG revenue chart with GSAP draw-in animation. */
export default function Chart({ data }: { data: DayStat[] }) {
  const pathRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const W = 640;
  const H = 220;
  const pad = 28;
  const max = Math.max(...data.map((d) => d.revenue)) * 1.15;
  const points = data.map((d, i) => ({
    x: pad + (i * (W - pad * 2)) / (data.length - 1),
    y: H - pad - (d.revenue / max) * (H - pad * 2),
    ...d,
  }));
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${points[points.length - 1].x},${H - pad} L${points[0].x},${H - pad} Z`;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !pathRef.current) return;
    const length = pathRef.current.getTotalLength();
    gsap.fromTo(
      pathRef.current,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: 1.6, ease: 'power3.out' },
    );
    gsap.fromTo(areaRef.current, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.35 });
    gsap.fromTo('.chart-dot', { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.45, stagger: 0.09, delay: 0.5, ease: 'back.out(2.2)' });
  }, [data]);

  return (
    <figure className="chart" aria-label={`Umsatzdiagramm der Woche, Höchstwert ${formatEUR(Math.max(...data.map((d) => d.revenue)))}`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img">
        <defs>
          <linearGradient id="chartLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7c5cff" />
            <stop offset="55%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#00ffa3" />
          </linearGradient>
          <linearGradient id="chartArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad} x2={W - pad} y1={H * f} y2={H * f} className="chart-grid" />
        ))}
        <path ref={areaRef} d={area} fill="url(#chartArea)" />
        <path ref={pathRef} d={line} fill="none" stroke="url(#chartLine)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.label}>
            <circle className="chart-dot" cx={p.x} cy={p.y} r="5" fill="#0b0d1f" stroke="#00ffa3" strokeWidth="2.5">
              <title>{`${p.label}: ${p.bookings} Buchungen · ${formatEUR(p.revenue)}`}</title>
            </circle>
            <text x={p.x} y={H - 6} textAnchor="middle" className="chart-label">{p.label}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
