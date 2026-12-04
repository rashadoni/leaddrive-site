'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Service Desk, live: the customer's side and the agent workspace running one request end to end.
 * The request arrives (WhatsApp, or the portal for a citizen), becomes a numbered ticket, is routed by skill
 * to the least loaded agent, the SLA clock runs down on screen, the agent answers with the knowledge-base
 * article the ticket shows, the ticket is resolved inside the SLA and the post-resolution survey gets a rating.
 * Variants: `insurance` (a car damage claim with photos and a claim number) and `public` (a citizen request
 * through the portal with a legal answer deadline in working days). All names and figures are made up.
 */

type Variant = 'base' | 'insurance' | 'public';
type Copy = { org: string; subj: string; ask: string; cat: string; queue: string; art: string; reply: string; thanks?: string; note?: string; link?: string; claim?: string[]; list: string[] };
type Data = { ini: string; who: string; tel: string; num: string; agents: string[]; load: number[]; first: number; res: number; prev: [string, string, number, number][]; copy: Record<Lang, Copy> };

const V: Record<Variant, Data> = {
  base: {
    ini: 'E', who: 'Tural H.', tel: '+994 55 *** ** 18', num: 'TK-1048', agents: ['Rəşad M.', 'Nərmin Q.', 'Elçin S.'], load: [2, 5, 4], first: 30, res: 480,
    prev: [['TK-1047', 'NQ', 100, 0], ['TK-1046', 'ES', 25, 1], ['TK-1044', 'RM', 310, 0], ['TK-1043', 'NQ', 450, 0]],
    copy: {
      az: { org: '«Ev Plus» servis', subj: 'Paltaryuyan: E21 xətası', ask: 'Salam! Aldığım paltaryuyan maşın E21 xətası verir, su axmır.', cat: 'Texniki nasazlıq', queue: 'Məişət texnikası', art: 'E21 xətası: drenaj filtrini təmizləyin', reply: 'Tural bəy, E21 — su axmır deməkdir. Filtri təmizləmək 5 dəqiqə çəkir, addım-addım burada:', thanks: 'Filtri təmizlədim, işləyir. Çox sağ olun!', list: ['Çatdırılma vaxtı', 'Zəmanət təmiri', 'Hissə sifarişi', 'Quraşdırma'] },
      ru: { org: '«Ev Plus» сервис', subj: 'Стиральная: ошибка E21', ask: 'Здравствуйте! Стиральная машина, которую я купил, пишет E21, вода не уходит.', cat: 'Неисправность', queue: 'Бытовая техника', art: 'Ошибка E21: прочистите сливной фильтр', reply: 'Турал, E21 значит, что вода не уходит. Фильтр чистится за 5 минут, по шагам здесь:', thanks: 'Прочистил фильтр, всё работает. Спасибо!', list: ['Срок доставки', 'Гарантийный ремонт', 'Заказ запчасти', 'Установка'] },
      en: { org: '«Ev Plus» service', subj: 'Washer: error E21', ask: 'Hi! The washing machine I bought shows E21 and the water does not drain.', cat: 'Fault', queue: 'Home appliances', art: 'Error E21: clean the drain filter', reply: 'Tural, E21 means the water is not draining. Cleaning the filter takes 5 minutes, step by step here:', thanks: 'Cleaned the filter, it works now. Thank you!', list: ['Delivery date', 'Warranty repair', 'Spare part order', 'Installation'] },
    },
  },
  insurance: {
    ini: 'K', who: 'Leyla Ə.', tel: '+994 50 *** ** 41', num: 'TK-2231', agents: ['Orxan B.', 'Səbinə K.', 'Kamal R.'], load: [3, 6, 4], first: 15, res: 1440,
    prev: [['TK-2230', 'SK', 50, 0], ['TK-2228', 'KR', 10, 1], ['TK-2227', 'OB', 380, 0], ['TK-2225', 'SK', 540, 0]],
    copy: {
      az: { org: '«Kəhrəba Sığorta»', subj: 'KASKO: arxa bamper zədəsi', ask: 'Salam! Maşınıma arxadan vurdular, KASKO var. Şəkillər:', cat: 'KASKO ziyanı', queue: 'Ziyanlar şöbəsi', art: 'KASKO ziyanı: lazım olan sənədlər', reply: 'Leyla xanım, ziyan qeydə alındı: CLM-0412. Ekspert sabah 11:00-da baxış keçirəcək. Sənədlər:', thanks: 'Aydındır, sənədləri hazırlayıram. Təşəkkürlər!', link: 'Ziyan CLM-0412 · ekspert baxışı', claim: ['Ziyanlar', 'CLM-0412 · KASKO', 'Status: ekspert baxışı · polis KS-20931'], list: ['Polisin yenilənməsi', 'Ödəniş qəbzi', 'Ziyan: şüşə', 'Benefisiar dəyişikliyi'] },
      ru: { org: '«Kəhrəba Sığorta»', subj: 'КАСКО: задний бампер', ask: 'Здравствуйте! В мою машину въехали сзади, есть КАСКО. Фото:', cat: 'Ущерб КАСКО', queue: 'Отдел урегулирования', art: 'Ущерб по КАСКО: какие нужны документы', reply: 'Лейла, убыток зарегистрирован: CLM-0412. Эксперт осмотрит машину завтра в 11:00. Документы:', thanks: 'Понятно, готовлю документы. Спасибо!', link: 'Убыток CLM-0412 · осмотр эксперта', claim: ['Убытки', 'CLM-0412 · КАСКО', 'Статус: осмотр эксперта · полис KS-20931'], list: ['Продление полиса', 'Квитанция оплаты', 'Убыток: стекло', 'Смена выгодоприобретателя'] },
      en: { org: '«Kəhrəba Sığorta»', subj: 'Motor: rear bumper damage', ask: 'Hi! Someone drove into the back of my car, I have comprehensive cover. Photos:', cat: 'Motor damage', queue: 'Claims team', art: 'Motor damage: documents you need', reply: 'Leyla, your claim is registered: CLM-0412. An assessor will inspect the car tomorrow at 11:00. Documents:', thanks: 'Clear, I am getting the documents ready. Thanks!', link: 'Claim CLM-0412 · assessor visit', claim: ['Claims', 'CLM-0412 · motor', 'Status: assessor visit · policy KS-20931'], list: ['Policy renewal', 'Payment receipt', 'Claim: windscreen', 'Beneficiary change'] },
    },
  },
  public: {
    ini: 'Ş', who: 'Elnur V.', tel: '+994 70 *** ** 05', num: 'TK-3317', agents: ['Fərhad Ə.', 'Aynur M.', 'Vasif T.'], load: [4, 7, 6], first: 0, res: 15,
    prev: [['TK-3316', 'AM', 11, 0], ['TK-3314', 'VT', 2, 1], ['TK-3311', 'FƏ', 8, 0], ['TK-3309', 'AM', 13, 0]],
    copy: {
      az: { org: 'Şəhər xidmətləri mərkəzi', subj: 'Küçə işıqları yanmır', ask: 'Gənclik küç. 12-nin həyətində iki həftədir küçə işıqları yanmır.', cat: 'Abadlıq', queue: 'Kommunal xidmətlər', art: 'Küçə işıqlandırması: təmir qaydası', reply: 'Elnur bəy, təmir briqadası 11 dekabrda Gənclik küç. 12-də işıqları bərpa edəcək. Qayda:', note: 'Briqada işi bitirdi, həyətdə işıqlar yanır. Foto aktda.', list: ['Lisenziya arayışı', 'Qrant müraciəti', 'Səs-küy şikayəti', 'Yol təmiri'] },
      ru: { org: 'Центр городских услуг', subj: 'Не горят уличные фонари', ask: 'Во дворе дома Gənclik küç. 12 уже две недели не горят уличные фонари.', cat: 'Благоустройство', queue: 'Коммунальные службы', art: 'Уличное освещение: порядок ремонта', reply: 'Эльнур, 11 декабря бригада восстановит освещение во дворе Gənclik küç. 12. Порядок:', note: 'Бригада закончила, фонари во дворе горят. Фото в акте.', list: ['Справка по лицензии', 'Заявка на грант', 'Жалоба на шум', 'Ремонт дороги'] },
      en: { org: 'City Services Centre', subj: 'Street lights are out', ask: 'The street lights in the yard of Gənclik küç. 12 have been out for two weeks.', cat: 'Public spaces', queue: 'Municipal services', art: 'Street lighting: how repairs work', reply: 'Elnur, the repair crew will restore the lights at Gənclik küç. 12 on 11 December. How it works:', note: 'Crew finished, the yard lights are on. Photo in the work report.', list: ['Licence certificate', 'Grant application', 'Noise complaint', 'Road repair'] },
    },
  },
};

