'use client';

/**
 * The module index of the home page as a board of live tiles. Owner, 2026-12-05: «сделай их интерактивными… при
 * нажатии раскрывал и на понятном месте большим Х либо нажатием куда-то закрывал, без переходов, чтоб назад не надо
 * было идти… более живым, как будто игру играешь».
 *
 * - Every tile plays a small picture of what its module does (ModuleMinis.tsx).
 * - A tile opens as a card over the page: nothing navigates, the page stays where it was. The card closes by the
 *   big button in its corner, by a click outside it and by Esc; ← → walk through the modules without closing.
 * - Every module plays its live scene in the card (the picture stays as the fallback while the scene loads). The
 *   scene does not pause under the pointer here: the card opens under the cursor, and a paused scene reads as a
 *   picture. The text is product-map copy, or moduleCopy.ts where the map says too little to explain the module.
 * - Tiles stay links to the module's page: without JavaScript, and for search engines, the index works as before.
 */
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus, X } from 'lucide-react';
import { DOMAINS, MODULES, type Lang } from '@/lib/product-map';
import type { LiveKind } from './scenes/LiveScene';
import { MINI } from './ModuleMinis';
import { MODULE_COPY } from './moduleCopy';

const LiveScene = lazy(() => import('./scenes/LiveScene').then((m) => ({ default: m.LiveScene })));

type T3 = Record<Lang, string>;
const L = (az: string, ru: string, en: string): T3 => ({ az, ru, en });
export type DeckGroup = { title: T3; sep?: true; live: string[] };
export type DeckEntry = { name: T3; line: T3; href: (lang: Lang) => string };

/** What the opened card shows: the live scene (if the module has one), the paragraph and the list of what is inside.
 * `about` is a module id or `d:<domain id>` of lib/product-map.ts; `inside` are module ids (one id → its capabilities). */
const DETAIL: Record<string, { scene?: { kind: LiveKind; variant?: string }; about?: string; inside: string[] }> = {
  satis: { scene: { kind: 'sales' }, about: 'd:sales', inside: ['leads', 'deals', 'quotes', 'sequences', 'forecast', 'sales-settings', 'web-to-lead'] },
  techizat: { scene: { kind: 'supply' }, about: 'd:supply', inside: ['purchase-requests', 'purchase-orders', 'deal-margin', 'purchasing-reports'] },
  muqavile: { scene: { kind: 'contract' }, about: 'd:contracts', inside: ['contract-registry', 'contract-templates', 'contract-requests', 'contract-signing', 'contract-after', 'contract-lifecycle'] },
  gorus: { scene: { kind: 'booking' }, about: 'd:booking', inside: ['booking-link', 'booking-whatsapp', 'booking-day'] },
  maliyye: { scene: { kind: 'invoice' }, about: 'd:finance', inside: ['invoices', 'profitability'] },
  loyalliq: { scene: { kind: 'loyalty' }, inside: ['loyalty-builder', 'loyalty-dashboard'] },
  omni: { scene: { kind: 'inbox' }, about: 'd:omni', inside: ['inbox', 'channels', 'auto-replies', 'business-hours', 'web-chat', 'ai-agent-settings', 'ai-training', 'inbox-analytics'] },
  zeng: { scene: { kind: 'orders' }, about: 'phone-orders', inside: ['voip-journal', 'call-insights', 'phone-orders'] },
  destek: { scene: { kind: 'support' }, about: 'd:support', inside: ['service-desk', 'sla-routing', 'complaints', 'agent-workspace', 'knowledge-portal'] },
  brend: { scene: { kind: 'brand' }, about: 'd:social', inside: ['social-sources', 'social-findings', 'social-reports'] },
  marketinq: { scene: { kind: 'marketing' }, about: 'd:marketing', inside: ['campaigns', 'email', 'ad-conversions', 'events', 'surveys', 'abm'] },
  lovhe: { scene: { kind: 'tasks' }, about: 'tasks-projects', inside: ['tasks-projects'] },
  sahe: { scene: { kind: 'field' }, about: 'd:field', inside: ['field-routes', 'field-points', 'field-control'] },
  tabel: { scene: { kind: 'time' }, about: 'workforce', inside: ['workforce'] },
  analitika: { scene: { kind: 'analytics' }, about: 'd:analytics', inside: ['reports', 'kpi-arena', 'davinci-center'] },
  ziyaretci: { scene: { kind: 'visitors' }, about: 'visitor-analytics', inside: ['visitor-analytics'] },
  qiymet: { scene: { kind: 'price' }, about: 'price-monitoring', inside: ['price-monitoring'] },
  satinalma: { scene: { kind: 'tender' }, about: 'procurement', inside: ['procurement'] },
};

