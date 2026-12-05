'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Marketing, live: a segment is cut from CRM contacts, an email campaign goes out, the counters the
 * product really records for email climb (sent, opened, clicked, bounced), a recipient's phone gets the
 * letter and taps through to the site form, the form becomes a lead, the lead and later the won deal go
 * to Meta and Google Analytics 4 (Lead / Purchase, generate_lead / close_convert_lead), and the won deal
 * sends the NPS survey by itself. Opens and clicks are email-only in the product, so the campaign here
 * is an email; WhatsApp campaigns record delivered and read, which the channel switch only names.
 * Variant `media`: a subscriber digest, a reader's Instagram comment found by social monitoring, an AI
 * reply draft sent only after a person confirms, and the sponsor's invoice getting paid.
 * All names, businesses and figures are made up.
 */

type V = 'def' | 'media';
const TOTAL = 26000;
const STILL: Record<V, number> = { def: 24000, media: 21500 };
const STEP_AT: Record<V, number[]> = { def: [0, 3600, 11200, 15000, 18800], media: [0, 3600, 11600, 14400, 17500] };
const COUNTS: Record<V, number[]> = { def: [4820, 2310, 1240], media: [9400, 6120, 3860] };
const FUNNEL: Record<V, number[]> = { def: [1240, 538, 146, 12], media: [3860, 1912, 604, 31] };
const BRAND: Record<V, string> = { def: '#1f5f5b', media: '#1d3557' };

