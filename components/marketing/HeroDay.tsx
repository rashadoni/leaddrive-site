'use client';

/**
 * The live first screen (owner, 04.12.2026: «такой статичный», then the mockup approved with «Давай, переноси»):
 * a working day passes by itself on the right — the clock turns, the sky and the sun or moon follow the hour, and
 * inside the card the CRM does one job line by line. The track under it lists the seven moments; any one opens on
 * a tap. The moments come from different trades on purpose (owner: «клиенты будут из разных сфер» — no pharmacy).
 *
 * Every moment is something the CRM does in production today; the same list was checked for «One ordinary day»
 * (OneDay.tsx). Names, numbers and companies are made up and the page says so.
 *
 * 05.12.2026, owner: «hero по тебе удачный? насколько может заманивать?» → «Да, переделай». What changed:
 * - the first moment is a call you can hear. «Послушать, как отвечает ИИ» plays the barbershop sample call from the
 *   AI operator block right here, and the screen follows the recording line by line;
 * - the screen is complete at the first second (it used to open two-thirds empty and fill in);
 * - the buttons and the line of numbers live here, because the listen button needs the player.
 *
 * 05.12.2026, later, owner: «в hero указан лишь один модуль, а вдруг кто-то захочет зайти по другому модулю… чтоб
 * посетитель не ушёл». Fifteen CRM sites were read for this (none of the suites opens with one narrow module; the
 * ones that sell many modules open with the platform and a visible way to pick your own need). What changed:
 * - the heading is about the whole platform, and under it six needs stand as buttons that are all visible at once.
 *   A press shows that need on the screen to the right and the day stops walking: the visitor chose;
 * - the seven-stop track under the fold is gone: on a 714 px tall laptop window it was never seen, so the first
 *   screen said «AI operator» and nothing else;
 * - `?m=sales` (ai, sales, inbox, booking, contracts, field) opens the page on that need, for ads and links;
 * - every screen has «more about this module», so the visitor who came for contracts has a next step.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PRODUCT_LINEUP, type Lang } from '@/lib/product-map';
import { solutionPath } from '@/lib/solutions';
import { CALLS, useCallAudio } from './AiPresenter';

type T3 = Record<Lang, string>;
const L = (az: string, ru: string, en: string): T3 => ({ az, ru, en });
type Row =
  | ['call', T3, T3] | ['in', T3] | ['ai', T3, T3?] | ['mic', T3] | ['big', T3]
  | ['kv', T3, T3, ('ok' | 'miss')?] | ['tags', T3[]];
type Sky = 'night' | 'dawn' | 'day' | 'noon' | 'after' | 'dusk' | 'evening';
/** `key` is the value of `?m=`; `chip` is the need on its button (name, what it means); `more` is a solution slug or an anchor. */
type Moment = { key: string; chip: [T3, T3]; more: string; t: string; sky: Sky; icon: string; tint: string; when: T3; title: T3; win: [T3, T3]; how: T3; rows: Row[] };

const DUR = 6500; // one moment
const STEP = 420; // one line of its screen
const CALL = CALLS.barber; // the recording behind the first moment; its rows below are this call's own lines
/** When each row of the first moment appears while the recording plays: the call, four lines, the result. */
const CUE = [0, CALL.lines[1].a, CALL.lines[2].a, CALL.lines[3].a, CALL.lines[4].a, CALL.dur - 1.2];
const mmss = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
/** Gradient stops, the height of the sun or moon (0 low … 1 high) and whether it is the sun. */
const SKY: Record<Sky, [string, string, number, boolean]> = {
  night: ['#0b1633', '#1d2f5e', 0.82, false], dawn: ['#3d3a7a', '#f08a5d', 0.35, true], day: ['#2f7fd6', '#7fc0ef', 0.78, true],
  noon: ['#1a8fd0', '#59b8e8', 0.95, true], after: ['#2f7fd6', '#f0a35a', 0.6, true], dusk: ['#7a3f8f', '#ef7d4e', 0.22, true],
  evening: ['#1c1d45', '#5b3a82', 0.7, false],
};

