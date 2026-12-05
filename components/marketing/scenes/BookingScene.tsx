'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Online booking, live: the customer's WhatsApp and the CRM day calendar running one booking end to end.
 * The customer asks for tomorrow, the booking bot reads the real calendar and offers three free times as
 * buttons («13:00 · Günay»), one tap books, the booking lands in that specialist's column with a new client
 * card, and before the visit the reminder with «Coming / Reschedule / Cancel» buttons goes out.
 * Wording of the bot and the reminder follows the product (booking/whatsapp-agent.ts, whatsapp-reminders.ts).
 * Variant `clinic`: the same mechanism with doctors and a patient. All names and figures are made up.
 */

type Variant = 'salon' | 'clinic';
/** [column, start, minutes, client, service index] */
type Ev = [number, string, number, string, number];
type Data = { earlier: number[]; biz: string; ini: string; who: string; tel: string; staff: string[]; short: string[]; spec?: number[]; dur: number; ev: Ev[]; offer: [number, string][]; pick: number; addr: string };

const D: Record<Variant, Data> = {
  salon: {
    earlier: [3, 12, 6, 9, 4],
    biz: 'Salon «Nərgiz»', ini: 'N', who: 'Aysel K.', tel: '+994 50 *** ** 27', staff: ['Leyla', 'Günay', 'Sevinc'], short: ['Leyla', 'Günay', 'Sevinc'], dur: 60, addr: 'Nizami küç. 41',
    ev: [[0, '09:30', 60, 'Nərmin A.', 0], [0, '12:30', 90, 'Səbinə R.', 3], [0, '14:30', 60, 'Ülviyyə H.', 0], [0, '17:00', 60, 'Lalə M.', 2],
      [1, '09:00', 60, 'Kamilə S.', 1], [1, '10:30', 60, 'Aytən Q.', 0], [1, '11:30', 60, 'Rəna D.', 2], [1, '14:30', 90, 'Röya N.', 3], [1, '16:30', 60, 'Gülnar İ.', 0],
      [2, '09:30', 90, 'Zəhra V.', 3], [2, '12:00', 60, 'Fidan T.', 1], [2, '13:30', 60, 'Mələk C.', 0], [2, '15:00', 60, 'Nigar Ş.', 2], [2, '17:30', 60, 'Elnarə B.', 1]],
    offer: [[0, '11:00'], [1, '13:00'], [0, '16:00']], pick: 1,
  },
  clinic: {
    earlier: [6, 15, 9, 13, 7],
    biz: '«Mərcan Klinik»', ini: 'M', who: 'Fərid N.', tel: '+994 55 *** ** 63', staff: ['Dr. Nigar Ə.', 'Dr. Rauf H.', 'Dr. Səbinə Q.'], short: ['Dr. Nigar', 'Dr. Rauf', 'Dr. Səbinə'], spec: [0, 0, 1], dur: 30, addr: 'Təbriz küç. 18',
    ev: [[0, '09:00', 30, 'Vüqar M.', 0], [0, '09:30', 30, 'Səidə K.', 3], [0, '10:30', 30, 'Anar B.', 0], [0, '12:00', 60, 'Elmira H.', 0], [0, '14:00', 30, 'Lətafət Ş.', 3], [0, '15:00', 30, 'Ramin Ə.', 0], [0, '17:30', 60, 'Könül Y.', 0],
      [1, '09:00', 60, 'Zaur T.', 0], [1, '10:30', 60, 'İlahə P.', 3], [1, '11:30', 30, 'Murad S.', 0], [1, '13:30', 30, 'Gülşən A.', 0], [1, '14:30', 60, 'Emin R.', 3], [1, '16:00', 60, 'Nərgiz F.', 0],
      [2, '09:30', 60, 'Tahir Q.', 2], [2, '11:00', 30, 'Sevda M.', 1], [2, '12:30', 60, 'Kamal H.', 2], [2, '14:00', 30, 'Aidə N.', 1], [2, '15:30', 60, 'Rövşən B.', 2], [2, '17:00', 30, 'Ofelya D.', 1]],
    offer: [[0, '11:00'], [1, '13:00'], [0, '16:00']], pick: 1,
  },
};