const T = {
  az: {
    email: 'E-poçt', wa: 'WhatsApp', st: ['Qaralama', 'Göndərilir', 'Göndərildi'], aud: 'Auditoriya · seqment', cnt: 'kontakt', send: 'Göndər', sentAt: 'Başladı: 10:00', subjL: 'Mövzu', fromL: 'Göndərən', f: ['Göndərilib', 'Açılıb', 'Kliklənib', 'Geri qayıdıb'], inbox: 'Gələnlər', later: '3 gün sonra', unsub: 'Abunəlikdən çıx', now: 'indi',
    old: [['Kitab klubu', 'Dekabr seçimi: 3 roman', '09:41'], ['Fitnes «Forma»', 'Abunəliyiniz yeniləndi', '08:15'], ['Səyahət «Gəzinti»', 'Qəbələ turu: yerlər var', 'dünən'], ['Bonus kartı', 'Bonuslarınız: 120 xal', 'dünən'], ['Kurs «Dil Evi»', 'İngilis dili: yeni qrup', 'B.e.'], ['Teatr «Səhnə»', 'Biletiniz: 7 dekabr', 'B.e.']],
    def: { name: 'Qış kolleksiyası', conds: ['Teq: daimi müştəri', 'E-poçtu var', 'Aktivlik: isti'], listT: 'Yeni lidlər', rows: [['Nərmin A.', 'Instagram', 'Yeni'], ['Tural S.', 'Zəng', 'Əlaqə qurulub'], ['Kamal R.', 'WhatsApp', 'Yeni'], ['Aynur Q.', 'Facebook', 'Əlaqə qurulub']], lead: ['Leyla M.', 'Sayt forması', 'Yeni lid'], won: 'Qazanıldı · 1 450 AZN', adsT: 'Reklama ötürülür', npsT: 'NPS sorğusu', npsAuto: 'Sövdələşmə qazanılanda özü gedir', npsSent: 'Sorğu getdi: Leyla M.', last: 'Son cavab: Leyla M. · 9', ans: 'cavab',
      mail: { from: 'Rahat Ev', subj: 'Qış kolleksiyası artıq salonda', hi: 'Salam, Leyla!', body: 'Yeni divanlar və kreslolar gəldi. Dizaynerimiz evinizə uyğun seçim edəcək — pulsuz.', cta: 'Məsləhət al' },
      form: { url: 'rahatev.az/meslehet', title: 'Pulsuz dizayner məsləhəti', n: 'Ad', p: 'Telefon', btn: 'Göndər', ok: 'Təşəkkürlər! Sizə zəng edəcəyik.' },
      sv: { subj: 'Alışınızı qiymətləndirin', cta: 'Sorğunu aç', q: 'Rahat Ev-i dostlarınıza tövsiyə edərdinizmi?', lo: 'Heç vaxt', hi: 'Mütləq', cm: 'Nə xoşunuza gəldi?', cmt: 'Dizayner çox kömək etdi', ok: 'Təşəkkür edirik!', order: 'Sifarişiniz: Divan «Nova» · 1 450 AZN · çatdırıldı' },
      steps: ['Seqment', 'Göndəriş', 'Lid', 'Satış → reklam', 'NPS'], label: 'Canlı nümunə: e-poçt kampaniyası, alıcının telefonu, lid, reklama ötürmə və NPS' },
    media: { name: 'Həftəlik dijest', conds: ['Teq: abunəçi', 'E-poçtu var', 'Aktivlik: isti'], listT: 'Sosial tapıntılar', old: [['Facebook · paylaşım', 'Dijestdəki kirayə xəritəsi paylaşıldı', 'neytral'], ['YouTube · şərh', 'Metro videosu altında sual: «açılış nə vaxtdır?»', 'neytral'], ['Facebook · şərh', '«Kirayə ilə bağlı daha çox rəqəm istərdik»', 'neytral']], fnd: ['Instagram · @leyla.m', '@bakudefteri əla yazı, çox faydalı oldu 👏', 'pozitiv', 'prioritet: yüksək'], draftL: 'AI qaralaması', draft: 'Təşəkkürlər, Leyla! Növbəti dijestdə davamı olacaq.', ok: 'Təsdiqlə və göndər', okd: 'Göndərildi ✓', wait: 'Təsdiq gözləyir', advT: 'Reklamçılar · fakturalar', inv: [['Avtosalon «Sürət»', '№ 0412 · dijest sponsoru', '1 800 AZN'], ['Restoran «Nar»', '№ 0409 · banner', '950 AZN'], ['Bank «Sahil»', '№ 0415 · podkast sponsoru', '2 400 AZN'], ['Kafe «Çay evi»', '№ 0407 · banner', '600 AZN']], ist: ['Göndərilib', 'Ödənilib', 'Gecikmiş'], paid: 'Ödəniş gəldi · bank köçürməsi',
      mail: { from: 'Bakı Dəftəri', subj: 'Həftəlik dijest: 5 yazı', hi: 'Salam, Leyla!', body: 'Bu həftə: şəhərdə kirayə qiymətləri, yeni metro stansiyası və oxucu sorğusunun nəticələri.', cta: 'Instagram-da müzakirə et', toc: ['Kirayə: hansı rayon ucuzlaşdı', 'Yeni metro stansiyası', 'Oxucu sorğusu: nəticələr'] },
      ig: { cap: 'Kirayə qiymətləri: hansı rayon ucuzlaşdı?', old: 'Maraqlı rəqəmlər', old2: 'Nəsimidə də qiymət qalxıb', all: 'Bütün {n} şərhə bax', type: '@bakudefteri əla yazı, çox faydalı oldu 👏', reply: 'Təşəkkürlər, Leyla! Növbəti dijestdə davamı olacaq.', add: 'Şərh yazın…' },
      steps: ['Seqment', 'Dijest', 'Tapıntı', 'AI cavabı', 'Reklamçı'], label: 'Canlı nümunə: abunəçilərə dijest, oxucunun şərhi, AI cavab qaralaması və reklamçının fakturası' },
  },
  ru: {
    email: 'Email', wa: 'WhatsApp', st: ['Черновик', 'Отправляется', 'Отправлена'], aud: 'Аудитория · сегмент', cnt: 'контактов', send: 'Отправить', sentAt: 'Старт: 10:00', subjL: 'Тема', fromL: 'Отправитель', f: ['Отправлено', 'Открыто', 'Клики', 'Отказы'], inbox: 'Входящие', later: 'через 3 дня', unsub: 'Отписаться', now: 'сейчас',
    old: [['Kitab klubu', 'Выбор декабря: 3 романа', '09:41'], ['Fitnes «Forma»', 'Абонемент продлён', '08:15'], ['Səyahət «Gəzinti»', 'Тур в Габалу: есть места', 'вчера'], ['Bonus kartı', 'Ваши бонусы: 120 баллов', 'вчера'], ['Kurs «Dil Evi»', 'Английский: новая группа', 'пн'], ['Teatr «Səhnə»', 'Ваш билет: 7 декабря', 'пн']],
    def: { name: 'Зимняя коллекция', conds: ['Тег: постоянный клиент', 'Есть email', 'Активность: горячие'], listT: 'Новые лиды', rows: [['Nərmin A.', 'Instagram', 'Новый'], ['Tural S.', 'Звонок', 'Есть контакт'], ['Kamal R.', 'WhatsApp', 'Новый'], ['Aynur Q.', 'Facebook', 'Есть контакт']], lead: ['Leyla M.', 'Форма на сайте', 'Новый лид'], won: 'Выиграна · 1 450 AZN', adsT: 'Передаётся в рекламу', npsT: 'Опрос NPS', npsAuto: 'Уходит сам после выигранной сделки', npsSent: 'Опрос ушёл: Leyla M.', last: 'Последний ответ: Leyla M. · 9', ans: 'ответов',
      mail: { from: 'Rahat Ev', subj: 'Зимняя коллекция уже в салоне', hi: 'Здравствуйте, Leyla!', body: 'Пришли новые диваны и кресла. Наш дизайнер подберёт под ваш интерьер — бесплатно.', cta: 'Получить совет' },
      form: { url: 'rahatev.az/meslehet', title: 'Бесплатная консультация дизайнера', n: 'Имя', p: 'Телефон', btn: 'Отправить', ok: 'Спасибо! Мы вам позвоним.' },
      sv: { subj: 'Оцените покупку', cta: 'Открыть опрос', q: 'Порекомендуете Rahat Ev друзьям?', lo: 'Никогда', hi: 'Обязательно', cm: 'Что понравилось?', cmt: 'Дизайнер очень помог', ok: 'Спасибо!', order: 'Ваш заказ: Divan «Nova» · 1 450 AZN · доставлен' },
      steps: ['Сегмент', 'Рассылка', 'Лид', 'Продажа → реклама', 'NPS'], label: 'Живой пример: email-рассылка, телефон получателя, лид, передача в рекламу и NPS' },
    media: { name: 'Недельный дайджест', conds: ['Тег: подписчик', 'Есть email', 'Активность: горячие'], listT: 'Находки в соцсетях', old: [['Facebook · пост', 'Поделились картой аренды из дайджеста', 'нейтрально'], ['YouTube · комментарий', 'Вопрос под видео о метро: «когда открытие?»', 'нейтрально'], ['Facebook · комментарий', '«Хотелось бы больше цифр по аренде»', 'нейтрально']], fnd: ['Instagram · @leyla.m', '@bakudefteri отличный материал, очень полезно 👏', 'позитив', 'приоритет: высокий'], draftL: 'Черновик AI', draft: 'Спасибо, Leyla! Продолжение — в следующем дайджесте.', ok: 'Подтвердить и отправить', okd: 'Отправлено ✓', wait: 'Ждёт подтверждения', advT: 'Рекламодатели · счета', inv: [['Автосалон «Sürət»', '№ 0412 · спонсор дайджеста', '1 800 AZN'], ['Ресторан «Nar»', '№ 0409 · баннер', '950 AZN'], ['Банк «Sahil»', '№ 0415 · спонсор подкаста', '2 400 AZN'], ['Кафе «Çay evi»', '№ 0407 · баннер', '600 AZN']], ist: ['Отправлен', 'Оплачен', 'Просрочен'], paid: 'Пришла оплата · перевод',
      mail: { from: 'Bakı Dəftəri', subj: 'Недельный дайджест: 5 материалов', hi: 'Здравствуйте, Leyla!', body: 'На этой неделе: цены на аренду в городе, новая станция метро и итоги опроса читателей.', cta: 'Обсудить в Instagram', toc: ['Аренда: какой район подешевел', 'Новая станция метро', 'Опрос читателей: итоги'] },
      ig: { cap: 'Цены на аренду: какой район подешевел?', old: 'Интересные цифры', old2: 'В Насими тоже подорожало', all: 'Все комментарии ({n})', type: '@bakudefteri отличный материал, очень полезно 👏', reply: 'Спасибо, Leyla! Продолжение — в следующем дайджесте.', add: 'Добавьте комментарий…' },
      steps: ['Сегмент', 'Дайджест', 'Находка', 'Ответ AI', 'Рекламодатель'], label: 'Живой пример: дайджест подписчикам, комментарий читателя, черновик ответа AI и счёт рекламодателю' },
  },
  en: {
    email: 'Email', wa: 'WhatsApp', st: ['Draft', 'Sending', 'Sent'], aud: 'Audience · segment', cnt: 'contacts', send: 'Send', sentAt: 'Started 10:00', subjL: 'Subject', fromL: 'From', f: ['Sent', 'Opened', 'Clicked', 'Bounced'], inbox: 'Inbox', later: '3 days later', unsub: 'Unsubscribe', now: 'now',
    old: [['Kitab klubu', 'December picks: 3 novels', '09:41'], ['Fitnes «Forma»', 'Your membership is renewed', '08:15'], ['Səyahət «Gəzinti»', 'Gabala tour: seats left', 'yesterday'], ['Bonus kartı', 'Your points: 120', 'yesterday'], ['Kurs «Dil Evi»', 'English: a new group', 'Mon'], ['Teatr «Səhnə»', 'Your ticket: 7 December', 'Mon']],
    def: { name: 'Winter collection', conds: ['Tag: regular customer', 'Has email', 'Engagement: hot'], listT: 'New leads', rows: [['Nərmin A.', 'Instagram', 'New'], ['Tural S.', 'Call', 'Contacted'], ['Kamal R.', 'WhatsApp', 'New'], ['Aynur Q.', 'Facebook', 'Contacted']], lead: ['Leyla M.', 'Website form', 'New lead'], won: 'Won · 1 450 AZN', adsT: 'Sent to ads', npsT: 'NPS survey', npsAuto: 'Goes out by itself after a won deal', npsSent: 'Survey sent: Leyla M.', last: 'Latest answer: Leyla M. · 9', ans: 'answers',
      mail: { from: 'Rahat Ev', subj: 'The winter collection is in store', hi: 'Hello, Leyla!', body: 'New sofas and armchairs have arrived. Our designer will pick what fits your home — free of charge.', cta: 'Get advice' },
      form: { url: 'rahatev.az/meslehet', title: 'Free designer consultation', n: 'Name', p: 'Phone', btn: 'Send', ok: 'Thank you! We will call you.' },
      sv: { subj: 'Rate your purchase', cta: 'Open the survey', q: 'Would you recommend Rahat Ev to a friend?', lo: 'Never', hi: 'Definitely', cm: 'What did you like?', cmt: 'The designer helped a lot', ok: 'Thank you!', order: 'Your order: Divan «Nova» · 1 450 AZN · delivered' },
      steps: ['Segment', 'Broadcast', 'Lead', 'Sale → ads', 'NPS'], label: 'Live sample: an email campaign, the recipient’s phone, a lead, conversions to ads and NPS' },
    media: { name: 'Weekly digest', conds: ['Tag: subscriber', 'Has email', 'Engagement: hot'], listT: 'Social findings', old: [['Facebook · post', 'Shared the rent map from the digest', 'neutral'], ['YouTube · comment', 'A question under the metro video: “when does it open?”', 'neutral'], ['Facebook · comment', '“We would like more figures on rents”', 'neutral']], fnd: ['Instagram · @leyla.m', '@bakudefteri great piece, really useful 👏', 'positive', 'priority: high'], draftL: 'AI draft', draft: 'Thank you, Leyla! More on this in the next digest.', ok: 'Confirm and send', okd: 'Sent ✓', wait: 'Awaiting confirmation', advT: 'Advertisers · invoices', inv: [['Car dealer «Sürət»', 'No. 0412 · digest sponsor', '1 800 AZN'], ['Restaurant «Nar»', 'No. 0409 · banner', '950 AZN'], ['Bank «Sahil»', 'No. 0415 · podcast sponsor', '2 400 AZN'], ['Café «Çay evi»', 'No. 0407 · banner', '600 AZN']], ist: ['Sent', 'Paid', 'Overdue'], paid: 'Payment received · bank transfer',
      mail: { from: 'Bakı Dəftəri', subj: 'Weekly digest: 5 stories', hi: 'Hello, Leyla!', body: 'This week: rents across the city, a new metro station and the results of our reader survey.', cta: 'Discuss on Instagram', toc: ['Rents: which district got cheaper', 'A new metro station', 'Reader survey: the results'] },
      ig: { cap: 'Rents: which district got cheaper?', old: 'Interesting figures', old2: 'Nəsimi got pricier too', all: 'View all {n} comments', type: '@bakudefteri great piece, really useful 👏', reply: 'Thank you, Leyla! More on this in the next digest.', add: 'Add a comment…' },
      steps: ['Segment', 'Digest', 'Finding', 'AI reply', 'Advertiser'], label: 'Live sample: a digest to subscribers, a reader’s comment, an AI reply draft and an advertiser’s invoice' },
  },
} as const;

