'use client';

/**
 * «One ordinary day»: what LeadDrive does at seven moments of a working day, each shown as a small live
 * screen, then an index of every module. Replaces the product map at the top of the page; the map itself
 * stays below, folded, and opens for every #map-<domain> / #product-map link (topbar, footer, pain cards).
 *
 * Every moment is something the CRM does in production today (checked against leaddrive-v2 on 2026-12-04).
 * Don't add a moment for a feature that only has a screen: marketing and loyalty once promised an A/B
 * winner and birthday points that never fired (leaddrive-site#61).
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowRight, CalendarDays, ChevronDown, CreditCard, FileText, MapPin, MessageCircle, Mic, Phone } from 'lucide-react';
import { TypedH2 } from './Typewriter';
import { PRODUCT_LINEUP, publicDomains, type Lang } from '@/lib/product-map';
import { solutionPath } from '@/lib/solutions';

type T3 = Record<Lang, string>;
const L = (az: string, ru: string, en: string): T3 => ({ az, ru, en });
/** Russian plural: 1 модуль, 2 модуля, 5 модулей, 21 модуль. */
const ruN = (n: number, one: string, few: string, many: string) => {
  const d = n % 10, h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};
const LIVE = '/live/#';
const DUR = 9000; // one moment while the day plays by itself
const STEP = 850;

type Sky = 'night' | 'dawn' | 'day' | 'noon' | 'after' | 'dusk' | 'evening';
type Link = { label: T3; href: (lang: Lang) => string };
const sol = (slug: string) => (lang: Lang) => solutionPath(lang, slug);
const map = (domain: string) => () => `#map-${domain}`;

const COPY = {
  a: L('Adi bir iş günü.', 'Один обычный день.', 'One ordinary day.'),
  b: L('Və LeadDrive onda nə edir.', 'И что в нём делает LeadDrive.', 'And what LeadDrive does in it.'),
  intro: L('Funksiyaların siyahısı yox — hər şirkətdə olan yeddi an. CRM-də belə görünür.', 'Не список функций, а семь моментов, которые бывают в любой компании. Так они выглядят в CRM.', 'Not a feature list — seven moments every company has. This is how they look in the CRM.'),
  sample: L('Ekranlardakı məlumatlar — nümunə', 'Данные на экранах — образец', 'Data on the screens is a sample'),
  live: L('Təqdimatda · 40 san', 'В презентации · 40 сек', 'In the presentation · 40 s'),
  play: L('Bütün günə baxın · 1 dəq', 'Смотреть весь день · 1 мин', 'Watch the whole day · 1 min'),
  idxA: L('Bunlar nədən qurulub', 'Из чего это собрано', 'What it is built from'),
  idxIntro: (n: number) => L(`${n} modul bir sistemdə: müştəri, yazışma, müqavilə, hesab və vizit — bir kartda. Yalnız lazım olanları qoşursunuz.`, `${ruN(n, 'модуль', 'модуля', 'модулей')} в одной системе: клиент, переписка, договор, счёт и визит — в одной карточке. Включаете только нужные.`, `${n} modules in one system: the client, messages, contract, invoice and visit on one card. Switch on only what you need.`),
  details: (n: number) => L(`Bütün bölmələr ətraflı · ${n} istiqamət`, `Все разделы подробно · ${ruN(n, 'направление', 'направления', 'направлений')}`, `All sections in detail · ${n} areas`),
  hide: L('Ətraflı xəritəni gizlət', 'Свернуть подробную карту', 'Hide the detailed map'),
  close1: L('Bu günü sizin məlumatlarınızla göstərək.', 'Покажем этот день на ваших данных.', 'We will show this day on your own data.'),
  close2: L('Azərbaycanca, rusca və ya ingiliscə.', 'По-азербайджански, по-русски или по-английски.', 'In Azerbaijani, Russian or English.'),
  demo: L('Demoya yazılın', 'Записаться на демо', 'Book a demo'),
};

type Moment = { t: string; sky: Sky; when: T3; title: T3; how: T3; live: string; mods: Link[]; win: [ReactNode, T3, T3]; steps: number; scene: (lang: Lang, at: (n: number) => string, done: boolean) => ReactNode };