type Words = { ask: string; svc: string; svcs: string[]; spec: string[]; title: string; staffW: string; count: string; was: [string, string, number] };
const W: Record<Variant, Record<Lang, Words>> = {
  salon: {
    az: { ask: 'Salam! Sabah manikürə gəlmək olar?', svc: 'Manikür', svcs: ['Manikür', 'Saç kəsimi', 'Pedikür', 'Saç boyası'], spec: [], title: 'Yazılışlar', staffW: 'Usta', count: 'yazılış', was: ['Salam! Cümə saç kəsiminə yer var?', 'Saç kəsimi', 0] },
    ru: { ask: 'Здравствуйте! Можно завтра на маникюр?', svc: 'Маникюр', svcs: ['Маникюр', 'Стрижка', 'Педикюр', 'Окрашивание'], spec: [], title: 'Записи', staffW: 'Мастер', count: 'записей', was: ['Здравствуйте! В пятницу есть место на стрижку?', 'Стрижка', 0] },
    en: { ask: 'Hi! Can I come in for a manicure tomorrow?', svc: 'Manicure', svcs: ['Manicure', 'Haircut', 'Pedicure', 'Hair colour'], spec: [], title: 'Bookings', staffW: 'Specialist', count: 'booked', was: ['Hi! Any time for a haircut on Friday?', 'Haircut', 0] },
  },
  clinic: {
    az: { ask: 'Salam! Sabah terapevtə yazılmaq olar?', svc: 'Terapevt qəbulu', svcs: ['Terapevt', 'Kardioloq', 'EKQ', 'Təkrar qəbul'], spec: ['Terapevt', 'Kardioloq'], title: 'Qəbullar', staffW: 'Həkim', count: 'qəbul', was: ['Salam! Cümə EKQ-yə yazılmaq olar?', 'EKQ', 2] },
    ru: { ask: 'Здравствуйте! Можно к терапевту на завтра?', svc: 'Приём терапевта', svcs: ['Терапевт', 'Кардиолог', 'ЭКГ', 'Повторный'], spec: ['Терапевт', 'Кардиолог'], title: 'Приёмы', staffW: 'Врач', count: 'приёмов', was: ['Здравствуйте! Можно в пятницу на ЭКГ?', 'ЭКГ', 2] },
    en: { ask: 'Hello! Can I see a GP tomorrow?', svc: 'GP appointment', svcs: ['GP', 'Cardiology', 'ECG', 'Follow-up'], spec: ['GP', 'Cardiologist'], title: 'Appointments', staffW: 'Doctor', count: 'booked', was: ['Hello! Can I book an ECG on Friday?', 'ECG', 2] },
  },
};