type Def = (typeof T)[Lang]['def'];
type Med = (typeof T)[Lang]['media'];
const GOODS = [['Divan «Nova»', '1 450 AZN', '#1f5f5b'], ['Kreslo «Lia»', '390 AZN', '#c9a227']];
const OLD_DOT = ['#8a6fd1', '#d1806f', '#5f9ad1', '#c9a227', '#4f9d7a', '#b45f8a'];
const ADDR: Record<V, string> = { def: 'salam@rahatev.az', media: 'dijest@bakudefteri.az' };
const ramp = (t: number, a: number, b: number, to: number, f: (k: number) => number = ease) => Math.round(to * f(span(t, a, b)));
const out2 = (k: number) => 1 - (1 - k) * (1 - k);
const typed = (s: string, t: number, a: number, b: number) => s.slice(0, Math.round(s.length * span(t, a, b)));
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const initials = (n: string) => n.split(' ').map((w) => w[0]).join('');

export function MarketingScene({ lang, variant }: { lang: Lang; variant?: string }) {
  const v: V = variant === 'media' ? 'media' : 'def';
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL[v]);
  const c = T[lang];
  const d = c[v];
  const step = STEP_AT[v].filter((s) => t >= s).length - 1;
  const cnt = COUNTS[v];
  const conds = t >= 1200 ? 3 : 2;
  const count = cnt[1] - Math.round((cnt[1] - cnt[2]) * ease(span(t, 1300, 2000)));
  const status = t < 3600 ? 0 : t < 9000 ? 1 : 2;
  const F = FUNNEL[v];
  const nums = [ramp(t, 3650, 6200, F[0]), ramp(t, 3800, 21000, F[1], out2), ramp(t, 4300, 22000, F[2], out2), ramp(t, 4000, 8000, F[3])];

  // The recipient's phone: which screen is up.
  const ph = v === 'def'
    ? (t < 6300 ? 'inbox' : t < 8900 ? 'mail' : t < 14800 ? 'form' : t < 17700 ? 'inbox2' : t < 19000 ? 'svmail' : 'survey')
    : (t < 6300 ? 'inbox' : t < 8900 ? 'mail' : 'ig');
  const late = ph === 'inbox2' || ph === 'svmail' || ph === 'survey';
  const newMail = (ph === 'inbox' && t >= 4600) || (ph === 'inbox2' && t >= 16200);
  const tapRow = (ph === 'inbox' && t > 6000) || (ph === 'inbox2' && t > 17400);
  const sv = T[lang].def.sv;
  const from = d.mail.from;
  const clock = late ? `18:4${Math.min(9, Math.floor((t - 14800) / 1500))}` : `10:0${Math.min(9, Math.floor(t / 2500))}`;
  const olds = c.old.slice(0, (ph === 'inbox2' ? 5 : 6) - (newMail ? 1 : 0));

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className={`mk mk-${v}`} role="img" aria-label={d.label}>
        <div className="mk-crm">
          <div className="mk-hd">
            <b>{d.name}</b>
            <span className={`mk-st s${status}`}>{c.st[status]}</span>
            <span className="mk-ch"><i className="on">{c.email}</i><i>{c.wa}</i></span>
          </div>
          <div className="mk-seg">
            <div className="mk-sr"><span className="mk-lab">{c.aud}</span><span className="mk-cnt"><b>{fmt(count)}</b> {c.cnt}</span></div>
            <div className="mk-sr">
              <div className="mk-conds">{d.conds.slice(0, conds).map((x, i) => <span key={x} className={i === 2 ? 'new' : ''}>{x}</span>)}</div>
              {status === 0 ? <span className={`mk-send ${t > 3300 ? 'press' : ''}`}>{c.send}</span> : <span className="mk-sent">{c.sentAt}</span>}
            </div>
          </div>
          {status === 0 ? (
            <div className="mk-pre"><div><span>{c.subjL}</span><b>{d.mail.subj}</b></div><div><span>{c.fromL}</span><b>{from} · {ADDR[v]}</b></div></div>
          ) : (
            <div className="mk-fun">
              {c.f.map((x, i) => (
                <div key={x} className={i === 3 ? 'bad' : ''}>
                  <span>{x}</span><b>{fmt(nums[i])}</b>
                  <em>{i ? `${((nums[i] / F[0]) * 100).toFixed(1)}%` : '100%'}</em>
                  <i><s style={{ width: `${(nums[i] / F[0]) * 100}%` }} /></i>
                </div>
              ))}
            </div>
          )}
          {v === 'def' ? <Leads t={t} d={T[lang].def} now={c.now} later={t >= 14800 ? c.later : ''} /> : <Findings t={t} d={T[lang].media} />}
        </div>

        <div className="mk-side">{v === 'def' ? <AdsNps t={t} d={T[lang].def} /> : <Invoices t={t} d={T[lang].media} />}</div>

        <div className="mk-ph"><div className="mk-scr">
          <div className="mk-sb"><span>{clock}</span><span>▲ ▮▮▮ 76%</span></div>
          {(ph === 'inbox' || ph === 'inbox2') && (
            <div className="mk-inbox">
              <div className="mk-ih">{c.inbox}{ph === 'inbox2' && <em>{c.later}</em>}</div>
              {newMail && <div className={`mk-row new ${tapRow ? 'tap' : ''}`}><i style={{ background: BRAND[v] }}>{from[0]}</i><div><b>{from}</b><span>{ph === 'inbox2' ? sv.subj : d.mail.subj}</span></div><em>{c.now}</em></div>}
              {ph === 'inbox2' && <div className="mk-row"><i style={{ background: BRAND[v] }}>{from[0]}</i><div><b>{from}</b><span>{d.mail.subj}</span></div><em>10:00</em></div>}
              {olds.map(([f, s, h], i) => <div key={f} className="mk-row"><i style={{ background: OLD_DOT[i] }}>{f[0]}</i><div><b>{f}</b><span>{s}</span></div><em>{h}</em></div>)}
            </div>
          )}
          {(ph === 'mail' || ph === 'svmail') && (
            <div className="mk-mail">
              <div className="mk-mf"><i style={{ background: BRAND[v] }}>{from[0]}</i><div><b>{from}</b><span>{ph === 'svmail' ? sv.subj : d.mail.subj}</span></div></div>
              <Banner v={v} />
              <p className="mk-hi">{d.mail.hi}</p>
              <p>{ph === 'svmail' ? sv.q : d.mail.body}</p>
              {ph === 'svmail' && <div className="mk-ord"><Sofa col={GOODS[0][2]} /><span>{sv.order}</span></div>}
              {ph === 'mail' && v === 'def' && <Goods />}
              {ph === 'mail' && v === 'media' && <ol className="mk-toc">{T[lang].media.mail.toc.map((x) => <li key={x}>{x}</li>)}</ol>}
              <span className={`mk-cta ${(ph === 'mail' && t > 8500) || (ph === 'svmail' && t > 18700) ? 'press' : ''}`} style={{ background: BRAND[v] }}>{ph === 'svmail' ? sv.cta : d.mail.cta}</span>
              <span className="mk-uns">{c.unsub}</span>
            </div>
          )}
          {ph === 'form' && <Form t={t} d={T[lang].def.form} />}
          {ph === 'survey' && <Survey t={t} d={sv} btn={T[lang].def.form.btn} />}
          {ph === 'ig' && <Insta t={t} d={T[lang].media.ig} />}
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={d.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}