const T = {
  az: { sd: 'Service Desk', queue: 'Növbə', st: ['Yeni', 'Açıq', 'Həll edildi'], prio: 'Yüksək', auto: 'Avtomatik yönləndirmə', assigned: 'təyin edildi · ən az yüklü', kb: 'Bilik bazası · uyğun məqalə', kbUsed: 'cavaba əlavə edildi', tabs: ['Cavab', 'Daxili qeyd'], send: 'Göndər', wait: 'Yeni müraciət gözlənilir', chans: 'WhatsApp · E-poçt · Portal', sla: 'SLA · yüksək prioritet', slaP: 'Cavab müddəti: 15 iş günü', qs: 'Bacarıq növbəsi', dept: 'Şöbə', first: 'İlk cavab', res: 'Həll', rate: 'Qiymət', reg: 'Qeydiyyat', now: 'dərhal ✓', ddl: 'Cavab', inTime: 'müddətində', histL: 'Tarixçə', hist: ['Yaradıldı', 'Təyin edildi', 'Cavab göndərildi', 'Həll edildi'], team: 'Komanda bu gün', slaOk: 'SLA vaxtında', m: 'dəq', h: 'saat', d: 'gün', wd: 'iş günü', ack: 'Müraciətiniz qeydə alındı: {n}. Tezliklə cavab verəcəyik.', done: '{n} həll edildi ✅', survey: 'Xidmətimizi qiymətləndirin:', sTitle: 'Xidməti qiymətləndirin', sThx: 'Təşəkkür edirik!', acc: 'Biznes hesabı', notice: 'Bu biznes söhbət üçün Meta-nın təhlükəsiz xidmətindən istifadə edir.', chip: 'Bu gün', msg: 'Mesaj', typing: 'yazır…', pNew: 'Yeni müraciət', pTopic: 'Mövzu', pText: 'Mətn', pMine: 'Müraciətlərim', pSteps: ['Qeydə alındı', 'Şöbəyə yönləndirildi', 'Cavab verildi', 'Həll edildi'], steps: ['Müraciət', 'Yönləndirmə', 'SLA-da cavab', 'Həll və qiymət'], label: 'Canlı nümunə: müştərinin tərəfi və agentin iş masası' },
  ru: { sd: 'Service Desk', queue: 'Очередь', st: ['Новый', 'Открыт', 'Решён'], prio: 'Высокий', auto: 'Автоматическая маршрутизация', assigned: 'назначен · меньше всех загружен', kb: 'База знаний · подходящая статья', kbUsed: 'добавлена в ответ', tabs: ['Ответ', 'Заметка'], send: 'Отправить', wait: 'Ждём новое обращение', chans: 'WhatsApp · Почта · Портал', sla: 'SLA · высокий приоритет', slaP: 'Срок ответа: 15 рабочих дней', qs: 'Очередь по навыку', dept: 'Отдел', first: 'Первый ответ', res: 'Решение', rate: 'Оценка', reg: 'Регистрация', now: 'сразу ✓', ddl: 'Ответ', inTime: 'в срок', histL: 'История', hist: ['Создан', 'Назначен', 'Ответ отправлен', 'Решён'], team: 'Команда сегодня', slaOk: 'SLA в срок', m: 'мин', h: 'ч', d: 'дн', wd: 'раб. дн', ack: 'Обращение зарегистрировано: {n}. Скоро ответим.', done: '{n} решён ✅', survey: 'Оцените нашу работу:', sTitle: 'Оцените обслуживание', sThx: 'Спасибо за оценку!', acc: 'Бизнес-аккаунт', notice: 'Этот бизнес ведёт чат через защищённый сервис Meta.', chip: 'Сегодня', msg: 'Сообщение', typing: 'печатает…', pNew: 'Новое обращение', pTopic: 'Тема', pText: 'Текст', pMine: 'Мои обращения', pSteps: ['Зарегистрировано', 'Передано в отдел', 'Дан ответ', 'Решено'], steps: ['Обращение', 'Маршрут', 'Ответ в SLA', 'Решён и оценён'], label: 'Живой пример: сторона клиента и рабочее место агента' },
  en: { sd: 'Service Desk', queue: 'Queue', st: ['New', 'Open', 'Resolved'], prio: 'High', auto: 'Automatic routing', assigned: 'assigned · least loaded', kb: 'Knowledge base · matching article', kbUsed: 'added to the reply', tabs: ['Reply', 'Internal note'], send: 'Send', wait: 'Waiting for a new request', chans: 'WhatsApp · Email · Portal', sla: 'SLA · high priority', slaP: 'Answer deadline: 15 working days', qs: 'Skill queue', dept: 'Department', first: 'First response', res: 'Resolution', rate: 'Rating', reg: 'Registered', now: 'at once ✓', ddl: 'Answer', inTime: 'within deadline', histL: 'History', hist: ['Created', 'Assigned', 'Reply sent', 'Resolved'], team: 'Team today', slaOk: 'SLA met', m: 'min', h: 'h', d: 'd', wd: 'working days', ack: 'Your request is registered: {n}. We will answer soon.', done: '{n} is resolved ✅', survey: 'Please rate our service:', sTitle: 'Rate the service', sThx: 'Thank you!', acc: 'Business account', notice: 'This business uses a secure service from Meta to manage this chat.', chip: 'Today', msg: 'Message', typing: 'typing…', pNew: 'New request', pTopic: 'Topic', pText: 'Text', pMine: 'My requests', pSteps: ['Registered', 'Sent to department', 'Answered', 'Resolved'], steps: ['Request', 'Routing', 'Answer in SLA', 'Resolved, rated'], label: 'Live sample: the customer’s side and the agent workspace' },
} as const;

