import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import Chart from './components/Chart';
import { automationEvents, bookings as seedBookings, customers, services as seedServices, weekStats } from './data/seed';
import { bookingValue, computeStats, filterBookings, formatDate, formatEUR, initials, nextStatuses } from './lib/utils';
import type { Booking, BookingFilters, BookingStatus, Service, ThemeMode, ViewKey } from './types';

const Hero3D = lazy(() => import('./components/Hero3D'));

const NAV: { key: ViewKey; label: string; icon: string }[] = [
  { key: 'overview', label: 'Overview', icon: '◈' },
  { key: 'bookings', label: 'Bookings', icon: '▦' },
  { key: 'services', label: 'Services', icon: '✦' },
  { key: 'customers', label: 'Customers', icon: '◎' },
  { key: 'automation', label: 'Automation', icon: '⚡' },
  { key: 'settings', label: 'Settings', icon: '⚙' },
];

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function useCountUp(value: number, duration = 1100): number {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const obj = { n: 0 };
    const tween = gsap.to(obj, {
      n: value,
      duration: duration / 1000,
      ease: 'power3.out',
      onUpdate: () => setDisplay(Math.round(obj.n)),
    });
    return () => { tween.kill(); };
  }, [value, duration, reduced]);
  return reduced ? value : display;
}

function Kpi({ label, value, format, delta, accent }: { label: string; value: number; format?: (n: number) => string; delta: string; accent: string }) {
  const animated = useCountUp(value);
  const ref = useRef<HTMLElement>(null);
  const tilt = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
    el.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  };
  return (
    <article
      ref={ref}
      className="kpi glass tilt"
      style={{ '--accent': accent } as React.CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = ''; }}
    >
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{format ? format(animated) : animated}</strong>
      <span className="kpi-delta">{delta}</span>
    </article>
  );
}