function Leads({ t, d, now, later }: { t: number; d: Def; now: string; later: string }) {
  const show = t >= 11400;
  const won = t >= 15600;
  return (
    <div className="mk-list">
      <div className="mk-lab">{d.listT}{later && <em className="mk-later">{later}</em>}</div>
      {show && <div className={`mk-lr new ${t < 13000 || (won && t < 17200) ? 'hl' : ''}`}><i>{initials(d.lead[0])}</i><b>{d.lead[0]}</b><span>{d.lead[1]}</span><em className={won ? 'ok' : 'nw'}>{won ? d.won : `${d.lead[2]} · ${now}`}</em></div>}
      {d.rows.slice(0, show ? 3 : 4).map(([n, s, st]) => <div key={n} className="mk-lr"><i>{initials(n)}</i><b>{n}</b><span>{s}</span><em>{st}</em></div>)}
    </div>
  );
}

function AdsNps({ t, d }: { t: number; d: Def }) {
  const ev: [string, string, string, number][] = [['Meta', 'Purchase · 1 450 AZN', 'Leyla M.', 16300], ['GA4', 'close_convert_lead', 'Leyla M.', 16700], ['Meta', 'Lead', 'Leyla M.', 12200], ['GA4', 'generate_lead', 'Leyla M.', 12600], ['Meta', 'Lead', 'Nərmin A.', -1], ['GA4', 'generate_lead', 'Nərmin A.', -1], ['Meta', 'Purchase · 890 AZN', 'Səbinə H.', -1], ['GA4', 'close_convert_lead', 'Səbinə H.', -1], ['Meta', 'Lead', 'Aynur Q.', -1], ['GA4', 'generate_lead', 'Aynur Q.', -1]];
  const shown = ev.filter((e) => t >= e[3]).slice(0, 6);
  const ans = t >= 22200;
  return (
    <>
      <div className="mk-ads">
        <div className="mk-lab">{d.adsT}</div>
        {shown.map((e) => <div key={e[0] + e[1] + e[2]} className={`mk-ev ${e[3] > 0 && t - e[3] < 1300 ? 'hl' : ''}`}><i className={e[0] === 'Meta' ? 'meta' : 'ga'}>{e[0] === 'Meta' ? '∞' : 'G'}</i><b>{e[1]}</b><span>{e[2]}</span><em>✓</em></div>)}
      </div>
      <div className="mk-nps">
        <div className="mk-lab">{d.npsT}</div>
        <div className="mk-npsn"><b>+{ans ? 46 : 45}</b><span>{ans ? 87 : 86} {d.ans}</span></div>
        <div className="mk-npsb"><i style={{ width: ans ? '55%' : '54%' }} /><i style={{ width: '36%' }} /><i style={{ width: ans ? '9%' : '10%' }} /></div>
        <div className={`mk-npsl ${(ans && t < 23800) || (t >= 15900 && t < 17200) ? 'hl' : ''}`}>{ans ? d.last : t >= 15900 ? d.npsSent : d.npsAuto}</div>
      </div>
    </>
  );
}

