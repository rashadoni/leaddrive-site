'use client';

import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/product-map';

/*
 * The first screen of the home page: the CRM inbox, drawn rather than photographed (owner, 04.12.2026: «обнови
 * экраны также но заполни сам не давай данные клиентов»). Every person, company and number here is made up and
 * the caption under the frame says so. The screen is laid out at 1180 px, as in the app, and scaled down to the
 * frame width (--hi-k), so it keeps the real proportions on every screen. A click on a conversation opens it.
 */

type L3 = Record<Lang, string>;
type Msg = { kind: 'in' | 'out' | 'note'; text: L3; at: L3 };
type Conv = { id: string; name: L3; initials: string; tone: string; who: L3; ch: 'wa' | 'ig' | 'tg' | 'call' | 'web'; time: L3; unread: number; last: L3; msgs: Msg[]; ai: L3; stage: L3; amount: string };

const l3 = (ru: string, az: string, en: string): L3 => ({ ru, az, en });
const same = (s: string): L3 => ({ ru: s, az: s, en: s });

const UI = {
  org: l3('Ваша компания', 'Şirkətiniz', 'Your company'),
  search: l3('Поиск…', 'Axtarış…', 'Search…'),
  me: l3('Лейла Гасанова', 'Leyla Həsənova', 'Leyla Hasanova'),
  groups: [l3('ОСНОВНОЕ', 'ƏSAS', 'MAIN'), l3('ПРОДАЖИ', 'SATIŞ', 'SALES'), l3('РАБОТА', 'İŞ', 'WORK')],
  nav: [
    [[l3('Панель', 'Panel', 'Dashboard'), ''], [l3('Входящие', 'Gələn qutusu', 'Inbox'), '12'], [l3('Звонки', 'Zənglər', 'Calls'), '']],
    [[l3('Лиды', 'Lidlər', 'Leads'), '48'], [l3('Сделки', 'Sövdələşmələr', 'Deals'), '23'], [l3('Прогноз', 'Proqnoz', 'Forecast'), '']],
    [[l3('Задачи', 'Tapşırıqlar', 'Tasks'), '9'], [l3('Договоры', 'Müqavilələr', 'Contracts'), ''], [l3('Счета', 'Hesab-fakturalar', 'Invoices'), '']],
  ] as [L3, string][][],
  open: l3('Открытые', 'Açıq', 'Open'),
  waiting: l3('Без ответа', 'Cavabsız', 'Unanswered'),
  aiOn: l3('ИИ отвечает', 'AI cavablayır', 'AI replies'),
  reply: l3('Написать ответ…', 'Cavab yazın…', 'Write a reply…'),
  send: l3('Отправить', 'Göndər', 'Send'),
  aiSum: l3('ИТОГ ИИ', 'AI XÜLASƏSİ', 'AI SUMMARY'),
  deal: l3('СДЕЛКА', 'SÖVDƏLƏŞMƏ', 'DEAL'),
  stage: l3('Этап', 'Mərhələ', 'Stage'),
  amount: l3('Сумма', 'Məbləğ', 'Amount'),
  owner: l3('Ответственный', 'Məsul', 'Owner'),
  ownerName: l3('Лейла Г.', 'Leyla H.', 'Leyla H.'),
};
const CH: Record<Conv['ch'], L3> = { wa: same('WhatsApp'), ig: same('Instagram'), tg: same('Telegram'), call: l3('Звонок', 'Zəng', 'Call'), web: l3('Чат сайта', 'Sayt çatı', 'Website chat') };
const AI_AT = (t: string) => l3(`${t} · ИИ-оператор`, `${t} · AI operator`, `${t} · AI operator`);
const YESTERDAY = l3('Вчера', 'Dünən', 'Yesterday');