const T = {
  az: { dshort: '5 dekabr', hd: ['12 noyabr', '15 noyabr', '15 noyabr, 11:00'], thanks: 'Təşəkkürlər! 🙏', earlier: [['Xatırlatma getdi · 17:00', '{w} · sabah {t}'], ['Yeni yazılış · Instagram', '{w} · sabah {t}'], ['Vaxtı dəyişdi · WhatsApp', '{w} · {t}-a keçdi'], ['Yeni yazılış · sayt', '{w} · sabah {t}'], ['Xatırlatma getdi · 16:00', '{w} · sabah {t}']], min: 'dəq', tmr: 'Sabah', today: 'Bu gün', yest: 'Dünən', acc: 'Biznes hesabı', note: 'Bu biznes söhbət üçün Meta-nın təhlükəsiz xidmətindən istifadə edir.', free: 'Sabah boş vaxtlar:', hold: 'Vaxt 15 dəqiqə sizin üçün saxlanılır', booked: 'Yazıldınız ✅', addr: 'Ünvan', rem: 'Yazılışınızı xatırladırıq.', at: 'bu gün', tap: 'Bir düyməyə toxunun', btn: ['Gəlirəm', 'Vaxtı dəyişmək', 'Ləğv etmək'], thx: 'Gözləyirik ✅', typing: 'yazır…', msg: 'Mesaj', bot: 'Yazılış botu · WhatsApp', on: 'aktiv', botS: 'Vaxtı yalnız real təqvimdən təklif edir', chk: 'Təqvimə baxır · 3 boş vaxt', nb: 'Yeni yazılış · WhatsApp', card: 'Müştəri kartı yaradıldı', sent: 'Xatırlatma getdi · 10:00', sentS: '3 saat əvvəl · düymələrlə', came: '«Gəlirəm» dedi', cameS: 'Gəlişi təsdiqləndi', freeL: 'boş', newT: 'yeni', remT: 'xatırladıldı ✓', comeT: 'gəlir ✓', steps: ['Sual', 'Boş vaxtlar', 'Yazılış CRM-də', 'Xatırlatma'], label: 'Canlı nümunə: müştərinin WhatsApp-ı və CRM-də günün təqvimi' },
  ru: { dshort: '5 декабря', hd: ['12 ноября', '15 ноября', '15 ноября, 11:00'], thanks: 'Спасибо! 🙏', earlier: [['Напоминание ушло · 17:00', '{w} · завтра {t}'], ['Новая запись · Instagram', '{w} · завтра {t}'], ['Перенос · WhatsApp', '{w} · теперь {t}'], ['Новая запись · сайт', '{w} · завтра {t}'], ['Напоминание ушло · 16:00', '{w} · завтра {t}']], min: 'мин', tmr: 'Завтра', today: 'Сегодня', yest: 'Вчера', acc: 'Бизнес-аккаунт', note: 'Этот бизнес ведёт чат через защищённый сервис Meta.', free: 'Завтра свободно:', hold: 'Держим время за вами 15 минут', booked: 'Вы записаны ✅', addr: 'Адрес', rem: 'Напоминаем о вашей записи.', at: 'сегодня', tap: 'Нажмите кнопку', btn: ['Приду', 'Перенести', 'Отменить'], thx: 'Ждём вас ✅', typing: 'печатает…', msg: 'Сообщение', bot: 'Бот записи · WhatsApp', on: 'включён', botS: 'Предлагает только время из календаря', chk: 'Смотрит календарь · 3 свободных', nb: 'Новая запись · WhatsApp', card: 'Создана карточка клиента', sent: 'Напоминание ушло · 10:00', sentS: 'за 3 часа · с кнопками', came: 'ответил(а) «Приду»', cameS: 'Визит подтверждён', freeL: 'свободно', newT: 'новая', remT: 'напомнили ✓', comeT: 'придёт ✓', steps: ['Вопрос', 'Свободное время', 'Запись в CRM', 'Напоминание'], label: 'Живой пример: WhatsApp клиента и календарь дня в CRM' },
  en: { dshort: '5 Dec', hd: ['12 Nov', '15 Nov', '15 Nov, 11:00'], thanks: 'Thank you! 🙏', earlier: [['Reminder sent · 17:00', '{w} · tomorrow {t}'], ['New booking · Instagram', '{w} · tomorrow {t}'], ['Rescheduled · WhatsApp', '{w} · moved to {t}'], ['New booking · website', '{w} · tomorrow {t}'], ['Reminder sent · 16:00', '{w} · tomorrow {t}']], min: 'min', tmr: 'Tomorrow', today: 'Today', yest: 'Yesterday', acc: 'Business account', note: 'This business uses a secure service from Meta to manage this chat.', free: 'Free tomorrow:', hold: 'We hold the time for you for 15 minutes', booked: 'You’re booked ✅', addr: 'Address', rem: 'A reminder about your visit.', at: 'today', tap: 'Tap a button', btn: ['Coming', 'Reschedule', 'Cancel'], thx: 'See you ✅', typing: 'typing…', msg: 'Message', bot: 'Booking bot · WhatsApp', on: 'on', botS: 'Offers only time free in the calendar', chk: 'Reading the calendar · 3 free', nb: 'New booking · WhatsApp', card: 'Client card created', sent: 'Reminder sent · 10:00', sentS: '3 hours ahead · with buttons', came: 'replied “Coming”', cameS: 'Visit confirmed', freeL: 'free', newT: 'new', remT: 'reminded ✓', comeT: 'coming ✓', steps: ['Question', 'Free times', 'Booked in CRM', 'Reminder'], label: 'Live sample: the customer’s WhatsApp and the day calendar in the CRM' },
} as const;

// The loop, in ms.
const ASK = 500, CHECK = 1500, OFFER = 3700, TAP = 6100, PICK = 6400, BOOK = 6900, CONF = 7600, SKIP = 11800, REM = 13000, TAP2 = 15600, COME = 15900, THX = 16700;
const TOTAL = 23500;
const STILL = 20000;
const START = 540, SPAN = 600; // grid 09:00–19:00
const HUES = ['#6b7bd6', '#2f9e8f', '#b06ab3'];
const mins = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const pos = (s: string, d: number) => ({ top: `${((mins(s) - START) / SPAN) * 100}%`, height: `${(d / SPAN) * 100}%` });
const fade = (t: number, a: number) => { const k = ease(span(t, a, a + 320)); return { opacity: k, transform: `translateY(${(1 - k) * 8}px)` }; };

type Line = { at: number; me?: boolean; chip?: string; body?: ReactNode; time?: string; btns?: string[]; hit?: number; hitAt?: number };