function Findings({ t, d }: { t: number; d: Med }) {
  const show = t >= 11800;
  const sent = t >= 14900;
  return (
    <div className="mk-list">
      <div className="mk-lab">{d.listT}</div>
      {show && (
        <div className={`mk-fd new ${t < 13000 ? 'hl' : ''}`}>
          <div className="mk-fh"><i className="ig" /><b>{d.fnd[0]}</b><em className="ok">{d.fnd[2]}</em><em className="pr">{d.fnd[3]}</em></div>
          <p>{d.fnd[1]}</p>
          <div className="mk-dr"><span className="mk-drl">{d.draftL}</span><span>{d.draft}</span></div>
          <div className="mk-fa"><span className={sent ? 'ok' : 'wt'}>{sent ? d.okd : d.wait}</span>{!sent && <span className={`mk-send ${t > 14600 ? 'press' : ''}`}>{d.ok}</span>}</div>
        </div>
      )}
      {d.old.slice(0, show ? 0 : 3).map(([h, x, tone], i) => <div key={h + x} className="mk-fd"><div className="mk-fh"><i className={i === 1 ? 'yt' : 'fb'}>{i === 1 ? '▶' : 'f'}</i><b>{h}</b><em>{tone}</em></div><p>{x}</p></div>)}
    </div>
  );
}