const CONVS: Conv[] = [
  { id: 'a', name: l3('Айсель Мамедова', 'Aysel Məmmədova', 'Aysel Mammadova'), initials: 'AM', tone: 'c5', who: l3('Новый клиент', 'Yeni müştəri', 'New customer'), ch: 'wa', time: same('09:42'), unread: 2,
    last: l3('Сколько стоит шкаф-купе 2 метра?', '2 metrlik kupe şkaf neçəyədir?', 'How much is a 2 m wardrobe?'),
    msgs: [
      { kind: 'in', text: l3('Здравствуйте! Сколько стоит шкаф-купе 2 метра, белый?', 'Salam! 2 metrlik ağ kupe şkaf neçəyədir?', 'Hello! How much is a 2-metre white sliding wardrobe?'), at: same('09:40') },
      { kind: 'out', text: l3('Здравствуйте, Айсель! Шкаф-купе 200 см, белый — 1 150 ₼, изготовление 10 дней. Приехать на замер?', 'Salam, Aysel! 200 sm ağ kupe şkaf — 1 150 ₼, hazırlanma müddəti 10 gün. Ölçü götürməyə gələk?', 'Hello, Aysel! The 200 cm white wardrobe is 1,150 ₼, made in 10 days. Shall we come to measure?'), at: AI_AT('09:41') },
      { kind: 'in', text: l3('Да, можно в субботу утром?', 'Bəli, şənbə səhər olar?', 'Yes, Saturday morning?'), at: same('09:42') },
    ],
    ai: l3('Хочет замер в субботу. В субботу свободно 10:00 и 12:00.', 'Şənbə günü ölçü istəyir. Şənbə 10:00 və 12:00 boşdur.', 'Wants a measurement on Saturday. Saturday 10:00 and 12:00 are free.'),
    stage: l3('Новый лид', 'Yeni lid', 'New lead'), amount: '1 150 ₼' },
  { id: 'b', name: l3('Рауф Гулиев', 'Rauf Quliyev', 'Rauf Guliyev'), initials: 'RQ', tone: 'c2', who: l3('Подписчик в Instagram', 'Instagram izləyicisi', 'Instagram follower'), ch: 'ig', time: same('09:15'), unread: 1,
    last: l3('Есть доставка в Сумгайыт?', 'Sumqayıta çatdırılma var?', 'Do you deliver to Sumgayit?'),
    msgs: [
      { kind: 'in', text: l3('Добрый день, есть доставка в Сумгайыт?', 'Salam, Sumqayıta çatdırılma var?', 'Good afternoon, do you deliver to Sumgayit?'), at: same('09:14') },
      { kind: 'out', text: l3('Добрый день! Да, доставка в Сумгайыт — 20 ₼, 2–3 дня. Какой товар вас интересует?', 'Salam! Bəli, Sumqayıta çatdırılma 20 ₼-dır, 2–3 gün. Hansı məhsul maraqlıdır?', 'Hello! Yes, delivery to Sumgayit is 20 ₼ and takes 2–3 days. Which item are you interested in?'), at: AI_AT('09:15') },
    ],
    ai: l3('Спрашивает про доставку. Ответ дан по прайсу доставки.', 'Çatdırılmanı soruşur. Cavab çatdırılma qiymətlərinə görə verilib.', 'Asking about delivery. Answered from the delivery price list.'),
    stage: l3('Новый лид', 'Yeni lid', 'New lead'), amount: '—' },
  { id: 'c', name: l3('Нигяр Алиева', 'Nigar Əliyeva', 'Nigar Aliyeva'), initials: 'NƏ', tone: 'c3', who: l3('Логистическая компания', 'Logistika şirkəti', 'Logistics company'), ch: 'tg', time: YESTERDAY, unread: 0,
    last: l3('Пришлите, пожалуйста, договор', 'Müqaviləni göndərə bilərsiniz?', 'Please send the contract'),
    msgs: [
      { kind: 'in', text: l3('Пришлите, пожалуйста, договор на 12 столов для офиса.', 'Ofis üçün 12 masa üzrə müqaviləni göndərə bilərsiniz?', 'Could you send the contract for 12 office desks?'), at: l3('Вчера 17:20', 'Dünən 17:20', 'Yesterday 17:20') },
      { kind: 'note', text: l3('Лейла: договор готовит Эльвин, отправим до 12:00', 'Leyla: müqaviləni Elvin hazırlayır, saat 12:00-a qədər göndərəcəyik', 'Leyla: Elvin is preparing the contract, we will send it by 12:00'), at: same('') },
      { kind: 'out', text: l3('Нигяр, договор будет у вас сегодня до 12:00.', 'Nigar xanım, müqavilə bu gün saat 12:00-a qədər sizdə olacaq.', 'Nigar, you will have the contract today by 12:00.'), at: l3('Вчера 17:31 · Лейла', 'Dünən 17:31 · Leyla', 'Yesterday 17:31 · Leyla') },
    ],
    ai: l3('Ждёт договор. Задача у Эльвина, срок сегодня 12:00.', 'Müqavilə gözləyir. Tapşırıq Elvindədir, son müddət bu gün 12:00.', 'Waiting for the contract. The task is with Elvin, due today at 12:00.'),
    stage: l3('Договор', 'Müqavilə', 'Contract'), amount: '8 400 ₼' },
  { id: 'd', name: same('+994 55 *** ** 18'), initials: '☎', tone: 'c4', who: l3('Звонок ночью', 'Gecə zəngi', 'Night call'), ch: 'call', time: same('02:14'), unread: 0,
    last: l3('ИИ принял заявку на замер', 'AI ölçü sorğusunu qəbul etdi', 'The AI took a measurement request'),
    msgs: [
      { kind: 'in', text: l3('Хочу кухню на заказ, перезвоните утром.', 'Sifarişlə mətbəx istəyirəm, səhər zəng edin.', 'I want a custom kitchen, call me back in the morning.'), at: l3('02:14 · звонок 1:12', '02:14 · zəng 1:12', '02:14 · call 1:12') },
      { kind: 'out', text: l3('Записала: кухня на заказ, звонок утром. Как к вам обращаться?', 'Qeyd etdim: sifarişlə mətbəx, səhər zəng. Sizə necə müraciət edim?', 'Noted: a custom kitchen and a call in the morning. What is your name?'), at: AI_AT('02:14') },
      { kind: 'in', text: l3('Теймур. Лучше после десяти.', 'Teymur. Saat ondan sonra yaxşıdır.', 'Teymur. After ten is best.'), at: same('02:15') },
    ],
    ai: l3('Новый лид Теймур: кухня на заказ. Перезвонить после 10:00 — задача создана.', 'Yeni lid Teymur: sifarişlə mətbəx. Saat 10:00-dan sonra zəng — tapşırıq yaradılıb.', 'New lead Teymur: a custom kitchen. Call back after 10:00 — task created.'),
    stage: l3('Новый лид', 'Yeni lid', 'New lead'), amount: '—' },
  { id: 'e', name: l3('Сабина Керимова', 'Səbinə Kərimova', 'Sabina Karimova'), initials: 'SK', tone: 'c6', who: l3('С сайта', 'Saytdan', 'From the website'), ch: 'web', time: l3('Пн', 'B.e.', 'Mon'), unread: 0,
    last: l3('Спасибо, жду замерщика', 'Təşəkkürlər, ölçüçünü gözləyirəm', 'Thanks, waiting for the measurer'),
    msgs: [{ kind: 'in', text: l3('Спасибо, жду замерщика в четверг.', 'Təşəkkürlər, cümə axşamı ölçüçünü gözləyirəm.', 'Thank you, I will expect the measurer on Thursday.'), at: l3('Пн 16:02', 'B.e. 16:02', 'Mon 16:02') }],
    ai: l3('Замер в четверг в 11:00, назначен Эльвин.', 'Ölçü cümə axşamı saat 11:00-da, Elvin təyin olunub.', 'Measurement on Thursday at 11:00, Elvin is assigned.'),
    stage: l3('Замер', 'Ölçü', 'Measurement'), amount: '2 300 ₼' },
];