const COPY = {
  ask: L('Sizə ilk növbədə nə lazımdır?', 'Что вам нужно в первую очередь?', 'What do you need first?'),
  all: (n: number) => L(`Bütün ${n} modul`, `Все ${n} модулей`, `All ${n} modules`),
  more: L('Modul haqqında ətraflı', 'Подробнее о модуле', 'More about this module'),
  sample: L('Ekranlardakı adlar və rəqəmlər uydurmadır', 'Имена и цифры на экранах выдуманы', 'Names and numbers on the screens are made up'),
  pause: L('Dayandır', 'Пауза', 'Pause'),
  play: L('Davam et', 'Дальше', 'Play'),
  day: L('İş günü CRM-də', 'Рабочий день в CRM', 'A working day in the CRM'),
  hear: L('AI-ın cavabını dinləyin', 'Послушать, как отвечает ИИ', 'Hear how the AI answers'),
  hearSub: L('Zəng nümunəsi · 20 saniyə', 'Пример звонка · 20 секунд', 'A sample call · 20 seconds'),
  hearStop: L('Dayandır', 'Пауза', 'Pause'),
  hearOn: L('Davam et', 'Продолжить', 'Continue'),
  hearAgain: L('Yenidən dinləyin', 'Послушать ещё раз', 'Hear it again'),
  mini: L('Dinlə', 'Послушать', 'Listen'),
  live: L('zəng gedir', 'идёт звонок', 'call in progress'),
  spoken: L('Zəng nümunədir. Səs — AI operatorun xətdəki öz səsidir.', 'Звонок идёт на азербайджанском, на экране перевод. Голос тот же, каким ИИ отвечает на линии.', 'The call is in Azerbaijani; the screen shows a translation. It is the voice the AI uses on the line.'),
};
/** The line of numbers under the buttons. Each is a fact of the product, none is a client's figure. */
const PROOF: [T3, T3][] = [
  [L('24/7', '24/7', '24/7'), L('AI zənglərə və mesajlara cavab verir', 'ИИ отвечает на звонки и сообщения', 'the AI answers calls and messages')],
  [L('5', '5', '5'), L('yazışma kanalı bir lentdə', 'каналов переписки в одной ленте', 'chat channels in one feed')],
  [L(String(PRODUCT_LINEUP.length), String(PRODUCT_LINEUP.length), String(PRODUCT_LINEUP.length)), L('modul: yalnız lazım olanı qoşursunuz', 'модулей: включаете только нужные', 'modules: switch on only what you need')],
  [L('AZ · RU · EN', 'AZ · RU · EN', 'AZ · RU · EN'), L('interfeys; dəstək Bakıdan', 'интерфейс; поддержка из Баку', 'interface; support from Baku')],
];