function Invoices({ t, d }: { t: number; d: Med }) {
  const paid = t >= 19000;
  return (
    <div className="mk-inv">
      <div className="mk-lab">{d.advT}</div>
      {d.inv.map(([n, s, a], i) => {
        const st = i === 0 ? (paid ? 1 : 0) : [2, 0, 1][i - 1];
        return <div key={n} className={`mk-ir ${i === 0 && paid && t < 20600 ? 'hl' : ''}`}><div><b>{n}</b><span>{i === 0 && paid ? d.paid : s}</span></div><strong>{a}</strong><em className={['sn', 'ok', 'bad'][st]}>{d.ist[st]}</em></div>;
      })}
    </div>
  );
}

function Sofa({ col }: { col: string }) {
  return <svg viewBox="0 0 60 34" aria-hidden="true"><rect width="60" height="34" rx="5" fill="#f1ece3" /><rect x="10" y="13" width="40" height="13" rx="4" fill={col} /><rect x="14" y="8" width="32" height="9" rx="3" fill={col} opacity=".8" /></svg>;
}

function Goods() {
  return <div className="mk-goods">{GOODS.map(([n, p, col]) => <div key={n}><Sofa col={col} /><b>{n}</b><span>{p}</span></div>)}</div>;
}

function Banner({ v }: { v: V }) {
  if (v === 'media') return (
    <svg className="mk-ban" viewBox="0 0 200 84" aria-hidden="true"><rect width="200" height="84" fill="#1d3557" /><text x="12" y="26" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Georgia,serif">Bakı Dəftəri</text><rect x="12" y="34" width="60" height="2" fill="#e9c46a" /><text x="12" y="52" fontSize="9" fontWeight="700" fill="#e9c46a">KİRAYƏ · METRO · SORĞU</text><text x="12" y="66" fontSize="8" fill="#cfe0ee">05.12.2026 · №48</text><rect x="146" y="40" width="42" height="34" rx="3" fill="#457b9d" /><path d="M150 70 L162 54 L170 62 L176 56 L184 70Z" fill="#a8dadc" /></svg>
  );
  return (
    <svg className="mk-ban" viewBox="0 0 200 84" aria-hidden="true"><defs><linearGradient id="mk-wall" x1="0" x2="1"><stop offset="0" stopColor="#efe8dc" /><stop offset="1" stopColor="#dccfb9" /></linearGradient></defs><rect width="200" height="84" fill="url(#mk-wall)" /><rect y="66" width="200" height="18" fill="#b89f80" /><rect x="34" y="36" width="122" height="28" rx="8" fill="#1f5f5b" /><rect x="28" y="42" width="16" height="24" rx="6" fill="#174a47" /><rect x="146" y="42" width="16" height="24" rx="6" fill="#174a47" /><rect x="44" y="27" width="50" height="18" rx="6" fill="#2a7570" /><rect x="96" y="27" width="50" height="18" rx="6" fill="#2a7570" /><rect x="40" y="64" width="4" height="6" fill="#5b4632" /><rect x="146" y="64" width="4" height="6" fill="#5b4632" /><rect x="168" y="20" width="2" height="46" fill="#5b4632" /><path d="M160 20 h18 l-4 -10 h-10z" fill="#f2c14e" /><text x="10" y="17" fontSize="10" fontWeight="800" fill="#1f5f5b">Rahat Ev</text></svg>
  );
}