// The loop, in ms.
const ASK = 400, NEW = 1200, ACK = 1700, ROUTE = 2000, PICK = 3400, KB = 4000, USE = 5000, TYPE = 5200, TYPED = 7400, SEND = 7800, GOT = 8300, THX = 10600, RES = 12000, SURV = 12600, SHEET = 13800, STAR = 15200, RATED = 15600;
const TOTAL = 23000;
const STILL = 19000;
const fade = (t: number, a: number) => { const k = ease(span(t, a, a + 320)); return { opacity: k, transform: `translateY(${(1 - k) * 8}px)` }; };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The damage photos the customer sends, drawn: the car's rear, then the broken light close up. */
function Damage({ n }: { n: number }) {
  return n ? (
    <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#aeb7be" /><path d="M0 14 Q30 6 60 12 L60 60 L0 60Z" fill="#2f5d8a" /><path d="M8 26 h30 l6 10 h-36z" fill="#8f1d17" /><path d="M14 27 l6 5 -4 2 8 4 M28 27 l-3 6 6 1" stroke="#f3d9d6" strokeWidth="1.4" fill="none" /><path d="M0 44 Q30 40 60 44 L60 52 L0 52Z" fill="#1e2a33" /><path d="M36 42 q6 4 14 2" stroke="#e9eef2" strokeWidth="1.3" fill="none" /><rect width="60" height="60" fill="url(#sp-light)" /></svg>
  ) : (
    <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#c3cad0" /><rect y="48" width="60" height="12" fill="#8d969d" /><path d="M10 22 Q12 12 20 11 h20 q8 1 10 11z" fill="#9fb8cc" /><rect x="6" y="21" width="48" height="20" rx="5" fill="#2f5d8a" /><rect x="8" y="25" width="10" height="5" rx="1.5" fill="#d23b2f" /><rect x="42" y="25" width="10" height="5" rx="1.5" fill="#7a2a24" /><rect x="24" y="32" width="12" height="5" rx="1" fill="#f4f4f0" /><path d="M4 41 h52 v5 H4z" fill="#1e2a33" /><path d="M40 38 q5 3 12 1 M42 43 l4 -2 3 2" stroke="#e9eef2" strokeWidth="1.2" fill="none" /><rect x="6" y="50" width="10" height="7" rx="2" fill="#20262b" /><rect x="44" y="50" width="10" height="7" rx="2" fill="#20262b" /><rect width="60" height="60" fill="url(#sp-light)" /></svg>
  );
}