/** A line in Azerbaijani with its translation underneath on the ru/en pages. */
function Az({ text, tr, lang }: { text: string; tr?: T3; lang: Lang }) {
  return <>{text}{tr && lang !== 'az' && <small>{tr[lang]}</small>}</>;
}
function Wave({ n = 9 }: { n?: number }) {
  return <span className="od-wave" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.09}s` }} />)}</span>;
}

const MOMENTS: Moment[] = [
  {
    t: '02:14', sky: 'night', when: L('gecə', 'ночь', 'night'), live: 'zeng', steps: 6,
    title: L('Müştəri gecə zəng edir — AI cavab verir və görüşə yazır', 'Клиент звонит ночью — ИИ отвечает и записывает на встречу', 'A client calls at night — AI answers and books a visit'),
    how: L('AI operator azərbaycanca danışır, boş vaxtı təqvimdən götürür və müştərini yazır. Yeni nömrədən lid və menecerə tapşırıq yaranır — səhər hamısı CRM-dədir.', 'ИИ-оператор говорит по-азербайджански, берёт свободное время из календаря и записывает клиента. С нового номера создаются лид и задача менеджеру — утром всё уже в CRM.', 'The AI operator speaks Azerbaijani, takes a free slot from the calendar and books the client. A new number becomes a lead with a task for a manager — by morning it is all in the CRM.'),
    mods: [{ label: L('AI Zəng Mərkəzi', 'ИИ колл-центр', 'AI Call Centre'), href: sol('online-booking') }],
    win: [<Phone key="i" size={15} />, L('Zənglər', 'Звонки', 'Calls'), L('Gələn · 0:41', 'Входящий · 0:41', 'Incoming · 0:41')],
    scene: (lang, at) => {
      const ai = L('AI', 'ИИ', 'AI')[lang], cl = L('MÜŞTƏRİ', 'КЛИЕНТ', 'CLIENT')[lang];
      return <>
        <div className={`od-call ${at(0)}`}><span className="od-av"><Phone size={16} /></span><div><b>+994 55 *** ** 18 · {L('yeni nömrə', 'новый номер', 'new number')[lang]}</b><small>{L('AI operator dərhal cavab verdi', 'ИИ-оператор ответил сразу', 'The AI operator answered at once')[lang]}</small></div><Wave /></div>
        <div className="od-two">
          <div className="od-col">
            <div className={`od-ln ${at(1)}`}><span className="who">{cl}</span><span><Az lang={lang} text="Salam! Sabah görüşə yazılmaq olar?" tr={L('', 'Здравствуйте! Можно записаться на завтра?', 'Hello! Can I book for tomorrow?')} /></span></div>
            <div className={`od-ln ${at(2)}`}><span className="who ai">{ai}</span><span><Az lang={lang} text="Sabah 11:00 və 15:30 boşdur. Hansı uyğundur?" tr={L('', 'Завтра свободно 11:00 и 15:30. Какое удобно?', 'Tomorrow 11:00 and 15:30 are free. Which suits you?')} /></span></div>
            <div className={`od-ln ${at(3)}`}><span className="who">{cl}</span><span><Az lang={lang} text="Saat on bir. Adım Kamrandır." tr={L('', 'В одиннадцать. Меня зовут Камран.', 'Eleven. My name is Kamran.')} /></span></div>
          </div>
          <div className={`od-card ${at(4)}`}>
            <div className="od-h">{L('Görüş yazıldı', 'Запись создана', 'Visit booked')[lang]} <em className="ok">{L('təqvimdə', 'в календаре', 'in the calendar')[lang]}</em></div>
            <div className="od-it"><span>{L('Sabah', 'Завтра', 'Tomorrow')[lang]}</span><span>11:00</span></div>
            <div className="od-it"><span>{L('Müştəri', 'Клиент', 'Client')[lang]}</span><span>Kamran · +994 55 *** ** 18</span></div>
            <div className="od-sum"><span>{L('Mənbə', 'Источник', 'Source')[lang]}</span><span>{L('telefon, AI', 'телефон, ИИ', 'phone, AI')[lang]}</span></div>
            <div className={`od-tags ${at(5)}`}><span className="od-tag">{L('Lid yaradıldı', 'Лид создан', 'Lead created')[lang]}</span><span className="od-tag">{L('Menecerə tapşırıq', 'Задача менеджеру', 'Task for a manager')[lang]}</span></div>
          </div>
        </div>
      </>;
    },
  },
  {
    t: '08:55', sky: 'dawn', when: L('səhər', 'утро', 'morning'), live: 'analitika', steps: 5,
    title: L('Səhər səslə soruşursunuz: «Nəyi buraxdım?»', 'Утром вы спрашиваете голосом: «Что я пропустил?»', 'In the morning you ask aloud: “What did I miss?”'),
    how: L('Səsli köməkçi gecənin CRM məlumatları ilə cavab verir: zənglər, yazışmalar, yeni müraciətlər, görüşlər. Hesabatsız və əməkdaşlara zəngsiz.', 'Голосовой помощник отвечает по данным CRM за ночь: звонки, переписка, новые заявки, записи. Без отчётов и звонков сотрудникам.', 'The voice assistant answers from the night’s CRM data: calls, messages, new leads, bookings. No reports, no calling around.'),
    mods: [{ label: L('Analitika və Da Vinci', 'Аналитика и Da Vinci', 'Analytics and Da Vinci'), href: map('analytics') }],
    win: [<Mic key="i" size={15} />, L('Səsli köməkçi', 'Голосовой помощник', 'Voice assistant'), L('bu gün, 08:55', 'сегодня, 08:55', 'today, 08:55')],
    scene: (lang, at) => <>
      <div className={`od-mic ${at(0)}`}><Mic size={18} />{L('«Nəyi buraxdım?»', '«Что я пропустил?»', '“What did I miss?”')[lang]}<Wave n={7} /></div>
      <div className="od-card od-ans">
        <div className={`od-h ${at(1)}`}>{L('Gecə, siz yoxkən', 'За ночь, пока вас не было', 'Overnight, while you were away')[lang]} <em className="ok">{L('CRM məlumatlarından', 'из данных CRM', 'from CRM data')[lang]}</em></div>
        {[
          [L('3 zəng', '3 звонка', '3 calls'), L('AI cavab verdi: 2 müştəri görüşə yazıldı, 1 sual menecerə ötürüldü', 'ответил ИИ: 2 клиента записаны на встречу, 1 вопрос передан менеджеру', 'answered by AI: 2 clients booked, 1 question passed to a manager')],
          [L('14 mesaj', '14 сообщений', '14 messages'), L('WhatsApp və Instagram-da: 12-sinə AI cavab verdi, 2-si əməkdaşı gözləyir', 'в WhatsApp и Instagram: на 12 ответил ИИ, 2 ждут сотрудника', 'on WhatsApp and Instagram: AI answered 12, 2 wait for a person')],
          [L('2 müraciət', '2 заявки', '2 leads'), L('zənglərdən yeni lidlər, tapşırıqlar qoyulub', 'новые лиды из звонков, задачи поставлены', 'new leads from calls, tasks assigned')],
        ].map(([n, s], k) => <div key={k} className={`od-it ${at(k + 2)}`}><span className="n">{n[lang]}</span><span>{s[lang]}</span></div>)}
      </div>
    </>,
  },
  {
    t: '11:10', sky: 'day', when: L('gündüz', 'день', 'midday'), live: 'omni', steps: 6,
    title: L('Instagram-da qiymət soruşurlar. AI qiymət siyahınızdan cavab verir', 'Спрашивают цену в Instagram. ИИ отвечает по вашему прайсу', 'Someone asks a price on Instagram. AI answers from your price list'),
    how: L('AI əvvəlcə əməkdaşlarınızın cavablarından öyrənir. Qiyməti yalnız sizin məlumatlarınızdan deyir; orada olmayan endirimi vəd etmir — insana ötürür.', 'ИИ сначала учится на ответах ваших сотрудников. Цену называет только из ваших данных; скидку, которой там нет, не обещает — передаёт человеку.', 'AI first learns from your staff’s replies. It quotes prices only from your data; a discount that isn’t there it does not promise — it hands over to a person.'),
    mods: [{ label: L('Omni-Channel', 'Омниканал', 'Omnichannel'), href: sol('whatsapp-crm') }],
    win: [<MessageCircle key="i" size={15} />, L('Gələnlər', 'Входящие', 'Inbox'), L('bütün kanallar', 'все каналы', 'all channels')],
    scene: (lang, at) => <div className="od-two od-chats">
      <div className={`od-chlist ${at(0)}`}>
        {[['#d6249f', 'Instagram'], ['#25d366', 'WhatsApp'], ['#0084ff', 'Messenger'], ['#229ed9', 'Telegram'], ['#f65316', L('Sayt çatı', 'Чат сайта', 'Website chat')[lang]]].map(([c, n], k) => <div key={n} className={k === 0 ? 'on' : ''}><i style={{ background: c }} />{n}</div>)}
      </div>
      <div className="od-chat">
        <div className={`od-bub cin ${at(1)}`}><Az lang={lang} text="Salam, «Kompakt» divan neçəyədir?" tr={L('', 'Здравствуйте, сколько стоит диван «Компакт»?', 'Hi, how much is the “Kompakt” sofa?')} /></div>
        <div className={`od-bub out ${at(2)}`}>Salam! «Kompakt» — 890 ₼, Bakı daxilində çatdırılma pulsuz. Rəngini seçək?<small>{L('AI · qiymət siyahınızdan', 'Здравствуйте! «Компакт» — 890 ₼, доставка по Баку бесплатно. Подберём цвет?', 'Hello! “Kompakt” is 890 ₼, free delivery in Baku. Shall we pick a colour?')[lang]}</small></div>
        <div className={`od-bub cin ${at(3)}`}><Az lang={lang} text="Endirim olar?" tr={L('', 'А скидку можно?', 'Any discount?')} /></div>
        <div className={`od-bub out ${at(4)}`}>Endirimi menecer deyəcək — indi ona ötürürəm.<small>{L('AI · endirim məlumatlarınızda yoxdur', 'Про скидку скажет менеджер — передаю ему.', 'A manager will tell you about the discount — passing you over now.')[lang]}</small></div>
        <div className={`od-tags ${at(5)}`}><span className="od-tag">{L('Qiymət siyahıdan', 'Цена из прайса', 'Price from your list')[lang]}</span><span className="od-tag warm">{L('Endirim → əməkdaş Leylaya', 'Скидка → сотруднику Лейле', 'Discount → handed to Leyla')[lang]}</span></div>
      </div>
    </div>,
  },
  {
    t: '13:30', sky: 'noon', when: L('nahar', 'обед', 'lunchtime'), live: 'gorus', steps: 4,
    title: L('Müştəri WhatsApp-da özü yazılır, bir dəqiqəyə', 'Клиентка сама записывается в WhatsApp за минуту', 'A client books herself on WhatsApp in a minute'),
    how: L('Boş vaxt cədvəlinizdən götürülür, yazılış təqvimə düşür, müştəriyə xatırlatma özü gedir.', 'Свободное время берётся из вашего графика, запись встаёт в календарь, напоминание клиенту уходит само.', 'Free slots come from your schedule, the booking lands in the calendar, and the reminder goes out by itself.'),
    mods: [{ label: L('Görüşlər', 'Встречи', 'Bookings'), href: sol('online-booking') }],
    win: [<CalendarDays key="i" size={15} />, L('Görüşlər · WhatsApp', 'Встречи · WhatsApp', 'Bookings · WhatsApp'), L('salon, çərşənbə axşamı', 'салон, вторник', 'salon, Tuesday')],
    scene: (lang, at, done) => <div className="od-two">
      <div className="od-chat">
        <div className={`od-bub cin ${at(0)}`}><Az lang={lang} text="Sabah saç kəsimi olar?" tr={L('', 'Можно завтра на стрижку?', 'Can I get a haircut tomorrow?')} /></div>
        <div className={`od-bub out wide ${at(1)}`}><Az lang={lang} text="Sabah boş vaxtlar:" tr={L('', 'Свободное время завтра:', 'Free times tomorrow:')} /><div className="od-slots">{['10:00', '11:30', '15:00', '17:30'].map((s) => <span key={s} className={s === '11:30' && done ? 'pick' : ''}>{s}</span>)}</div></div>
        <div className={`od-bub out ${at(3)}`}><Az lang={lang} text="Yazıldınız: sabah, 11:30, usta Nərmin. Bir gün əvvəl xatırladacağıq." tr={L('', 'Записали: завтра в 11:30, мастер Нармин. Напомним за день.', 'Booked: tomorrow at 11:30 with Narmin. We will remind you a day before.')} /></div>
      </div>
      <div className={`od-cal ${at(2)}`}>
        <div className="h"><span>{L('Nərmin · sabah', 'Нармин · завтра', 'Narmin · tomorrow')[lang]}</span></div>
        <div className="sl"><span>10:00</span><span className="ev">{L('Boyama', 'Окрашивание', 'Colouring')[lang]}</span></div>
        <div className="sl"><span>11:30</span><span className={`ev new ${at(3)}`}>{L('Saç kəsimi · Aysel · WhatsApp-dan', 'Стрижка · Айсель · из WhatsApp', 'Haircut · Aysel · via WhatsApp')[lang]}</span></div>
        <div className="sl"><span>13:00</span><span className="ev">{L('Manikür', 'Маникюр', 'Manicure')[lang]}</span></div>
        <div className="sl"><span>15:00</span><span className="free">{L('boş', 'свободно', 'free')[lang]}</span></div>
      </div>
    </div>,
  },
  {
    t: '15:20', sky: 'after', when: L('günortadan sonra', 'после обеда', 'afternoon'), live: 'muqavile', steps: 5,
    title: L('Müqavilə: VÖEN yazdınız, rekvizitlər özü doldu', 'Договор: ввели VÖEN, и реквизиты встали сами', 'A contract: type the VÖEN and the details fill themselves'),
    how: L('Şablon — öz Word müqavilənizdən. Rekvizitlər — vergi reyestrindən. İmza — keçidlə; ödəniş və uzadılma müddətlərini CRM özü xatırladacaq.', 'Шаблон — из вашего же договора Word. Реквизиты — из налогового реестра. Подпись — по ссылке, а сроки оплаты и продления CRM напомнит сама.', 'The template is your own Word contract. The details come from the tax registry. Signing is by link, and the CRM reminds you of payment and renewal dates.'),
    mods: [{ label: L('Müqavilələr', 'Договоры', 'Contracts'), href: sol('contract-management') }],
    win: [<FileText key="i" size={15} />, L('Yeni müqavilə', 'Новый договор', 'New contract'), L('addım 2 / 4', 'шаг 2 из 4', 'step 2 of 4')],
    scene: (lang, at, done) => <>
      <div className={`od-steps ${at(0)}`}>{(lang === 'az' ? ['Şablon', 'Tərəflər', 'Şərtlər', 'İmza'] : lang === 'ru' ? ['Шаблон', 'Стороны', 'Условия', 'Подпись'] : ['Template', 'Parties', 'Terms', 'Signature']).map((s, k) => <span key={s} className={k < 2 ? 'd' : ''}>{s}</span>)}</div>
      <div className="od-two">
        <div className="od-col">
          <div className={`od-fld ${at(0)}`}><label>{L('Müştərinin VÖEN-i', 'VÖEN клиента', 'Client VÖEN')[lang]}</label><div>1402 345 671</div></div>
          <div className={`od-fld ${at(1)}`}><label>{L('Ad', 'Название', 'Name')[lang]}</label><div className="fill">«Nümunə Servis» MMC</div></div>
          <div className={`od-fld ${at(1)}`}><label>{L('Direktor', 'Директор', 'Director')[lang]}</label><div className="fill">Rəşidov Elvin</div></div>
          <div className={`od-fld ${at(2)}`}><label>{L('Bank və hesab', 'Банк и счёт', 'Bank and account')[lang]}</label><div className="fill">Kapital Bank · …4401</div></div>
        </div>
        <div className={`od-card ${at(3)}`}>
          <div className="od-h">{L('Xidmət müqaviləsi №\u00a02026\u2011118', 'Договор услуг №\u00a02026\u2011118', 'Service contract No.\u00a02026\u2011118')[lang]} <em className="ok">{done ? L('imzalandı ✓', 'подписан ✓', 'signed ✓')[lang] : L('göndərildi', 'отправлен', 'sent')[lang]}</em></div>
          <div className="od-it"><span>{L('Şablon', 'Шаблон', 'Template')[lang]}</span><span>{L('Word faylınızdan', 'из вашего Word', 'from your Word file')[lang]}</span></div>
          <div className="od-it"><span>{L('İmza', 'Подпись', 'Signature')[lang]}</span><span>{L('keçidlə', 'по ссылке', 'by link')[lang]}</span></div>
          <div className="od-it"><span>{L('Ödəniş', 'Оплата до', 'Payment by')[lang]}</span><span>{L('15.12-dək · 7 gün qabaq xatırladırıq', '15.12 · напомним за 7 дней', '15.12 · reminder 7 days before')[lang]}</span></div>
          <div className={`od-tags ${at(4)}`}><span className="od-tag">{L('Rekvizitlər reyestrdən', 'Реквизиты из реестра', 'Details from the registry')[lang]}</span></div>
        </div>
      </div>
    </>,
  },
  {
    t: '17:45', sky: 'dusk', when: L('axşam', 'вечер', 'evening'), live: 'sahe', steps: 6,
    title: L('Agent marşrutu bitirdi: hər vizitin yeri və şəkli var', 'Агент закончил маршрут: у каждого визита — место и фото', 'An agent finished the route: every visit has a place and a photo'),
    how: L('Marşrut, müştərinin yanında GPS ilə qeyd, şəkil və vizitin nəticəsi. Rəhbər bunu hesabat gözləmədən telefonda görür.', 'Маршрут, отметка у клиента по GPS, фото и итог визита. Руководитель видит это в телефоне, не дожидаясь отчёта.', 'Route, GPS check-in at the client, photos and the visit outcome. The manager sees it on the phone without waiting for a report.'),
    mods: [{ label: L('Sahə satışı', 'Полевые продажи', 'Field sales'), href: sol('field-sales-crm') }],
    win: [<MapPin key="i" size={15} />, L('Marşrut · Rauf', 'Маршрут · Рауф', 'Route · Rauf'), L('10 vizitdən 9-u', '9 из 10 визитов', '9 of 10 visits')],
    scene: (lang, at, done) => <div className="od-two">
      <div className={`od-map ${at(0)}`}>
        <svg viewBox="0 0 320 250" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 L320 40 M0 150 L320 170 M60 0 L90 250 M200 0 L230 250" stroke="#dfe4de" strokeWidth="10" />
          <path className={`od-route${done || at(1).endsWith(' in') ? ' on' : ''}`} d="M30 210 C70 180 60 120 110 110 S190 70 210 120 S270 190 290 60" pathLength={1} fill="none" stroke="#f65316" strokeWidth="3" strokeLinecap="round" />
          <g fill="#1d7a52"><circle cx="30" cy="210" r="7" /><circle cx="110" cy="110" r="7" /><circle cx="210" cy="120" r="7" /><circle cx="290" cy="60" r="7" /></g>
          <circle cx="160" cy="88" r="7" fill="#f65316" />
        </svg>
      </div>
      <div className="od-col od-visits">
        {[
          [L('Market «Bərəkət» · Nərimanov', 'Маркет «Бярякят» · Наримановский', 'Bərəkət market · Narimanov'), L('qapıda · 2 şəkil', 'у двери · 2 фото', 'at the door · 2 photos'), true],
          [L('Ofis · Yasamal', 'Офис клиента · Ясамал', 'Client office · Yasamal'), L('qapıda · 1 şəkil', 'у двери · 1 фото', 'at the door · 1 photo'), true],
          [L('Klinika · Nizami küç.', 'Клиника · ул. Низами', 'Clinic · Nizami St.'), L('qapıda · 3 şəkil', 'у двери · 3 фото', 'at the door · 3 photos'), true],
          [L('Mağaza «Ev üçün» · Xətai', 'Магазин «Эв учун» · Хатаи', 'Ev üçün store · Khatai'), L('bağlı idi, keçirdi', 'закрыто, перенёс', 'closed, moved'), false],
        ].map(([a, b, ok], k) => <div key={k} className={`od-it ${at(k + 1)}`}><span>{(a as T3)[lang]}</span><span className={ok ? 'ok' : 'miss'}>{(b as T3)[lang]}</span></div>)}
        <div className={`od-tags ${at(5)}`}><span className="od-tag">{L('9 vizit GPS ilə təsdiqlənib', '9 визитов подтверждены GPS', '9 visits confirmed by GPS')[lang]}</span></div>
      </div>
    </div>,
  },
  {
    t: '19:05', sky: 'evening', when: L('günün sonu', 'конец дня', 'end of day'), live: 'maliyye', steps: 4,
    title: L('Müştəri kartla ödədi. Borc bağlandı, xal yazıldı', 'Клиент оплатил картой. Долг закрыт, баллы начислены', 'The client paid by card. The debt is closed, points added'),
    how: L('Hesab kartla ödəniş keçidi ilə gedir. Ödənilməyənə qədər CRM müştəriyə özü xatırladır. Ödədi — borc bağlanır, loyallıq xalları yazılır.', 'Счёт уходит со ссылкой на оплату картой. Пока он не оплачен, CRM сама напоминает клиенту. Оплатил — долг закрыт, баллы лояльности начислены.', 'The invoice goes out with a card-payment link. Until it is paid, the CRM reminds the client by itself. Once paid, the debt closes and loyalty points are added.'),
    mods: [{ label: L('Maliyyə', 'Финансы', 'Finance'), href: sol('invoicing-finance') }, { label: L('Loyallıq', 'Лояльность', 'Loyalty'), href: map('loyalty') }],
    win: [<CreditCard key="i" size={15} />, L('Hesab INV-0148', 'Счёт INV-0148', 'Invoice INV-0148'), L('«Nümunə Servis» MMC', '«Nümunə Servis» MMC', '«Nümunə Servis» LLC')],
    scene: (lang, at, done) => <div className="od-two">
      <div className={`od-card ${at(0)}`}>
        <div className="od-h">INV-0148 · 320,00 ₼ <em className={done ? 'ok' : ''}>{done ? L('ödənildi ✓', 'оплачен ✓', 'paid ✓')[lang] : L('ödəniş gözləyir', 'ждёт оплаты', 'awaiting payment')[lang]}</em></div>
        <div className="od-it"><span>{L('Xatırlatma 1', 'Напоминание 1', 'Reminder 1')[lang]}</span><span>{L('3 gün qabaq göndərildi', 'отправлено за 3 дня', 'sent 3 days before')[lang]}</span></div>
        <div className="od-it"><span>{L('Xatırlatma 2', 'Напоминание 2', 'Reminder 2')[lang]}</span><span>{L('son gün göndərildi', 'отправлено в день срока', 'sent on the due date')[lang]}</span></div>
        <div className={`od-it ${at(2)}`}><span>{L('Ödəniş', 'Оплата', 'Payment')[lang]}</span><span className="ok">{L('kartla · Kapital Bank', 'картой · Kapital Bank', 'by card · Kapital Bank')[lang]}</span></div>
      </div>
      <div className="od-col">
        <div className={`od-card od-debt${done ? ' paid' : ''} ${at(1)}`}><div className="od-h">{L('Müştərinin borcu', 'Долг клиента', 'Client debt')[lang]}</div><div className="big">{done ? '0 ₼' : '320 ₼'}</div><div className="tr"><i /></div></div>
        <div className={`od-card ${at(3)}`}><div className="od-h">{L('Loyallıq', 'Лояльность', 'Loyalty')[lang]} <em className="ok">{L('+320 xal', '+320 баллов', '+320 points')[lang]}</em></div>
          <div className="od-it"><span>{L('Balans', 'Баланс', 'Balance')[lang]}</span><span>{L('1 640 xal', '1 640 баллов', '1,640 points')[lang]}</span></div>
          <div className="od-it"><span>{L('Səviyyə', 'Уровень', 'Tier')[lang]}</span><span>{L('Gümüş', 'Серебро', 'Silver')[lang]}</span></div>
        </div>
      </div>
    </div>,
  },
];

/** The module index, keyed by the presentation scene (PRODUCT_LINEUP.live). scripts/check-lineup.mjs fails the build
 * when a lineup module has no place here, so the index always lists the same tiles as the presentation. */
const GROUPS: { title: T3; sep?: true; live: string[] }[] = [
  { title: L('Satış və müştəri', 'Продажи и клиенты', 'Sales and clients'), live: ['satis', 'techizat', 'muqavile', 'gorus', 'maliyye', 'loyalliq'] },
  { title: L('Ünsiyyət', 'Общение', 'Communication'), live: ['omni', 'zeng', 'destek', 'brend', 'marketinq'] },
  { title: L('Komanda və nəzarət', 'Команда и контроль', 'Team and control'), live: ['lovhe', 'sahe', 'tabel', 'analitika'] },
  { title: L('Ayrıca məhsullar', 'Отдельные продукты', 'Separate products'), sep: true, live: ['ziyaretci', 'qiymet', 'satinalma'] },
];
const INDEX: Record<string, { name: T3; line: T3; href: (lang: Lang) => string }> = {
  satis: { name: L('Satış', 'Продажи', 'Sales'), line: L('Satış qıfı, təkliflər, proqnoz və menecer reytinqi', 'Воронка, предложения, прогноз и рейтинг менеджеров', 'Pipeline, proposals, forecast and a manager ranking'), href: sol('sales-crm') },
  techizat: { name: L('Təchizat', 'Закупки под заказ', 'Purchasing'), line: L('Sövdələşmədən alış sorğusu, təchizatçı təklifləri, sifariş və marja', 'Заявка из сделки, предложения поставщиков, заказ и маржа', 'A request from the deal, supplier quotes, the order and the margin'), href: map('supply') },
  muqavile: { name: L('Müqavilələr', 'Договоры', 'Contracts'), line: L('Öz Word faylınızdan; VÖEN rekvizitləri doldurur; keçidlə imza; müddətlər və uzadılma', 'Из вашего Word; VÖEN заполняет реквизиты; подпись по ссылке; сроки и продление', 'From your own Word file; the VÖEN fills in the details; signing by link; dates and renewals'), href: sol('contract-management') },
  gorus: { name: L('Görüşlər', 'Встречи', 'Bookings'), line: L('Keçidlə və WhatsApp-da onlayn yazılış, xatırlatmalar, zalda ekran', 'Онлайн-запись по ссылке и в WhatsApp, напоминания, экран в зале', 'Online booking by link and on WhatsApp, reminders, a screen in the hall'), href: sol('online-booking') },
  maliyye: { name: L('Maliyyə', 'Финансы', 'Finance'), line: L('Hesablar, borclar və xatırlatmalar, kartla ödəniş, gəlirlilik', 'Счета, долги и напоминания, оплата картой, рентабельность', 'Invoices, debts and reminders, card payment, profitability'), href: sol('invoicing-finance') },
  loyalliq: { name: L('Loyallıq', 'Лояльность', 'Loyalty'), line: L('Səviyyələr və mükafatlar; ödəniş və sövdələşmə üçün xal; kassada QR', 'Уровни и награды; баллы за оплату и сделку; касса по QR', 'Tiers and rewards; points for payments and deals; QR at the till'), href: map('loyalty') },
  omni: { name: L('Omni-Channel', 'Омниканал', 'Omnichannel'), line: L('WhatsApp, Instagram, Messenger, Telegram və sayt çatı bir lentdə; AI cavab verir', 'WhatsApp, Instagram, Messenger, Telegram и чат сайта в одной ленте; ИИ отвечает', 'WhatsApp, Instagram, Messenger, Telegram and website chat in one feed; AI answers'), href: sol('whatsapp-crm') },
  zeng: { name: L('AI Zəng Mərkəzi', 'ИИ колл-центр', 'AI Call Centre'), line: L('Zənglər CRM-də; AI operator azərbaycanca cavab verir', 'Звонки в CRM; ИИ-оператор отвечает по-азербайджански', 'Calls in the CRM; an AI operator answers in Azerbaijani'), href: sol('crm-for-distribution') },
  destek: { name: L('Service Desk', 'Service Desk', 'Service Desk'), line: L('Cavab müddəti olan müraciətlər, bilik bazası, müştəri portalı', 'Обращения со сроками ответа, база знаний, портал клиента', 'Tickets with response times, a knowledge base, a client portal'), href: sol('support-helpdesk-crm') },
  brend: { name: L('Brend monitorinqi', 'Мониторинг бренда', 'Brand monitoring'), line: L('İnternetdə şirkət haqqında nə yazırlar', 'Что пишут о компании в интернете', 'What the internet says about your company'), href: map('social') },
  marketinq: { name: L('Marketinq', 'Маркетинг', 'Marketing'), line: L('Statuslu e-poçt və WhatsApp göndərişləri, NPS, satışların reklama ötürülməsi', 'Рассылки email и WhatsApp со статусами, NPS, передача продаж в рекламу', 'Email and WhatsApp broadcasts with statuses, NPS, sales sent back to your ads'), href: sol('marketing-automation') },
  lovhe: { name: L('Tapşırıqlar', 'Задачи', 'Tasks'), line: L('Lövhələr, «Mənim işlərim», təqvim və komanda hesabatları', 'Доски, «Мои задачи», календарь и отчёты по командам', 'Boards, “My tasks”, a calendar and team reports'), href: map('core') },
  sahe: { name: L('Sahə satışı', 'Полевые продажи', 'Field sales'), line: L('Marşrutlar, GPS və şəkilli vizitlər, agent tətbiqi', 'Маршруты, визиты с GPS и фото, приложение для агентов', 'Routes, visits with GPS and photos, an app for agents'), href: sol('field-sales-crm') },
  tabel: { name: L('İş vaxtı uçotu', 'Учёт рабочего времени', 'Time tracking'), line: L('HR üçün: gəliş-gediş, tabel, məzuniyyətlər', 'Для HR: приход и уход, табель, отпуска', 'For HR: arrivals and departures, timesheets, leave'), href: map('field') },
  analitika: { name: L('Analitika', 'Аналитика', 'Analytics'), line: L('Hesabat qurucusu, KPI reytinqi, satış proqnozu', 'Конструктор отчётов, KPI-рейтинг, прогноз продаж', 'A report builder, a KPI ranking, a sales forecast'), href: map('analytics') },
  ziyaretci: { name: L('Ziyarətçi analitikası', 'Аналитика посетителей', 'Visitor analytics'), line: L('Kamera neçə nəfərin girdiyini sayır', 'Камера считает, сколько людей зашло', 'A camera counts how many people came in'), href: map('separate') },
  qiymet: { name: L('Qiymət monitorinqi', 'Мониторинг цен', 'Price monitoring'), line: L('Rəqiblərin qiymətləri hər gün', 'Цены конкурентов каждый день', 'Competitor prices every day'), href: map('separate') },
  satinalma: { name: L('Satınalma', 'Закупки и тендеры', 'Procurement'), line: L('Sorğu → tender və ya auksion → müqavilə → ödəniş', 'Заявка → тендер или аукцион → договор → оплата', 'Request → tender or auction → contract → payment'), href: map('separate') },
};

const MAP_HASH = (h: string) => h === '#product-map' || h.startsWith('#map-');

/** `day={false}`: the home page plays the day in its first screen (HeroDay.tsx), so only the index, the map and the
 * closing call stay here. */
export function OneDay({ lang, demoHref, children, day = true }: { lang: Lang; demoHref: string; children: ReactNode; day?: boolean }) {
  const [cur, setCur] = useState(0);
  const [step, setStep] = useState(99); // before hydration everything is shown: the whole day is in the HTML
  const [run, setRun] = useState(0); // bumps every time a moment should play its screen from the start
  const [playing, setPlaying] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduce = useRef(false);

  const m = MOMENTS[cur];
  const done = step > m.steps;
  // `od-r` marks a part that appears in turn; `in` shows it.
  const at = (n: number) => (step >= n ? 'od-r in' : 'od-r');

  // Hidden until the section is on screen, then the first moment plays (by itself on a desktop).
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = sectionRef.current;
    if (!el || reduce.current) return;
    setStep(-1);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setRun((r) => r + 1);
      if (window.matchMedia('(min-width: 981px)').matches) setPlaying(true);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the current moment's screen step by step.
  useEffect(() => {
    if (!run) return;
    if (reduce.current) { setStep(99); return; }
    setStep(-1);
    const timers = Array.from({ length: m.steps + 2 }, (_, k) => window.setTimeout(() => setStep(k), 250 + k * STEP));
    return () => timers.forEach(clearTimeout);
  }, [cur, run, m.steps]);

  // While the day plays, move on after DUR.
  useEffect(() => {
    if (!playing) return;
    const last = cur === MOMENTS.length - 1; // the day ends in the evening: stop there, don't loop
    const id = window.setTimeout(() => { if (last) { setPlaying(false); return; } setCur(cur + 1); setRun((r) => r + 1); }, DUR);
    return () => clearTimeout(id);
  }, [playing, cur]);

  // The detailed map lives folded right under the index; every link that points into it opens it.
  useEffect(() => {
    const apply = () => {
      if (!MAP_HASH(window.location.hash)) return;
      setMapOpen(true);
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('product-map')?.scrollIntoView({ block: 'start', behavior: 'instant' })));
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  // Open the detailed map right under the button and take the reader to it; closing leaves the button where it is.
  const toggleMap = () => {
    const open = !mapOpen;
    setMapOpen(open);
    if (open) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('product-map')?.scrollIntoView({ block: 'start', behavior: reduce.current ? 'instant' : 'smooth' })));
  };

  const pick = (i: number) => {
    setPlaying(false); setCur(i); setRun((r) => r + 1);
    // On a phone the moments are an accordion: the open one above folds, so bring the tapped one back to its place.
    const behavior = reduce.current ? 'instant' : 'smooth';
    if (window.matchMedia('(max-width: 980px)').matches) {
      requestAnimationFrame(() => railRef.current?.children[i]?.scrollIntoView({ block: 'start', behavior }));
    } else if (stageRef.current && getComputedStyle(stageRef.current).position !== 'sticky') {
      // A screen too short for the sticky stage: show the stage that just changed.
      stageRef.current.scrollIntoView({ block: 'nearest', behavior });
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const n = (cur + (e.key === 'ArrowDown' ? 1 : -1) + MOMENTS.length) % MOMENTS.length;
    pick(n);
    (railRef.current?.querySelectorAll('.od-mo > button')[n] as HTMLButtonElement | undefined)?.focus();
  };

  const stage = (
    <div className="od-stage" data-sky={m.sky}>
      <div className="od-clock"><b>{m.t}</b><span>{m.when[lang]}</span></div>
      <div className="od-win">
        <div className="od-win-h">{m.win[0]}{m.win[1][lang]}<em>{m.win[2][lang]}</em></div>
        <div className="od-win-b">{m.scene(lang, at, done)}</div>
      </div>
      <div className="od-cap">
        <div>
          <p>{m.how[lang]}</p>
          <div className="od-mods">{m.mods.map((x) => <a key={x.label.az} href={x.href(lang)}>{x.label[lang]}</a>)}</div>
        </div>
        <a className="od-btn" href={LIVE + m.live}>{COPY.live[lang]}</a>
      </div>
    </div>
  );

  const lineup = PRODUCT_LINEUP.map((x) => x.live);
  const domains = publicDomains().length;

  return (
    <>
      {day && <section className="od wrap" id="one-day" ref={sectionRef} aria-labelledby="one-day-h">
        <div className="section-heading">
          <div><TypedH2 a={COPY.a[lang]} b={COPY.b[lang]} /></div>
          <p>{COPY.intro[lang]} <span className="od-sample">{COPY.sample[lang]}.</span></p>
        </div>
        <div className="od-board">
          <ol className="od-rail" ref={railRef} onKeyDown={onKey}>
            {MOMENTS.map((x, i) => (
              <li key={x.t} className={`od-mo${i === cur ? ' on' : ''}`}>
                <button type="button" aria-current={i === cur} onClick={() => pick(i)}>
                  <span className="od-dot" />
                  <span>
                    <span className="od-t">{x.t} · {x.when[lang]}</span>
                    <span className="od-ti">{x.title[lang]}</span>
                    <span className="od-bar">{i === cur && playing && <i key={`${cur}`} style={{ animationDuration: `${DUR}ms` }} />}</span>
                  </span>
                </button>
                {i === cur && <div className="od-panel-m">{stage}</div>}
              </li>
            ))}
            <li className="od-rail-foot"><button type="button" onClick={() => { if (cur === MOMENTS.length - 1) setCur(0); setPlaying(true); setRun((r) => r + 1); }}>{COPY.play[lang]}</button></li>
          </ol>
          <div className="od-stage-d" ref={stageRef} onMouseEnter={() => setPlaying(false)}>{stage}</div>
        </div>
      </section>}

      <section className="od-index wrap" aria-labelledby="od-idx-h">
        <h2 id="od-idx-h">{COPY.idxA[lang]}</h2>
        <p className="od-index-intro">{COPY.idxIntro(lineup.length)[lang]}</p>
        <div className="od-groups">
          {GROUPS.map((g) => (
            <div key={g.title.az} className={`od-grp${g.sep ? ' sep' : ''}`}>
              <h3>{g.title[lang]}</h3>
              <ul>
                {g.live.filter((k) => lineup.includes(k) && INDEX[k]).map((k) => (
                  <li key={k}><a href={INDEX[k].href(lang)}><b>{INDEX[k].name[lang]}<ArrowRight size={16} aria-hidden="true" /></b><span>{INDEX[k].line[lang]}</span></a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="od-index-foot">
          <button type="button" className="od-more" aria-expanded={mapOpen} aria-controls="od-map" onClick={toggleMap}>{mapOpen ? COPY.hide[lang] : COPY.details(domains)[lang]}<ChevronDown size={18} aria-hidden="true" /></button>
        </div>
      </section>
      <div id="od-map" hidden={!mapOpen}>{children}</div>
      <div className="od-closing-wrap wrap">
        <div className="od-closing">
          <p>{COPY.close1[lang]}<span>{COPY.close2[lang]}</span></p>
          <a className="od-btn main" href={demoHref}>{COPY.demo[lang]}</a>
        </div>
      </div>
    </>
  );
}