function Form({ t, d }: { t: number; d: Def['form'] }) {
  return (
    <div className="mk-web">
      <div className="mk-url">🔒 {d.url}</div>
      <div className="mk-wb">
        <Banner v="def" />
        <b className="mk-wt">{d.title}</b>
        <label>{d.n}<span>{typed('Leyla M.', t, 9200, 9900)}{t > 9200 && t < 9900 && <u />}</span></label>
        <label>{d.p}<span>{typed('+994 55 *** ** 18', t, 9900, 10700)}{t > 9900 && t < 10700 && <u />}</span></label>
        {t >= 11000 ? <div className="mk-thx">✓ {d.ok}</div> : <span className={`mk-cta wide ${t > 10800 ? 'press' : ''}`} style={{ background: BRAND.def }}>{d.btn}</span>}
      </div>
    </div>
  );
}

function Survey({ t, d, btn }: { t: number; d: Def['sv']; btn: string }) {
  return (
    <div className="mk-web">
      <div className="mk-url">🔒 rahatev.az/sorgu</div>
      <div className="mk-wb">
        <Banner v="def" />
        <b className="mk-wt">{d.q}</b>
        <div className="mk-scale">{Array.from({ length: 11 }, (_, i) => <span key={i} className={`${t >= 20400 && i === 9 ? 'on' : ''} ${t > 20150 && t < 20400 && i === 9 ? 'press' : ''}`}>{i}</span>)}</div>
        <div className="mk-sl"><span>{d.lo}</span><span>{d.hi}</span></div>
        <label className="mk-cm">{d.cm}<span>{typed(d.cmt, t, 20500, 21600)}{t > 20500 && t < 21600 && <u />}</span></label>
        {t >= 21900 ? <div className="mk-thx">✓ {d.ok}</div> : <span className={`mk-cta wide ${t > 21700 ? 'press' : ''}`} style={{ background: BRAND.def }}>{btn}</span>}
      </div>
    </div>
  );
}