export function SupportScene({ lang, variant }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const v: Variant = variant === 'insurance' || variant === 'public' ? variant : 'base';
  const d = V[v];
  const x = d.copy[lang];
  const c = T[lang];
  const pub = v === 'public';
  const made = t >= NEW;
  const routed = t >= PICK;
  const sent = t >= GOT;
  const solved = t >= RES;
  const rated = t >= RATED;
  const step = t < NEW ? 0 : t < KB ? 1 : t < RES ? 2 : 3;
  const status = solved ? 2 : routed ? 1 : 0;
  const press = (a: number) => t > a - 240 && t < a + 60;

  // The SLA clock: business support runs in minutes (1 s on screen = 1 min), the public office in working days.
  const el = Math.max(0, t - NEW);
  const left1 = d.first * 60 - el * 0.06;
  const left2 = d.res * 60 - el * 0.06;
  const days = (ms: number) => ms / 2300;
  const rows: { l: string; v: string; s: 'idle' | 'run' | 'ok'; k: number }[] = pub ? [
    { l: c.reg, v: made ? c.now : '—', s: made ? 'ok' : 'idle', k: 0 },
    { l: c.ddl, v: !made ? `${d.res} ${c.d}` : sent ? `${Math.round(days(GOT - NEW))} ${c.wd} ✓` : `${Math.floor(d.res - days(el))} ${c.d} ${Math.floor(((d.res - days(el)) % 1) * 24)} ${c.h}`, s: !made ? 'idle' : sent ? 'ok' : 'run', k: days(el) / d.res },
  ] : [
    { l: `${c.first} · ${d.first} ${c.m}`, v: !made ? `${d.first}:00` : sent ? `${Math.round((GOT - NEW) * 0.001)} ${c.m} ✓` : mmss(left1), s: !made ? 'idle' : sent ? 'ok' : 'run', k: 1 - left1 / (d.first * 60) },
    { l: `${c.res} · ${d.res / 60} ${c.h}`, v: !made ? `${d.res / 60} ${c.h}` : solved ? `${Math.round((RES - NEW) * 0.001)} ${c.m} ✓` : `${Math.floor(left2 / 3600)} ${c.h} ${Math.floor((left2 % 3600) / 60)} ${c.m}`, s: !made ? 'idle' : solved ? 'ok' : 'run', k: 1 - left2 / (d.res * 60) },
  ];

  const typed = x.reply.slice(0, Math.round(x.reply.length * span(t, TYPE, TYPED)));
  const fly = span(t, pub ? 880 : ASK + 100, pub ? NEW + 150 : NEW);
  const fk = ease(fly);
  const agentAt = (i: number) => i === 0 && routed;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className={`sp sp-${v}`} role="img" aria-label={c.label}>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="sp-light" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".15" /></linearGradient></defs></svg>
        <div className="sp-crm">
          <div className="sp-h"><span className="sp-t">{c.sd}</span><span className="sp-crumb">{made ? d.num : c.queue}</span>{made && <span className={`sp-st s${status}`}>{c.st[status]}</span>}</div>
          <div className="sp-body">
            <div className="sp-list">
              <div className="sp-lh">{c.queue} · <b>{4 + (made && !solved ? 1 : 0)}</b></div>
              {made && (
                <div className={`sp-row new ${solved ? 'ok' : ''}`} style={fade(t, NEW)}>
                  <div><b>{d.num}</b><i className={routed ? 'on' : ''}>{routed ? d.agents[0].split(' ').map((p) => p[0]).join('') : '·'}</i></div>
                  <span>{x.subj}</span><em className={solved ? 'g' : 'o'}>{solved ? c.st[2] : rows[pub ? 1 : 0].v}</em>
                </div>
              )}
              {d.prev.map(([n, a, s, warn], i) => (
                <div key={n} className="sp-row"><div><b>{n}</b><i className="on">{a}</i></div><span>{x.list[i]}</span><em className={warn ? 'r' : ''}>{pub ? `${s} ${c.d}` : s < 60 ? `${s} ${c.m}` : `${Math.floor(s / 60)} ${c.h} ${s % 60} ${c.m}`}</em></div>
              ))}
              <div className="sp-team"><span>{c.team}</span><div><b>96%</b><em>{c.slaOk}</em></div><div><b>4.8</b><em>CSAT</em></div></div>
            </div>

            <div className="sp-pane">
              {!made ? (
                <div className="sp-wait"><i /><b>{c.wait}</b><span>{c.chans}</span></div>
              ) : (
                <>
                  <div className="sp-head" style={fade(t, NEW)}>
                    <div className="sp-subj">{x.subj}</div>
                    <div className="sp-meta"><span className={`sp-ch ${pub ? 'pt' : 'wa'}`}>{pub ? 'Portal' : 'WhatsApp'}</span>{d.who} · {d.tel}</div>
                    {x.link && t >= GOT && t < RES && <div className="sp-link" style={fade(t, GOT)}>{x.link}</div>}
                  </div>
                  <div className="sp-route" style={fade(t, ROUTE)}>
                    <div className="sp-rl">{c.auto}</div>
                    <div className="sp-rc"><span>{x.cat}</span><span className="o">{c.prio}</span><span><em>{pub ? c.dept : c.qs}:</em> {x.queue}</span></div>
                    {t < GOT && <div className="sp-ag">{d.agents.map((a, i) => (
                      <span key={a} className={agentAt(i) ? 'pick' : t >= PICK - 700 && t < PICK ? 'cmp' : ''}><i>{a.split(' ').map((p) => p[0]).join('')}</i>{a}<em>{d.load[i]}</em></span>
                    ))}</div>}
                    <div className="sp-asg" style={{ opacity: routed ? 1 : 0 }}>✓ {d.agents[0]} · {c.assigned}</div>
                  </div>
                  <div className="sp-thr">
                    <div className="sp-msg in">{x.ask}{v === 'insurance' && <span className="sp-ph2"><Damage n={0} /><Damage n={1} /></span>}</div>
                    {sent && <div className="sp-msg out" style={fade(t, GOT)}>{x.reply}<span className="sp-art">{x.art}</span></div>}
                    {x.thanks && t >= THX + 400 && <div className="sp-msg in" style={fade(t, THX + 400)}>{x.thanks}</div>}
                    {x.note && t >= THX + 400 && <div className="sp-msg note" style={fade(t, THX + 400)}><em>{c.tabs[1]} · {d.agents[0]}</em>{x.note}</div>}
                  </div>
                  {t < GOT && <div className={`sp-kb ${t >= USE ? 'used' : ''}`} style={fade(t, KB)}><i /><div><span>{t >= USE ? c.kbUsed : c.kb}</span><b>{x.art}</b></div></div>}
                  {solved ? (
                    <>
                      {x.claim && <div className="sp-claim" style={fade(t, RES)}><span>{x.claim[0]}</span><b>{x.claim[1]}</b><em>{x.claim[2]}</em></div>}
                      {!x.claim && <div className="sp-hist" style={fade(t, RES)}><span>{c.histL}</span>{c.hist.map((h, i) => <div key={h}><em>{(pub ? ['4.12', '4.12', '9.12', '11.12'] : ['10:14', '10:16', '10:21', '10:25'])[i]}</em>{h}{i === 0 ? ` · ${pub ? 'Portal' : 'WhatsApp'}` : i < 3 ? ` · ${d.agents[0]}` : ''}</div>)}</div>}
                      <div className="sp-done" style={fade(t, RES)}><span>✓ {c.st[2]} · {pub ? c.inTime : rows[1].v.replace(' ✓', '')}</span><em>{rated ? '★★★★★ 5/5' : 'CSAT —'}</em></div>
                    </>
                  ) : (
                    <div className="sp-comp">
                      <div className="sp-tabs"><span className="on">{c.tabs[0]}</span><span>{c.tabs[1]}</span></div>
                      <div className="sp-ta">{t < SEND && typed}{t >= TYPE && t < SEND && <i className="sp-cur" />}{t >= USE && t < SEND && <span className="sp-art sm">{x.art}</span>}</div>
                      <span className={`sp-send ${press(SEND) ? 'press' : ''}`}>{c.send}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="sp-sla">
          <div className="sp-slh">{made ? d.num : 'SLA'} <em>{pub ? c.slaP : c.sla}</em></div>
          {rows.map((r) => (
            <div key={r.l} className={`sp-sr ${r.s}`}><span>{r.l}</span><b>{r.v}</b>{r.s === 'run' && <i><u style={{ width: `${Math.min(100, r.k * 100)}%` }} /></i>}</div>
          ))}
          <div className={`sp-sr ${rated ? 'ok' : 'idle'}`}><span>{c.rate} · CSAT</span><b className="sp-stars">{rated ? '★★★★★' : '—'}</b></div>
        </div>

        <div className="sp-team sp-team2"><span>{c.team}</span><div><b>96%</b><em>{c.slaOk}</em></div><div><b>4.8</b><em>CSAT</em></div></div>

        <div className="sp-fly" style={{ left: `${14 + 40 * fk}%`, top: `${66 - 38 * fk}%`, opacity: Math.sin(Math.PI * fly) }}>{pub ? 'Portal' : 'WhatsApp'} → {d.num}</div>

        <div className="sp-ph"><div className={`sp-scr ${pub ? 'web' : ''}`}>
          <div className="sp-sb"><span>{pub ? '10:14' : `10:${String(14 + Math.floor(el / 1000)).padStart(2, '0')}`}</span><span>▲ ▮▮▮ 64%</span></div>
          {pub ? <Portal t={t} x={x} c={c} num={d.num} /> : (
            <>
              <div className="sp-wh"><i>‹</i><span className="sp-av">{d.ini}</span><span><b>{x.org}</b><em>{t >= SEND - 1200 && t < GOT ? c.typing : c.acc}</em></span></div>
              <div className="sp-chat">
                <div className="sp-note">{c.notice}</div>
                <div className="sp-chip">{c.chip}</div>
                {t >= ASK && <div className="sp-m me" style={fade(t, ASK)}><div className="sp-b">{v === 'insurance' && <span className="sp-ph2 big"><Damage n={0} /><Damage n={1} /></span>}{x.ask}<small>10:14 <i>✓✓</i></small></div></div>}
                {t >= ACK && <div className="sp-m" style={fade(t, ACK)}><div className="sp-b">{c.ack.replace('{n}', d.num)}<small>10:14</small></div></div>}
                {sent && <div className="sp-m" style={fade(t, GOT)}><div className="sp-b">{x.reply}<span className="sp-card"><b>{x.art}</b><em>{x.org} · {lang === 'en' ? 'Help centre' : lang === 'ru' ? 'База знаний' : 'Bilik bazası'}</em></span><small>10:21</small></div></div>}
                {t >= THX && x.thanks && <div className="sp-m me" style={fade(t, THX)}><div className="sp-b">{x.thanks}<small>10:24 <i>✓✓</i></small></div></div>}
                {t >= SURV && <div className="sp-m" style={fade(t, SURV)}><div className="sp-b">{c.done.replace('{n}', d.num)}<br />{c.survey}<u>survey.leaddrivecrm.org/s/…</u><small>10:25</small></div></div>}
              </div>
              <div className="sp-in"><span>{c.msg}</span><i /></div>
            </>
          )}
          <Sheet t={t} c={c} num={d.num} />
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}

type C = (typeof T)[Lang];

/** The survey page the customer opens from the link: five stars, the fifth tapped. */
function Sheet({ t, c, num }: { t: number; c: C; num: string }) {
  const k = ease(span(t, SHEET, SHEET + 450));
  if (k <= 0) return null;
  const lit = t >= STAR ? 5 : 0;
  return (
    <div className="sp-sheet" style={{ transform: `translateY(${(1 - k) * 100}%)` }}>
      <div className="sp-grab" />
      <b>{c.sTitle}</b><span>{num}</span>
      <div className="sp-starrow">{[1, 2, 3, 4, 5].map((s) => <i key={s} className={`${s <= lit ? 'on' : ''} ${s === 5 && t > STAR - 240 && t < STAR + 60 ? 'press' : ''}`}>★</i>)}</div>
      <em style={{ opacity: span(t, RATED, RATED + 300) }}>{c.sThx}</em>
    </div>
  );
}

/** The citizen's side: the portal form, then the request with its status trail. */
function Portal({ t, x, c, num }: { t: number; x: Copy; c: C; num: string }) {
  const marks = [NEW, PICK, GOT, RES];
  return (
    <>
      <div className="sp-url"><span>🔒 portal · {x.org}</span></div>
      {t < NEW ? (
        <div className="sp-form">
          <b className="sp-pt">{c.pNew}</b>
          <label>{c.pTopic}<span>{x.cat}</span></label>
          <label>{c.pText}<span className="ta">{x.ask.slice(0, Math.round(x.ask.length * span(t, 0, 700)))}</span></label>
          <span className={`sp-psend ${t > 850 ? 'press' : ''}`}>{c.send}</span>
        </div>
      ) : (
        <div className="sp-form">
          <b className="sp-pt">{c.pMine}</b>
          <div className="sp-req" style={fade(t, NEW)}>
            <div className="sp-rq"><b>{num}</b><em className={t >= RES ? 'g' : 'o'}>{t >= RES ? c.pSteps[3] : t >= GOT ? c.pSteps[2] : c.pSteps[0]}</em></div>
            <span>{x.subj}</span>
            <ol>{c.pSteps.map((s, i) => <li key={s} className={t >= marks[i] ? 'd' : ''}>{s}{i === 1 && t >= PICK && <em>{x.queue}</em>}</li>)}</ol>
            {t >= GOT && <div className="sp-ans" style={fade(t, GOT)}>{x.reply}<span className="sp-card"><b>{x.art}</b></span></div>}
          </div>
        </div>
      )}
    </>
  );
}