export default function App() {
  const [view, setView] = useState<ViewKey>('overview');
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem('bod-theme') as ThemeMode) || 'dark');
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem('bod-bookings');
      return saved ? (JSON.parse(saved) as Booking[]) : seedBookings;
    } catch {
      return seedBookings;
    }
  });
  const [serviceList, setServiceList] = useState<Service[]>(seedServices);
  const [filters, setFilters] = useState<BookingFilters>({ query: '', status: 'all', serviceId: 'all', date: '' });
  const [selected, setSelected] = useState<Booking | null>(null);
  const [toast, setToast] = useState('');
  const mainRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('bod-theme', theme);
  }, [theme]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    localStorage.setItem('bod-bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    if (loading || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.reveal', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, stagger: 0.07, ease: 'power3.out' });
    }, mainRef);
    return () => ctx.revert();
  }, [view, loading]);

  useEffect(() => {
    if (selected) drawerRef.current?.focus();
  }, [selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const stats = useMemo(() => computeStats(bookings, serviceList), [bookings, serviceList]);
  const visible = useMemo(() => filterBookings(bookings, filters, customers, serviceList), [bookings, filters, serviceList]);
  const customerOf = (id: string) => customers.find((c) => c.id === id);
  const serviceOf = (id: string) => serviceList.find((s) => s.id === id);

  const changeStatus = (booking: Booking, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status } : b)));
    setSelected((prev) => (prev && prev.id === booking.id ? { ...prev, status } : prev));
    setToast(`${booking.reference} → ${STATUS_LABEL[status]}. Automation event queued.`);
    setTimeout(() => setToast(''), 3200);
  };

  const resetDemo = () => {
    setBookings(seedBookings);
    setServiceList(seedServices);
    localStorage.removeItem('bod-bookings');
    setToast('Demo data reset to the original seed.');
    setTimeout(() => setToast(''), 3200);
  };

  return (
    <div className="shell">
      <div className="mesh" aria-hidden="true" />
      <aside className="sidebar glass">
        <div className="brand">
          <span className="brand-orb" aria-hidden="true" />
          <div>
            <strong>Booking Ops</strong>
            <small>MO Studio · Demo</small>
          </div>
        </div>
        <nav aria-label="Primary">
          {NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              className={view === item.key ? 'nav-item active' : 'nav-item'}
              aria-current={view === item.key ? 'page' : undefined}
              onClick={() => setView(item.key)}
            >
              <span aria-hidden="true">{item.icon}</span> {item.label}
              {item.key === 'bookings' && stats.pending > 0 && <em className="nav-badge">{stats.pending}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="live-dot" aria-hidden="true" /> Automation online
          <small>Sample data · resets locally</small>
        </div>
      </aside>

      <main className="main" ref={mainRef}>
        <header className="topbar">
          <div>
            <p className="eyebrow">React · TypeScript · Three.js · GSAP</p>
            <h1>{NAV.find((n) => n.key === view)?.label}</h1>
          </div>
          <div className="topbar-actions">
            <span className="demo-pill">Live demo · sample data</span>
            <button type="button" className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </header>

        {loading ? (
          <div className="skeleton-wrap" aria-label="Loading dashboard">
            <div className="skeleton hero-skel" />
            <div className="kpi-row">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}</div>
            <div className="skeleton chart-skel" />
          </div>
        ) : (
          <>
            {view === 'overview' && (
              <>
                <section className="hero glass reveal">
                  <div className="hero-copy">
                    <p className="eyebrow">Operations, in orbit</p>
                    <h2>Every booking, service and automation — one living dashboard.</h2>
                    <p>
                      A modern React + TypeScript control centre for salons, restaurants and clinics:
                      real-time status workflow, revenue intelligence and automation events, wrapped in
                      glass, gradient light and interactive 3D.
                    </p>
                    <div className="hero-cta">
                      <button type="button" className="btn-primary" onClick={() => setView('bookings')}>
                        Review {stats.pending} pending bookings
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setView('automation')}>
                        View automation feed
                      </button>
                    </div>
                    <ul className="hero-stats">
                      <li><strong>{stats.occupancy}%</strong> capacity in play</li>
                      <li><strong>{formatEUR(stats.revenuePipeline)}</strong> revenue pipeline</li>
                      <li><strong>{automationEvents.length}</strong> automation events today</li>
                    </ul>
                  </div>
                  <Suspense fallback={<div className="hero3d hero3d--fallback" aria-hidden="true" />}>
                    <Hero3D />
                  </Suspense>
                </section>

                <section className="kpi-row" aria-label="Key metrics">
                  <div className="reveal"><Kpi label="Total bookings" value={stats.totalBookings} delta="+18% vs last week" accent="#7c5cff" /></div>
                  <div className="reveal"><Kpi label="Pending review" value={stats.pending} delta="Needs confirmation" accent="#ffb020" /></div>
                  <div className="reveal"><Kpi label="Revenue pipeline" value={stats.revenuePipeline} format={formatEUR} delta="Pending + confirmed" accent="#00d4ff" /></div>
                  <div className="reveal"><Kpi label="Completed revenue" value={stats.completedRevenue} format={formatEUR} delta="Settled this period" accent="#00ffa3" /></div>
                </section>

                <section className="grid-2">
                  <article className="panel glass reveal">
                    <header className="panel-head">
                      <h3>Revenue this week</h3>
                      <span>{formatEUR(weekStats.reduce((s, d) => s + d.revenue, 0))} total</span>
                    </header>
                    <Chart data={weekStats} />
                  </article>
                  <article className="panel glass reveal">
                    <header className="panel-head">
                      <h3>Next up</h3>
                      <button type="button" className="link-btn" onClick={() => setView('bookings')}>All bookings →</button>
                    </header>
                    <ul className="mini-list">
                      {visible.filter((b) => b.status === 'pending' || b.status === 'confirmed').slice(0, 5).map((b) => (
                        <li key={b.id}>
                          <button type="button" className="mini-row" onClick={() => setSelected(b)}>
                            <span className="avatar" aria-hidden="true">{initials(customerOf(b.customerId)?.name ?? '?')}</span>
                            <span className="mini-main">
                              <strong>{customerOf(b.customerId)?.name}</strong>
                              <small>{serviceOf(b.serviceId)?.name} · {formatDate(b.date)} {b.time}</small>
                            </span>
                            <span className={`status status-${b.status}`}>{STATUS_LABEL[b.status]}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </article>
                </section>
              </>
            )}

            {view === 'bookings' && (
              <section className="panel glass reveal">
                <div className="filters" role="search">
                  <label>
                    Search
                    <input
                      type="search"
                      placeholder="Name, reference, service…"
                      value={filters.query}
                      onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                    />
                  </label>
                  <label>
                    Status
                    <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value as BookingFilters['status'] })}>
                      <option value="all">All statuses</option>
                      {(Object.keys(STATUS_LABEL) as BookingStatus[]).map((s) => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Service
                    <select value={filters.serviceId} onChange={(e) => setFilters({ ...filters, serviceId: e.target.value })}>
                      <option value="all">All services</option>
                      {serviceList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </label>
                  <label>
                    Date
                    <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
                  </label>
                  <button type="button" className="btn-ghost" onClick={() => setFilters({ query: '', status: 'all', serviceId: 'all', date: '' })}>
                    Clear
                  </button>
                </div>

                {visible.length === 0 ? (
                  <div className="empty">
                    <strong>No bookings match those filters.</strong>
                    <p>Try a wider date range or clear the search.</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Reference</th><th>Customer</th><th>Service</th><th>When</th><th>Guests</th><th>Value</th><th>Status</th><th><span className="sr-only">Open</span></th></tr>
                      </thead>
                      <tbody>
                        {visible.map((b) => (
                          <tr key={b.id}>
                            <td><code>{b.reference}</code></td>
                            <td>{customerOf(b.customerId)?.name}</td>
                            <td>{serviceOf(b.serviceId)?.name}</td>
                            <td>{formatDate(b.date)} · {b.time}</td>
                            <td>{b.guests}</td>
                            <td>{formatEUR(bookingValue(b, serviceList))}</td>
                            <td><span className={`status status-${b.status}`}>{STATUS_LABEL[b.status]}</span></td>
                            <td><button type="button" className="link-btn" onClick={() => setSelected(b)} aria-label={`Open booking ${b.reference}`}>Open →</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className="panel-foot">{visible.length} of {bookings.length} bookings · changes persist in your browser (localStorage)</p>
              </section>
            )}

            {view === 'services' && (
              <section className="cards reveal" aria-label="Services">
                {serviceList.map((s) => (
                  <article key={s.id} className="service-card glass tilt" style={{ '--accent': s.color } as React.CSSProperties}>
                    <header>
                      <span className="service-dot" aria-hidden="true" />
                      <div><h3>{s.name}</h3><small>{s.category} · {s.durationMin} min · capacity {s.capacity}</small></div>
                      <strong>{formatEUR(s.price)}</strong>
                    </header>
                    <div className="meter" aria-label={`${s.bookingsThisWeek} bookings this week`}>
                      <span style={{ width: `${Math.min(100, s.bookingsThisWeek * 2.4)}%` }} />
                    </div>
                    <footer>
                      <span>{s.bookingsThisWeek} bookings / week</span>
                      <button
                        type="button"
                        className={s.active ? 'toggle on' : 'toggle'}
                        aria-pressed={s.active}
                        onClick={() => setServiceList((prev) => prev.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x)))}
                      >
                        {s.active ? 'Active' : 'Paused'}
                      </button>
                    </footer>
                  </article>
                ))}
              </section>
            )}

            {view === 'customers' && (
              <section className="panel glass reveal">
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Customer</th><th>Segment</th><th>Visits</th><th>Lifetime value</th><th>Last visit</th></tr></thead>
                    <tbody>
                      {[...customers].sort((a, b) => b.lifetimeValue - a.lifetimeValue).map((c) => (
                        <tr key={c.id}>
                          <td>
                            <span className="customer-cell">
                              <span className="avatar" aria-hidden="true">{initials(c.name)}</span>
                              <span><strong>{c.name}</strong><small>{c.email}</small></span>
                            </span>
                          </td>
                          <td><span className={`segment segment-${c.segment.toLowerCase()}`}>{c.segment}</span></td>
                          <td>{c.visits}</td>
                          <td>{formatEUR(c.lifetimeValue)}</td>
                          <td>{formatDate(c.lastVisit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {view === 'automation' && (
              <section className="panel glass reveal">
                <header className="panel-head">
                  <h3>Automation events</h3>
                  <span>Confirmations · reminders · CRM · webhooks</span>
                </header>
                <ul className="event-list">
                  {automationEvents.map((ev) => (
                    <li key={ev.id} className="event-row">
                      <span className={`event-icon event-${ev.kind}`} aria-hidden="true">⚡</span>
                      <span className="mini-main"><strong>{ev.title}</strong><small>{ev.detail}</small></span>
                      <span className="event-time">{ev.time}</span>
                      <span className={`status status-${ev.status === 'delivered' ? 'confirmed' : ev.status === 'queued' ? 'pending' : 'cancelled'}`}>{ev.status}</span>
                    </li>
                  ))}
                </ul>
                <p className="panel-foot">In production these events post to n8n / Make / your CRM via signed webhooks. Demo feed is simulated.</p>
              </section>
            )}

            {view === 'settings' && (
              <section className="panel glass reveal settings">
                <h3>Workspace settings</h3>
                <label className="setting-row">
                  <span><strong>Appearance</strong><small>Dark glass or light studio</small></span>
                  <button type="button" className="btn-ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                    Switch to {theme === 'dark' ? 'light' : 'dark'}
                  </button>
                </label>
                <label className="setting-row">
                  <span><strong>Demo data</strong><small>Booking changes persist in localStorage only</small></span>
                  <button type="button" className="btn-ghost" onClick={resetDemo}>Reset demo data</button>
                </label>
                <div className="setting-row">
                  <span><strong>Motion &amp; 3D</strong><small>Respects prefers-reduced-motion; WebGL falls back gracefully</small></span>
                  <span className="status status-confirmed">Guarded</span>
                </div>
                <div className="setting-row">
                  <span><strong>Built by</strong><small>Mohamed Eleiwa · Frontend Developer &amp; Web Designer · Remote / Stuttgart</small></span>
                  <a className="link-btn" href="https://mohamedeleiwa.github.io/portfolio/" target="_blank" rel="noreferrer">Portfolio →</a>
                </div>
              </section>
            )}
          </>
        )}

        <footer className="footer">
          Booking Ops Dashboard · Concept portfolio project with sample data · No real bookings or payments are processed.
        </footer>
      </main>

      <nav className="mobile-nav glass" aria-label="Primary mobile">
        {NAV.map((item) => (
          <button key={item.key} type="button" className={view === item.key ? 'active' : ''} aria-current={view === item.key ? 'page' : undefined} onClick={() => setView(item.key)}>
            <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
          </button>
        ))}
      </nav>

      {selected && (
        <div className="drawer-backdrop" onClick={() => setSelected(null)}>
          <div
            className="drawer glass"
            role="dialog"
            aria-modal="true"
            aria-label={`Booking ${selected.reference}`}
            ref={drawerRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="drawer-head">
              <div>
                <p className="eyebrow">{selected.reference} · {selected.channel}</p>
                <h2>{customerOf(selected.customerId)?.name}</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setSelected(null)} aria-label="Close booking details">✕</button>
            </header>
            <dl className="detail-grid">
              <div><dt>Service</dt><dd>{serviceOf(selected.serviceId)?.name}</dd></div>
              <div><dt>When</dt><dd>{formatDate(selected.date)} · {selected.time}</dd></div>
              <div><dt>Guests</dt><dd>{selected.guests}</dd></div>
              <div><dt>Value</dt><dd>{formatEUR(bookingValue(selected, serviceList))}</dd></div>
              <div><dt>Email</dt><dd>{customerOf(selected.customerId)?.email}</dd></div>
              <div><dt>Phone</dt><dd>{customerOf(selected.customerId)?.phone}</dd></div>
              <div><dt>Status</dt><dd><span className={`status status-${selected.status}`}>{STATUS_LABEL[selected.status]}</span></dd></div>
              <div><dt>Segment</dt><dd>{customerOf(selected.customerId)?.segment}</dd></div>
            </dl>
            {selected.notes && <p className="notes">“{selected.notes}”</p>}
            <div className="drawer-actions">
              {nextStatuses(selected.status).map((s) => (
                <button key={s} type="button" className={s === 'cancelled' ? 'btn-danger' : 'btn-primary'} onClick={() => changeStatus(selected, s)}>
                  Mark {STATUS_LABEL[s].toLowerCase()}
                </button>
              ))}
              {nextStatuses(selected.status).length === 0 && <p className="panel-foot">This booking is complete. No further transitions.</p>}
            </div>
            <p className="panel-foot">Status changes queue confirmation / reminder / CRM automation events.</p>
          </div>
        </div>
      )}

      {toast && <div className="toast glass" role="status">{toast}</div>}
    </div>
  );
}