function Insta({ t, d }: { t: number; d: Med['ig'] }) {
  const posted = t >= 11100;
  const replied = t >= 15500;
  const n = 18 + (posted ? 1 : 0) + (replied ? 1 : 0);
  const draft = typed(d.type, t, 9300, 11000);
  return (
    <div className="mk-ig">
      <div className="mk-igh"><i>BD</i><b>bakudefteri</b><span>•••</span></div>
      <svg className="mk-igp" viewBox="0 0 200 150" aria-hidden="true"><rect width="200" height="150" fill="#e8eef3" /><text x="14" y="48" fontSize="9" fontWeight="700" fill="#5b6b7c">AZN / ay · 2 otaq</text>{[24, 58, 92, 126, 160].map((x, i) => <text key={'l' + x} x={x + 11} y="146" textAnchor="middle" fontSize="8" fontWeight="700" fill="#5b6b7c">{['Yas', 'Nəs', 'Nər', 'Səb', 'Xət'][i]}</text>)}{[24, 58, 92, 126, 160].map((x, i) => <rect key={x} x={x} y={134 - [44, 70, 56, 84, 38][i]} width="22" height={[44, 70, 56, 84, 38][i]} rx="2" fill={i === 4 ? '#e76f51' : '#1d3557'} opacity={i === 4 ? 1 : 0.75} />)}<rect x="10" y="8" width="92" height="20" rx="4" fill="#fff" /><text x="16" y="22" fontSize="10" fontWeight="800" fill="#1d3557">Kirayə · 2026</text></svg>
      <div className="mk-igl">♥ 214 · 💬 {n}</div>
      <div className="mk-igc"><b>bakudefteri</b> {d.cap}</div>
      <div className="mk-igall">{d.all.replace('{n}', String(n))}</div>
      {!posted && <div className="mk-igc"><b>kamran.q</b> {d.old}</div>}
      {!replied && <div className="mk-igc"><b>nigar_s</b> {d.old2}</div>}
      {posted && <div className="mk-igc me"><b>leyla.m</b> {d.type}</div>}
      {replied && <div className="mk-igc rp"><b>bakudefteri</b> {d.reply}</div>}
      <div className="mk-igin">{posted || !draft ? d.add : draft}{!posted && t > 9300 && <u />}</div>
    </div>
  );
}