const UI = {
  hint: L('İstənilən plitəyə toxunun: modul elə buradaca açılır, səhifədən çıxmırsınız.', 'Нажмите на любую плитку: модуль раскроется прямо здесь, со страницы вы не уходите.', 'Tap any tile: the module opens right here, and you stay on the page.'),
  all: L('Hamısı', 'Все', 'All'),
  open: L('Aç', 'Открыть', 'Open'),
  close: L('Bağla', 'Закрыть', 'Close'),
  inside: L('İçində nə var', 'Что внутри', 'What is inside'),
  demo: L('Demoya yazılın', 'Записаться на демо', 'Book a demo'),
  page: L('Modulun səhifəsi', 'Страница модуля', 'The module page'),
  prev: L('Əvvəlki modul', 'Предыдущий модуль', 'Previous module'),
  next: L('Növbəti modul', 'Следующий модуль', 'Next module'),
  filter: L('Qruplar', 'Группы', 'Groups'),
  seen: (n: number, all: number) => L(`Açılıb: ${n} / ${all}`, `Открыто: ${n} из ${all}`, `Opened: ${n} of ${all}`),
  done: L('Hamısına baxdınız ✓', 'Вы открыли все ✓', 'You have opened them all ✓'),
};

const byId = new Map(MODULES.map((m) => [m.id, m]));
const aboutOf = (key: string, lang: Lang) => {
  const own = MODULE_COPY[key]?.about;
  if (own) return own[lang];
  const a = DETAIL[key]?.about;
  if (!a) return '';
  return a.startsWith('d:') ? DOMAINS.find((d) => d.id === a.slice(2))?.summary[lang] ?? '' : byId.get(a)?.description[lang] ?? '';
};
const insideOf = (key: string, lang: Lang) => {
  const own = MODULE_COPY[key]?.inside;
  if (own) return own.map((x) => x[lang]);
  const ids = DETAIL[key]?.inside ?? [];
  if (ids.length === 1) return byId.get(ids[0])?.capabilities.map((c) => c[lang]) ?? [];
  return ids.map((id) => byId.get(id)?.title[lang]).filter((x): x is string => !!x);
};

const SEEN_KEY = 'ld-modules-opened';
const EASE = 'cubic-bezier(.16,1,.3,1)';