export function BookingScene({ lang, variant }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const v: Variant = variant === 'clinic' ? 'clinic' : 'salon';
  const d = D[v];
  const w = W[v][lang];
  const c = T[lang];
  const [pc, ptime] = d.offer[d.pick];
  const btn = (i: number) => `${d.offer[i][1]} · ${d.short[d.offer[i][0]]}`;
  const nextDay = t >= SKIP;
  const booked = t >= BOOK;
  const coming = t >= COME + 300;
  const checking = t >= CHECK && t < PICK;
  const step = t < CHECK ? 0 : t < PICK ? 1 : t < SKIP ? 2 : 3;
  const clock = nextDay ? (t < COME ? '10:00' : '10:02') : t < PICK ? '18:40' : '18:41';
  const skipK = span(t, SKIP, SKIP + 1000);
  const press = (a: number) => t > a - 260 && t < a + 40;
  const bk = ease(span(t, BOOK, BOOK + 450));

  // The customer's chat, oldest first; each line knows when it appears.
  const chat: Line[] = [
    // An earlier visit: the chat is never empty, the customer has booked here before.
    { at: -1, chip: c.hd[0] },
    { at: -1, me: true, body: w.was[0], time: '18:05' },
    { at: -1, body: <><b>{c.booked}</b><br />{w.was[1]} · {c.hd[2]}<br />{w.staffW}: {d.staff[w.was[2]]}</>, time: '18:05' },
    { at: -1, me: true, body: c.thanks, time: '18:06' },
    { at: -1, chip: c.hd[1] },
    { at: -1, body: <><b>{c.rem}</b><br />{w.was[1]} · {c.at} 11:00 · {d.short[w.was[2]]}</>, time: '08:00' },
    { at: -1, me: true, body: c.btn[0], time: '08:03' },
    { at: 0, chip: nextDay ? c.yest : c.today },
    { at: ASK, me: true, body: w.ask, time: '18:40' },
    { at: OFFER, body: <><b>{c.free}</b><br />{w.svc}, {d.dur} {c.min}<small>{c.hold}</small></>, time: '18:40', btns: [0, 1, 2].map(btn), hit: d.pick, hitAt: TAP },
    { at: PICK, me: true, body: btn(d.pick), time: '18:41' },
    { at: CONF, body: <><b>{c.booked}</b><br />{w.svc} · {c.dshort}, {ptime}<br />{w.staffW}: {d.staff[pc]}<br />{c.addr}: {d.addr}</>, time: '18:41' },
    { at: REM - 200, chip: c.today },
    { at: REM, body: <><b>{c.rem}</b><br />{w.svc} · {c.at} {ptime} · {d.short[pc]}<small>{c.tap}</small></>, time: '10:00', btns: [...c.btn], hit: 0, hitAt: TAP2 },
    { at: COME, me: true, body: c.btn[0], time: '10:02' },
    { at: THX, body: c.thx, time: '10:02' },
  ];
  const typing = (t >= CHECK && t < OFFER) || (t >= PICK + 250 && t < CONF) || (t >= COME + 250 && t < THX);

  // What the system has just done: the last event above the phone on desktop, the whole log on a phone screen.
  const log = [
    { at: 0, k: 'bot', h: c.bot, s: checking ? c.chk : c.botS },
    { at: BOOK, k: 'new', h: c.nb, s: `${d.who} · ${ptime} · ${d.short[pc]}`, s2: c.card },
    { at: REM, k: 'bell', h: c.sent, s: c.sentS },
    { at: COME + 300, k: 'ok', h: `${d.who} ${c.came}`, s: c.cameS },
  ];
  const last = log.filter((e) => t >= e.at).length - 1;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className={`bk bk-${v}`} role="img" aria-label={c.label}>
        <div className="bk-crm">
          <div className="bk-h">
            <span className="bk-t">{w.title}</span>
            <span className="bk-day"><i>‹</i><span><b>{nextDay ? c.today : c.tmr}</b>, {c.dshort}</span><i>›</i></span>
            <span className="bk-n"><b>{d.ev.length + (booked ? 1 : 0)}</b> {w.count}</span>
          </div>
          <div className="bk-heads">
            <span />
            {d.staff.map((s, i) => <span key={s} className="bk-sh"><i style={{ background: HUES[i] }}>{s.replace('Dr. ', '').slice(0, 1)}</i><span><b>{s}</b>{d.spec && <em>{w.spec[d.spec[i]]}</em>}</span></span>)}
          </div>
          <div className="bk-grid">
            <div className="bk-hrs">{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ top: `${i * 10}%`, opacity: i === 1 ? 1 - skipK : 1 }}>{String(9 + i).padStart(2, '0')}:00</span>)}</div>
            {d.staff.map((s, ci) => (
              <div key={s} className="bk-col">
                {d.ev.filter((e) => e[0] === ci).map((e) => (
                  <div key={e[1]} className={`bk-ev ${e[2] < 60 ? 'sm' : ''}`} style={{ ...pos(e[1], e[2]), borderLeftColor: HUES[ci] }}><b>{e[3]}</b><span>{w.svcs[e[4]]}</span></div>
                ))}
                {checking && d.offer.map(([oc, ot], i) => oc === ci && (
                  <div key={ot} className={`bk-free ${i === d.pick && t > TAP - 260 ? 'hit' : ''}`} style={{ ...pos(ot, d.dur), opacity: ease(span(t, CHECK + 300 + i * 350, CHECK + 650 + i * 350)) }}><span>{ot} · {c.freeL}</span></div>
                ))}
                {booked && pc === ci && (
                  <div className={`bk-ev bk-new ${d.dur < 60 ? 'sm' : ''} ${coming ? 'ok' : ''}`} style={{ ...pos(ptime, d.dur), opacity: bk, transform: `scale(${0.92 + 0.08 * bk})` }}>
                    <b>{d.who}</b><span>{coming ? c.comeT : t >= REM ? c.remT : d.dur < 60 ? c.newT : <><em className="bk-svc">{w.svc} · </em>{c.newT}</>}</span>
                  </div>
                )}
              </div>
            ))}
            {nextDay && <div className="bk-now" style={{ top: `${((600 - START) / SPAN) * 100}%`, opacity: skipK }}><span>10:00</span></div>}
          </div>
        </div>

        <div className="bk-log">
          {[log[0], ...log.slice(1, last + 1).reverse()].map((e, j) => { const i = log.indexOf(e); const k = e.at ? ease(span(t, e.at, e.at + 380)) : 1; return (
            <div key={e.k} className={`bk-feed k-${e.k} ${i === last ? 'last' : ''} ${j ? '' : 'pin'}`} style={{ opacity: 0.35 + 0.65 * k, transform: `translateY(${(1 - k) * 6}px)` }}>
              <i className="bk-fi" aria-hidden="true" />
              <div>
                <div className="bk-fh">{e.h}{e.k === 'bot' && <em>{c.on}</em>}</div>
                <div className="bk-fs">{e.s}</div>
                {'s2' in e && <div className="bk-fs bk-f2">{e.s2}</div>}
              </div>
            </div>
          ); })}
          {c.earlier.map(([h, f], i) => <div key={h} className={`bk-feed k-${['bell', 'new', 'ok', 'new', 'bell'][i]} bk-old`}><i className="bk-fi" aria-hidden="true" /><div><div className="bk-fh">{h}</div><div className="bk-fs">{f.replace('{w}', d.ev[d.earlier[i]][3]).replace('{t}', d.ev[d.earlier[i]][1])}</div></div></div>)}
        </div>

        <div className="bk-ph"><div className="bk-scr">
          <div className="bk-sb"><span>{clock}</span><span>▲ ▮▮▮ 76%</span></div>
          <div className="bk-wh"><i>‹</i><span className="bk-av">{d.ini}</span><span><b>{d.biz}</b><em>{typing ? c.typing : c.acc}</em></span></div>
          <div className="bk-chat">
            <div className="bk-note">{c.note}</div>
            {chat.filter((m) => t >= m.at).map((m, i) => m.chip ? <div key={'c' + i} className="bk-chip">{m.chip}</div> : (
              <div key={i} className={`bk-m ${m.me ? 'me' : ''}`} style={m.at < 0 ? undefined : fade(t, m.at)}>
                <div className="bk-b">{m.body}<span className="bk-tm">{m.time}{m.me && <i>✓✓</i>}</span></div>
                {m.btns && <div className="bk-btns">{m.btns.map((b, k) => <span key={b} className={m.hit === k && press(m.hitAt ?? 0) ? 'press' : m.hit === k && t >= (m.hitAt ?? 0) ? 'used' : ''}>↩ {b}</span>)}</div>}
              </div>
            ))}
            {typing && <div className="bk-m"><div className="bk-b bk-dots"><i /><i /><i /></div></div>}
          </div>
          <div className="bk-in"><span>{c.msg}</span><i /></div>
          <div className="bk-skip" style={{ opacity: Math.sin(Math.PI * skipK) }}><b>{c.today}</b>10:00</div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