export function HeroInbox({ lang }: { lang: Lang }) {
  const [cur, setCur] = useState('a');
  const frame = useRef<HTMLDivElement>(null);
  // Scale the 1180 px screen to the frame. Before this runs the frame keeps its aspect ratio and clips.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => el.style.setProperty('--hi-k', String(el.clientWidth / 1180));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const c = CONVS.find((x) => x.id === cur) ?? CONVS[0];
  const t = (v: L3) => v[lang];
  return (
    <div className="hi-frame" ref={frame}>
      <div className="hi-stage" aria-label={t(UI.nav[0][1][0])}>
        <aside className="hi-side" aria-hidden="true">
          <div className="hi-logo">LeadDrive <small>CRM</small></div>
          {UI.nav.map((group, g) => (
            <div key={g}>
              <div className="hi-grp">{t(UI.groups[g])}</div>
              {group.map(([label, n]) => (
                <div key={label.en} className={`hi-it${g === 0 && label.en === 'Inbox' ? ' on' : ''}`}><span>{t(label)}</span><em>{n}</em></div>
              ))}
            </div>
          ))}
        </aside>
        <div className="hi-main">
          <div className="hi-bar" aria-hidden="true"><b>{t(UI.org)}</b><span className="hi-search">{t(UI.search)}</span><span className="hi-me"><span className="hi-av c1">ЛГ</span>{t(UI.me)}</span></div>
          <div className="hi-ibx">
            <div className="hi-list">
              <div className="hi-head">{t(UI.open)} <span>12</span> · {t(UI.waiting)} <span>2</span></div>
              {CONVS.map((x) => (
                <button type="button" key={x.id} className={`hi-row${x.id === cur ? ' on' : ''}`} aria-pressed={x.id === cur} onClick={() => setCur(x.id)}>
                  <span className={`hi-av ${x.tone}`}>{x.initials}</span>
                  <span className="hi-row-text"><b>{t(x.name)}</b><span>{t(x.last)}</span></span>
                  <span className="hi-meta">{t(x.time)}<span className={`hi-pill p-${x.ch}`}>{t(CH[x.ch])}</span>{x.unread > 0 && <span className="hi-n">{x.unread}</span>}</span>
                </button>
              ))}
            </div>
            <div className="hi-chat" aria-live="polite">
              <div className="hi-ch"><span className={`hi-av ${c.tone}`}>{c.initials}</span><div><b>{t(c.name)}</b><div><span className={`hi-pill p-${c.ch}`}>{t(CH[c.ch])}</span></div></div><span className="hi-pill p-ai">{t(UI.aiOn)}</span></div>
              <div className="hi-msgs">
                {c.msgs.map((m, i) => (
                  <div key={i} className={`hi-bub ${m.kind}`}>{t(m.text)}{t(m.at) && <small>{t(m.at)}</small>}</div>
                ))}
              </div>
              <div className="hi-reply" aria-hidden="true"><span>{t(UI.reply)}</span><span>{t(UI.send)}</span></div>
            </div>
            <div className="hi-card">
              <div className="hi-who"><span className={`hi-av ${c.tone}`}>{c.initials}</span><div><b>{t(c.name)}</b><small>{t(c.who)}</small></div></div>
              <div className="hi-box ai"><h5>{t(UI.aiSum)}</h5>{t(c.ai)}</div>
              <div className="hi-box"><h5>{t(UI.deal)}</h5><div className="hi-kv"><span>{t(UI.stage)}</span><b>{t(c.stage)}</b></div><div className="hi-kv"><span>{t(UI.amount)}</span><b>{c.amount}</b></div><div className="hi-kv"><span>{t(UI.owner)}</span><b>{t(UI.ownerName)}</b></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