const MOMENTS: Moment[] = [
  {
    key: 'ai', more: '#ai-agent', chip: [L('Zənglər 24/7', 'Звонки 24/7', 'Calls 24/7'), L('AI operator cavab verir', 'отвечает ИИ-оператор', 'the AI operator answers')],
    t: '02:14', sky: 'night', icon: '☎', tint: '#1d7a52', when: L('gecə', 'ночь', 'night'),
    title: L('Gecə zəng — AI müştərini özü yazdı', 'Ночной звонок — ИИ сам записал клиента', 'A call at night — the AI booked the client'),
    win: [L('Zənglər', 'Звонки', 'Calls'), L('Gələn · 0:20', 'Входящий · 0:20', 'Incoming · 0:20')],
    how: L('AI operator boş vaxtı təqvimdən götürür. Yeni nömrədən lid və menecerə tapşırıq yaranır.', 'ИИ-оператор берёт свободное время из календаря. С нового номера создаются лид и задача менеджеру.', 'The AI operator takes a free slot from the calendar. A new number becomes a lead with a task for a manager.'),
    rows: [
      ['call', L('+994 55 *** ** 18 · yeni nömrə', '+994 55 *** ** 18 · новый номер', '+994 55 *** ** 18 · new number'), L('AI: «Salam! Bərbərxana, buyurun.»', 'ИИ: «Здравствуйте! Барбершоп, слушаю.»', 'AI: “Hello! Barbershop, go ahead.”')],
      ['in', L(CALL.lines[1].az, CALL.lines[1].ru, CALL.lines[1].en)],
      ['ai', L(CALL.lines[2].az, CALL.lines[2].ru, CALL.lines[2].en)],
      ['in', L(CALL.lines[3].az, CALL.lines[3].ru, CALL.lines[3].en)],
      ['ai', L(CALL.lines[4].az, CALL.lines[4].ru, CALL.lines[4].en)],
      ['tags', [L('Təqvimdə: sabah 11:00', 'В календаре: завтра 11:00', 'In the calendar: tomorrow 11:00'), L('Lid yaradıldı', 'Лид создан', 'Lead created')]],
    ],
  },
  {
    key: 'sales', more: 'sales-crm', chip: [L('Satış', 'Продажи', 'Sales'), L('lidlər, sövdələşmələr, təkliflər', 'лиды, сделки, КП', 'leads, deals, quotes')],
    t: '09:10', sky: 'dawn', icon: '↗', tint: '#2f6fd6', when: L('səhər', 'утро', 'morning'),
    title: L('Saytdan sorğu — lid, sövdələşmə və növbəti addım', 'Заявка с сайта — лид, сделка и следующий шаг', 'A website request — lead, deal and the next step'),
    win: [L('Satış', 'Продажи', 'Sales'), L('yeni lid', 'новый лид', 'new lead')],
    how: L('Sorğu itmir: lid özü yaranır, sövdələşmə mərhələlərlə gedir, növbəti addım tapşırıq kimi qalır.', 'Заявка не теряется: лид создаётся сам, сделка идёт по этапам, следующий шаг остаётся задачей.', 'No request is lost: the lead is created by itself, the deal moves through stages, the next step stays as a task.'),
    rows: [
      ['in', L('Saytdan sorğu: 3 metrlik mətbəx mebeli lazımdır.', 'Заявка с сайта: нужна кухня на заказ, 3 метра.', 'Website request: a 3-metre fitted kitchen.')],
      ['kv', L('Lid', 'Лид', 'Lead'), L('yaradıldı · mənbə: sayt', 'создан · источник: сайт', 'created · source: website'), 'ok'],
      ['kv', L('Sövdələşmə', 'Сделка', 'Deal'), L('Mətbəx · 4 200 ₼', 'Кухня · 4 200 ₼', 'Kitchen · 4,200 ₼')],
      ['kv', L('Mərhələ', 'Этап', 'Stage'), L('Ölçü → Təklif göndərildi', 'Замер → КП отправлено', 'Measuring → Quote sent')],
      ['kv', L('Növbəti addım', 'Следующий шаг', 'Next step'), L('zəng · sabah 11:00', 'звонок · завтра 11:00', 'call · tomorrow 11:00')],
      ['tags', [L('Sorğu itmir', 'Заявка не теряется', 'No request is lost'), L('Mərhələlər üzrə satış', 'Воронка по этапам', 'Pipeline by stage')]],
    ],
  },
  {
    key: 'inbox', more: 'whatsapp-crm', chip: [L('WhatsApp və Instagram', 'WhatsApp и Instagram', 'WhatsApp & Instagram'), L('bütün yazışmalar bir pəncərədə', 'все чаты в одном окне', 'every chat in one window')],
    t: '11:10', sky: 'day', icon: '◎', tint: '#c2459a', when: L('gündüz', 'день', 'midday'),
    title: L('Instagram-da qiymət — AI sizin siyahıdan', 'Цена в Instagram — ИИ по вашему прайсу', 'A price on Instagram — AI quotes your list'),
    win: [L('Instagram', 'Instagram', 'Instagram'), L('Direct', 'Direct', 'Direct')],
    how: L('Qiyməti yalnız sizin məlumatlarınızdan deyir. Olmayan endirimi vəd etmir — insana ötürür.', 'Цену называет только из ваших данных. Скидку, которой нет, не обещает — передаёт человеку.', 'It quotes prices only from your data. A discount that isn’t there it does not promise — it hands over to a person.'),
    rows: [
      ['in', L('2 metrlik kupe şkaf neçəyədir?', 'Сколько стоит шкаф-купе на 2 метра?', 'How much is a 2-metre sliding wardrobe?')],
      ['ai', L('200 sm ağ kupe şkaf — 1 150 ₼, hazırlanma 10 gün. Ölçüyə gələk?', 'Белый шкаф-купе 200 см — 1 150 ₼, изготовление 10 дней. Приехать на замер?', 'White sliding wardrobe, 200 cm — 1,150 ₼, made in 10 days. Shall we come to measure?'), L('AI · qiymət siyahısından', 'ИИ · из прайса', 'AI · from the price list')],
      ['in', L('Endirim olar?', 'А скидка будет?', 'Any discount?')],
      ['ai', L('Endirimi menecer deyəcək — sizi ona ötürdüm.', 'Про скидку ответит менеджер — я передал ему.', 'A manager will answer about a discount — I passed you on.'), L('AI · insana ötürdü', 'ИИ · передал человеку', 'AI · handed to a person')],
      ['tags', [L('Qiymət sizin siyahıdan', 'Цена из вашего прайса', 'Price from your list'), L('Endirim vəd etmədi', 'Скидку не обещал', 'No discount promised')]],
    ],
  },
  {
    key: 'booking', more: 'online-booking', chip: [L('Onlayn yazılış', 'Онлайн-запись', 'Online booking'), L('müştəri özü yazılır', 'клиент записывается сам', 'customers book themselves')],
    t: '13:30', sky: 'noon', icon: '✆', tint: '#22a06b', when: L('nahar', 'обед', 'lunch'),
    title: L('WhatsApp-da özü yazılır', 'Клиент сам записывается в WhatsApp', 'A client books themselves on WhatsApp'),
    win: [L('WhatsApp', 'WhatsApp', 'WhatsApp'), L('bot', 'бот', 'bot')],
    how: L('Müştəri boş vaxtı özü seçir. Görüş təqvimə düşür, bir gün əvvəl xatırlatma gedir.', 'Клиент сам выбирает свободное время. Запись в календаре, за день уходит напоминание.', 'The client picks a free slot. The booking lands in the calendar and a reminder goes out a day before.'),
    rows: [
      ['in', L('Şənbə manikürə yer var?', 'В субботу есть место на маникюр?', 'Any manicure slot on Saturday?')],
      ['ai', L('Şənbə 12:00 və 16:30 boşdur.', 'В субботу свободно 12:00 и 16:30.', 'Saturday 12:00 and 16:30 are free.')],
      ['in', L('12:00 olsun.', 'Давайте 12:00.', '12:00, please.')],
      ['ai', L('Yazdım: şənbə 12:00. Bir gün əvvəl xatırladacağam.', 'Записала: суббота 12:00. Напомню за день.', 'Booked: Saturday 12:00. I will remind you a day before.')],
      ['kv', L('Təqvim', 'Календарь', 'Calendar'), L('şənbə 12:00 · Günay', 'суббота 12:00 · Гюнай', 'Saturday 12:00 · Günay')],
      ['tags', [L('Menecersiz', 'Без менеджера', 'No manager needed'), L('Xatırlatma qoyuldu', 'Напоминание поставлено', 'Reminder set')]],
    ],
  },
  {
    key: 'contracts', more: 'contract-management', chip: [L('Müqavilələr', 'Договоры', 'Contracts'), L('VÖEN, SİMA və DocuSign imzası', 'VÖEN, подпись SİMA и DocuSign', 'VÖEN, SİMA and DocuSign signing')],
    t: '15:20', sky: 'after', icon: '▤', tint: '#f65316', when: L('günortadan sonra', 'после обеда', 'afternoon'),
    title: L('Müqavilə: VÖEN yazdınız — rekvizitlər özü doldu', 'Договор: ввели VÖEN — реквизиты заполнились сами', 'Contract: type the VÖEN, the details fill in'),
    win: [L('Yeni müqavilə', 'Новый договор', 'New contract'), L('addım 2 / 4', 'шаг 2 / 4', 'step 2 / 4')],
    how: L('Şablon — öz Word müqavilənizdən. Rekvizitlər vergi reyestrindən. İmza: SİMA, DocuSign və ya keçidlə.', 'Шаблон — ваш договор из Word. Реквизиты из налогового реестра. Подпись: SİMA, DocuSign или по ссылке.', 'The template is your own Word contract. Details come from the tax register. Signing: SİMA, DocuSign or by link.'),
    rows: [
      ['kv', L('Müştərinin VÖEN-i', 'VÖEN клиента', 'Client’s VÖEN'), L('1402 345 671', '1402 345 671', '1402 345 671')],
      ['kv', L('Ad', 'Название', 'Name'), L('«Nümunə Servis» MMC', '«Nümunə Servis» MMC', 'Nümunə Servis LLC')],
      ['kv', L('Direktor', 'Директор', 'Director'), L('Rəşidov Elvin', 'Рашидов Эльвин', 'Elvin Rashidov')],
      ['kv', L('Bank və hesab', 'Банк и счёт', 'Bank and account'), L('Kapital Bank · …4401', 'Kapital Bank · …4401', 'Kapital Bank · …4401')],
      ['kv', L('İmza', 'Подпись', 'Signature'), L('SİMA · DocuSign · keçidlə', 'SİMA · DocuSign · по ссылке', 'SİMA · DocuSign · by link')],
      ['tags', [L('Rekvizitlər reyestrdən', 'Реквизиты из реестра', 'Details from the register'), L('SİMA və DocuSign', 'SİMA и DocuSign', 'SİMA and DocuSign')]],
    ],
  },
  {
    key: 'field', more: 'field-sales-crm', chip: [L('Sahə komandası', 'Команда в поле', 'Field team'), L('marşrutlar, vizitlər, GPS', 'маршруты, визиты, GPS', 'routes, visits, GPS')],
    t: '17:45', sky: 'dusk', icon: '⌖', tint: '#14402f', when: L('axşam', 'вечер', 'evening'),
    title: L('Marşrut bitdi: hər vizitin yeri və şəkli var', 'Маршрут закончен: у каждого визита место и фото', 'Route done: every visit has its place and photo'),
    win: [L('Marşrut · Rauf', 'Маршрут · Рауф', 'Route · Rauf'), L('10 vizitdən 9-u', '9 из 10 визитов', '9 of 10 visits')],
    how: L('Vizit GPS ilə təsdiqlənir, şəkil qapıda çəkilir. Hesabatı agent yazmır — CRM özü görür.', 'Визит подтверждён GPS, фото сделано у двери. Отчёт агент не пишет — CRM видит сама.', 'Each visit is confirmed by GPS, the photo taken at the door. The agent writes no report — the CRM sees it.'),
    rows: [
      ['kv', L('Market «Bərəkət» · Nərimanov', 'Маркет «Бярякят» · Нариманов', 'Bərəkət market · Narimanov'), L('qapıda · 2 şəkil', 'у двери · 2 фото', 'at the door · 2 photos'), 'ok'],
      ['kv', L('Ofis · Yasamal', 'Офис · Ясамал', 'Office · Yasamal'), L('qapıda · 1 şəkil', 'у двери · 1 фото', 'at the door · 1 photo'), 'ok'],
      ['kv', L('Klinika · Nizami küç.', 'Клиника · ул. Низами', 'Clinic · Nizami St.'), L('qapıda · 3 şəkil', 'у двери · 3 фото', 'at the door · 3 photos'), 'ok'],
      ['kv', L('Mağaza «Ev üçün» · Xətai', 'Магазин «Эв учун» · Хатаи', 'Ev üçün store · Khatai'), L('bağlı idi, keçirildi', 'закрыто, перенёс', 'closed, moved'), 'miss'],
      ['tags', [L('9 vizit GPS ilə təsdiqlənib', '9 визитов подтверждены GPS', '9 visits confirmed by GPS')]],
    ],
  },
];