export function ModuleDeck({ lang, groups, index, lineup, demoHref }: { lang: Lang; groups: DeckGroup[]; index: Record<string, DeckEntry>; lineup: string[]; demoHref: string }) {
  const keys = groups.flatMap((g) => g.live.filter((k) => lineup.includes(k) && index[k] && MINI[k]));
  const groupOf = (k: string) => groups.findIndex((g) => g.live.includes(k));
  const [open, setOpen] = useState<string | null>(null);
  const [dir, setDir] = useState(0); // which way the card's content came from: -1 previous, 1 next, 0 just opened
  const [seen, setSeen] = useState<string[]>([]);
  const [filter, setFilter] = useState(-1);
  const [live, setLive] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const grew = useRef(false);

  useEffect(() => {
    try { const raw = JSON.parse(window.localStorage.getItem(SEEN_KEY) || '[]'); if (Array.isArray(raw)) setSeen(raw.filter((x) => typeof x === 'string')); } catch { /* private window: the board works without it */ }
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tileOf = (k: string) => rootRef.current?.querySelector<HTMLElement>(`[data-mod="${k}"]`) ?? null;
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const show = (k: string, d = 0) => {
    setDir(d); setOpen(k);
    setSeen((prev) => {
      if (prev.includes(k)) return prev;
      const next = [...prev, k];
      try { window.localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch { /* see above */ }
      return next;
    });
  };

  const close = useCallback(() => {
    if (closing.current || !open) return;
    const card = cardRef.current, tile = tileOf(open);
    const finish = () => { closing.current = false; grew.current = false; setOpen(null); tile?.focus({ preventScroll: true }); };
    if (!card || !tile || calm()) { finish(); return; }
    closing.current = true;
    const a = card.getBoundingClientRect(), b = tile.getBoundingClientRect();
    backRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    card.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`, opacity: 0.2 }], { duration: 300, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).onfinish = finish;
  }, [open]);

  // The card grows out of the tile it belongs to.
  useLayoutEffect(() => {
    if (!open || grew.current) return;
    grew.current = true;
    const card = cardRef.current, tile = tileOf(open);
    if (!card || !tile || calm()) return;
    const a = card.getBoundingClientRect(), b = tile.getBoundingClientRect();
    card.animate([{ transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: EASE });
    backRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }, [open]);

  // While the card is open: the page behind does not scroll, Esc closes, ← → change the module.
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { o: html.style.overflow, p: html.style.paddingRight };
    html.style.overflow = 'hidden';
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    cardRef.current?.querySelector<HTMLElement>('.mx-x')?.focus({ preventScroll: true });
    return () => { html.style.overflow = prev.o; html.style.paddingRight = prev.p; };
  }, [isOpen]);

  const step = useCallback((d: number) => {
    if (!open) return;
    const i = keys.indexOf(open);
    show(keys[(i + d + keys.length) % keys.length], d);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, keys.join()]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (document.querySelector('.modal-backdrop')) return; // the demo form is on top: its own Esc closes it
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, close, step]);

  const onTile = (e: MouseEvent, k: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // a new tab is still a new tab
    e.preventDefault();
    show(k);
  };
  // The tile leans toward the pointer a little, like a card in the hand.
  const tilt = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
    el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
  };
  const untilt = (e: PointerEvent<HTMLAnchorElement>) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); };
  // Tab stays inside the open card.
  const trap = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const f = Array.from(cardRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? []).filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const total = keys.length;
  const opened = seen.filter((k) => keys.includes(k)).length;
  const cur = open ? index[open] : null;
  const curI = open ? keys.indexOf(open) : -1;
  const det = open ? DETAIL[open] : undefined;
  const page = cur ? cur.href(lang) : '';
  const prevK = open ? keys[(curI - 1 + total) % total] : '', nextK = open ? keys[(curI + 1) % total] : '';

  return (
    <div className={`mx${live && !isOpen ? ' live' : ''}`} ref={rootRef}>
      <div className="mx-bar">
        <div className="mx-chips" role="group" aria-label={UI.filter[lang]}>
          <button type="button" aria-pressed={filter === -1} onClick={() => setFilter(-1)}>{UI.all[lang]}</button>
          {groups.map((g, i) => <button key={g.title.az} type="button" data-g={i} aria-pressed={filter === i} onClick={() => setFilter(filter === i ? -1 : i)}><i />{g.title[lang]}</button>)}
        </div>
        <div className="mx-score" aria-live="polite">
          <span>{opened === total ? UI.done[lang] : UI.seen(opened, total)[lang]}</span>
          <span className="mx-pips" aria-hidden="true">{keys.map((k) => <i key={k} className={seen.includes(k) ? 'on' : ''} />)}</span>
        </div>
      </div>
      <p className="mx-hint">{UI.hint[lang]}</p>
      <ul className="mx-grid">
        {keys.map((k, i) => {
          const g = groupOf(k);
          return (
            <li key={k} className={filter !== -1 && filter !== g ? 'dim' : ''}>
              <a className="mx-tile" data-mod={k} data-g={g} href={index[k].href(lang)} aria-haspopup="dialog" onClick={(e) => onTile(e, k)} onPointerMove={tilt} onPointerLeave={untilt} style={{ ['--mm-d' as string]: `${-((i * 1.37) % 7).toFixed(2)}s` }}>
                <span className="mx-art">{MINI[k]}</span>
                <span className="mx-body">
                  <b>{index[k].name[lang]}{seen.includes(k) && <i className="mx-seen" aria-hidden="true"><Check size={11} /></i>}</b>
                  <span className="mx-line">{index[k].line[lang]}</span>
                  <span className="mx-open"><em>{UI.open[lang]}</em><Plus size={16} aria-hidden="true" /></span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      {open && cur && (
        <div className="mx-ov">
          <div className="mx-back" ref={backRef} onClick={close} />
          <div className="mx-card" ref={cardRef} role="dialog" aria-modal="true" aria-labelledby="mx-ttl" data-g={groupOf(open)} onKeyDown={trap}>
            <header className="mx-top">
              <span className="mx-tag"><i />{groups[groupOf(open)]?.title[lang]}<b>{curI + 1} / {total}</b></span>
              <span className="mx-nav">
                <button type="button" onClick={() => step(-1)} aria-label={`${UI.prev[lang]}: ${index[prevK].name[lang]}`}><ArrowLeft size={18} aria-hidden="true" /><span>{index[prevK].name[lang]}</span></button>
                <button type="button" onClick={() => step(1)} aria-label={`${UI.next[lang]}: ${index[nextK].name[lang]}`}><span>{index[nextK].name[lang]}</span><ArrowRight size={18} aria-hidden="true" /></button>
              </span>
              <button type="button" className="mx-x" onClick={close}><span>{UI.close[lang]}</span><X size={26} aria-hidden="true" /></button>
            </header>
            <div className={`mx-main${dir > 0 ? ' fwd' : dir < 0 ? ' back' : ''}`} key={open}>
              <div className={`mx-stage${det?.scene ? ' has-scene' : ''}`} data-nohover="">
                {det?.scene
                  ? <Suspense fallback={<div className="mx-bigart">{MINI[open]}</div>}><LiveScene kind={det.scene.kind} variant={det.scene.variant} lang={lang} /></Suspense>
                  : <div className="mx-bigart">{MINI[open]}</div>}
              </div>
              <div className="mx-info">
                <h3 id="mx-ttl">{cur.name[lang]}</h3>
                <p className="mx-lead">{cur.line[lang]}</p>
                {aboutOf(open, lang) && <p className="mx-about">{aboutOf(open, lang)}</p>}
                <div className="mx-in-h">{UI.inside[lang]}</div>
                <ul className="mx-in">{insideOf(open, lang).map((x) => <li key={x}><Check size={15} aria-hidden="true" />{x}</li>)}</ul>
                <div className="mx-cta">
                  <a className="mx-btn main" href={demoHref}>{UI.demo[lang]}</a>
                  {!page.startsWith('#') && <a className="mx-btn" href={page}>{UI.page[lang]}<ArrowUpRight size={17} aria-hidden="true" /></a>}
                </div>
                <button type="button" className="mx-next" onClick={() => step(1)}>
                  <span className="mx-next-art" data-g={groupOf(nextK)}>{MINI[nextK]}</span>
                  <span className="mx-next-t"><em>{UI.next[lang]}</em><b>{index[nextK].name[lang]}</b></span>
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