function line(r: Row, lang: Lang, side?: ReactNode): ReactNode {
  switch (r[0]) {
    case 'call': return <div className="lh-call"><span className="lh-ring" aria-hidden="true">☎</span><div><b>{r[1][lang]}</b><small>{r[2][lang]}</small></div>{side}</div>;
    case 'in': return <div className="lh-bub">{r[1][lang]}</div>;
    case 'ai': return <div className="lh-bub ai">{r[1][lang]}{r[2] && <small>{r[2][lang]}</small>}</div>;
    case 'mic': return <div className="lh-mic">● {r[1][lang]}</div>;
    case 'big': return <div className="lh-big">{r[1][lang]}</div>;
    case 'kv': return <div className="lh-kv"><span>{r[1][lang]}</span><b className={r[3] ?? ''}>{r[2][lang]}</b></div>;
    case 'tags': return <div className="lh-tags">{r[1].map((x) => <span key={x.az}>{x[lang]}</span>)}</div>;
  }
}
const minutes = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const hhmm = (v: number) => `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;

/** `children` is the heading and the lead; `cta` is the demo button. The listen button and the numbers are drawn here. */
export function HeroDay({ lang, children, cta }: { lang: Lang; children: ReactNode; cta: ReactNode }) {
  const [cur, setCur] = useState(0);
  const [step, setStep] = useState(99); // server and first paint show the whole screen
  const [run, setRun] = useState(0); // replays the current screen line by line
  const [cycle, setCycle] = useState(0); // restarts the wait before the next moment
  const [stopped, setStopped] = useState(false);
  const [hover, setHover] = useState(false);
  const [clock, setClock] = useState(MOMENTS[0].t);
  const [listen, setListen] = useState(false); // the visitor pressed «listen»: the first moment follows the recording
  const [busy, setBusy] = useState(false); // the recording is being fetched
  const audio = useCallAudio(CALL.src, CALL.dur);
  const reduce = useRef(false);
  const dayRef = useRef<HTMLDivElement>(null);
  const tallest = useRef(0);
  const shown = useRef(minutes(MOMENTS[0].t));
  const paused = stopped || hover || listen;
  const m = MOMENTS[cur];
  const live = listen && cur === 0;
  // While the recording plays, a row is on screen once its line has started; the line being said is marked.
  const liveStep = CUE.filter((c) => audio.t >= c).length - 1;
  const saying = live && audio.playing ? CALL.lines.findIndex((l) => audio.t >= l.a && audio.t <= l.b + 0.3) : -1;
  const upTo = live ? liveStep : step;

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // `?m=contracts` (an ad or a link about one module) opens the page on that need, and the day does not walk away from it.
    const want = new URLSearchParams(window.location.search).get('m');
    const at = want ? MOMENTS.findIndex((x) => x.key === want) : -1;
    if (at >= 0) { setCur(at); setStopped(true); return; }
    if (reduce.current) setStopped(true); else setRun(1);
  }, []);

  // The screen of the current moment: the first two rows are there at once, the rest arrive one by one.
  // The very first screen (run 1) stays complete: a visitor decides in the first second, and must not see a blank card.
  useEffect(() => {
    if (run < 2 || reduce.current) return;
    setStep(1);
    const ids = m.rows.slice(2).map((_, k) => window.setTimeout(() => setStep(k + 2), 350 + k * STEP));
    return () => ids.forEach(clearTimeout);
  }, [cur, run, m.rows]);

  // The next moment after DUR, round the day again after the evening.
  useEffect(() => {
    if (paused || !run) return;
    const id = window.setTimeout(() => { setCur((c) => (c + 1) % MOMENTS.length); setRun((r) => r + 1); }, DUR);
    return () => clearTimeout(id);
  }, [paused, run, cycle, cur]);

  // The recording is over: leave the finished call on screen for a moment, then the day goes on.
  useEffect(() => {
    if (audio.playing) setBusy(false);
    if (!listen || !audio.ended) return;
    const id = window.setTimeout(() => { setStep(99); setListen(false); setCycle((c) => c + 1); }, 2600);
    return () => clearTimeout(id);
  }, [listen, audio.ended, audio.playing]);

  // The clock runs to the new time instead of jumping.
  useEffect(() => {
    const to = minutes(m.t), from = shown.current;
    shown.current = to;
    if (reduce.current) { setClock(m.t); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 700);
      setClock(hhmm(Math.round(from + (to - from) * (1 - (1 - k) ** 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [m.t]);

  // The card keeps the height of its tallest screen so far, so the buttons and the track under it do not jump
  // when a shorter moment comes. A new width starts the measure again.
  useEffect(() => {
    const el = dayRef.current;
    if (!el) return;
    if (el.offsetHeight > tallest.current) { tallest.current = el.offsetHeight; el.style.minHeight = `${tallest.current}px`; }
  }, [cur, lang]);
  useEffect(() => {
    let w = window.innerWidth;
    const on = () => { if (window.innerWidth === w) return; w = window.innerWidth; tallest.current = 0; if (dayRef.current) dayRef.current.style.minHeight = ''; };
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const quiet = () => { if (audio.playing) audio.toggle(); setListen(false); setBusy(false); };
  /** The visitor chose a need: show it and stay on it. On a phone the screen is under the buttons — bring it into view. */
  const pick = (i: number) => {
    if (listen) quiet();
    setCur(i); setStopped(true); setRun((r) => Math.max(2, r + 1)); setCycle((c) => c + 1);
    const el = dayRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight - 220) el.scrollIntoView({ block: 'center', behavior: reduce.current ? 'auto' : 'smooth' });
  };
  /** Play, pause or replay the call. The first press brings the night call back on screen. */
  const hear = () => {
    if (audio.playing) { audio.toggle(); return; }
    if (!listen) { setListen(true); setCur(0); setStep(99); }
    setBusy(true);
    audio.toggle();
  };
  const sky = SKY[m.sky];
  const hoverable = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
  const hearTitle = audio.playing ? COPY.hear : listen && audio.started && !audio.ended ? COPY.hearOn : audio.ended ? COPY.hearAgain : COPY.hear;
  const hearSub = audio.playing ? `${COPY.hearStop[lang]} · ${mmss(audio.t)} / ${mmss(CALL.dur)}` : listen && audio.started && !audio.ended ? `${mmss(audio.t)} / ${mmss(CALL.dur)}` : COPY.hearSub[lang];
  const glyph = audio.playing
    ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>
    : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" fill="currentColor" /></svg>;
  // The right side of the call row: a small listen button, or the voice while it plays.
  const side = live && audio.playing
    ? <span className="lh-wave live" aria-hidden="true">{Array.from({ length: 8 }, (_, j) => <i key={j} style={{ height: `${Math.round(5 + audio.level * (9 + ((j * 5) % 8) * 1.6))}px` }} />)}</span>
    : <button type="button" className="lh-mini" onClick={hear}>{glyph}{COPY.mini[lang]}</button>;

  const more = m.more.startsWith('#') ? m.more : solutionPath(lang, m.more);

  return (
    <>
      <div className="lh-grid">
        <div className="lh-top">
          {children}
          <div className="lh-ask">
            <div className="lh-ask-h"><p id="lh-ask-h">{COPY.ask[lang]}</p><a href="#modules">{COPY.all(PRODUCT_LINEUP.length)[lang]} <span aria-hidden="true">↓</span></a></div>
            <div className={`lh-chips${paused ? ' paused' : ''}`} role="group" aria-labelledby="lh-ask-h">
              {MOMENTS.map((x, i) => (
                <button key={x.key} type="button" className={`lh-chip${i === cur ? ' on' : ''}`} aria-pressed={i === cur} onClick={() => pick(i)}>
                  <i style={{ background: x.tint }} aria-hidden="true">{x.icon}</i>
                  <span><b>{x.chip[0][lang]}</b><small>{x.chip[1][lang]}</small></span>
                  {i === cur && !stopped && <u key={`${cur}-${cycle}`} style={{ animationDuration: `${DUR}ms` }} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div ref={dayRef} className={`lh-day${live ? ' live' : ''}`} role="group" aria-label={COPY.day[lang]}
          onMouseEnter={() => { if (hoverable() && !listen) { setHover(true); setStep(99); } }}
          onMouseLeave={() => { if (!hover) return; setHover(false); setCycle((c) => c + 1); }}>
          {(Object.keys(SKY) as Sky[]).map((k) => <div key={k} className="lh-sky" style={{ background: `linear-gradient(160deg, ${SKY[k][0]} 0%, ${SKY[k][1]} 100%)`, opacity: k === m.sky ? 1 : 0 }} />)}
          <div className="lh-stars" aria-hidden="true" style={{ opacity: sky[3] ? 0 : 1 }}>{[[38, 9], [52, 20], [64, 6], [74, 16], [86, 8], [93, 22], [46, 13]].map(([x, y]) => <i key={x} style={{ left: `${x}%`, top: `${y}%` }} />)}</div>
          <div className={`lh-orb ${sky[3] ? 'sun' : 'moon'}`} aria-hidden="true" style={{ '--p': cur / (MOMENTS.length - 1), top: `${110 - sky[2] * 84}px` } as CSSProperties} />
          <div className="lh-head"><span className="lh-clock">{clock}</span><span className="lh-when">{m.when[lang]}</span></div>
          <div className="lh-scr">
            <div className="lh-sh"><i style={{ background: m.tint }} aria-hidden="true">{m.icon}</i>{m.win[0][lang]}<small>{live && !audio.ended ? <><em className="lh-rec" />{COPY.live[lang]} · {mmss(audio.t)}</> : m.win[1][lang]}</small></div>
            <div className="lh-sb">{m.rows.map((r, k) => <div key={`${cur}-${k}`} className={`lh-it${upTo >= k ? ' in' : live ? ' soon' : ''}${saying === k ? ' say' : ''}`}>{line(r, lang, cur === 0 ? side : undefined)}</div>)}</div>
          </div>
          <div className="lh-foot"><p>{live ? COPY.spoken[lang] : m.how[lang]}</p>
            <a className="lh-more" href={more}>{COPY.more[lang]} <span aria-hidden="true">→</span></a>
            <button type="button" className="lh-pp" aria-label={stopped ? COPY.play[lang] : COPY.pause[lang]} onClick={() => { if (listen) { quiet(); return; } setStopped(!stopped); setStep(99); setRun((r) => r || 1); setCycle((c) => c + 1); }}>{stopped ? '▶' : '❚❚'}</button>
          </div>
        </div>
        <div className="lh-bot">
          <div className="hs-acts">
            <button type="button" className={`lh-hear${audio.playing ? ' on' : ''}${busy && !audio.playing ? ' busy' : ''}`} onClick={hear} aria-pressed={audio.playing}>
              <span className="lh-hear-disc">{glyph}</span>
              <span className="lh-hear-txt"><span><b>{hearTitle[lang]}</b><small>{hearSub}</small></span><span className="lh-hear-ghost" aria-hidden="true"><b>{COPY.hear[lang]}</b><small>{COPY.hearSub[lang]}</small></span></span>
              {listen && <i className="lh-hear-bar" style={{ width: `${Math.min(100, (audio.t / CALL.dur) * 100)}%` }} aria-hidden="true" />}
            </button>
            {cta}
          </div>
          <ul className="lh-proof">{PROOF.map(([n, t]) => <li key={t.en}><b>{n[lang]}</b><span>{t[lang]}</span></li>)}</ul>
        </div>
      </div>
      <p className="lh-note">{COPY.sample[lang]}</p>
    </>
  );
}
