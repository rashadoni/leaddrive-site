'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Service Desk, live: the customer's side and the agent workspace running one request end to end.
 * The working day is already going: the agent has just closed the previous ticket, the queue is full and the
 * customer's chat has its earlier history. The new request arrives (WhatsApp, or the portal for a citizen),
 * becomes a numbered ticket, is routed by skill to the least loaded agent, the SLA clock runs down on screen,
 * the agent answers with the knowledge-base article the ticket suggests, the ticket is resolved inside the SLA
 * and the post-resolution survey gets a rating.
 * Variants: `insurance` (a car damage claim with photos and a claim number) and `public` (a citizen request
 * through the portal with a legal answer deadline in working days). All names and figures are made up.
 */

type Variant = 'base' | 'insurance' | 'public';
type Prev = { subj: string; ask: string; reply: string; thanks: string; cat: string; queue: string };
type Copy = { mac: string; org: string; subj: string; ask: string; cat: string; queue: string; art: string; reply: string; thanks?: string; note?: string; link?: string; claim?: string[]; list: string[]; hist?: [string, string]; prev: Prev };
type Data = { lt: [string[], string[]]; ini: string; who: string; tel: string; num: string; agents: string[]; load: number[]; first: number; res: number; pw: string; ptel: string; pv: [string, string, string]; prev: [string, string, number, number][]; copy: Record<Lang, Copy> };

const V: Record<Variant, Data> = {
  base: {
    lt: [['08:31', '08:31', '08:35', '10:11'], ['10:14', '10:14', '10:21', '10:24']],
    ini: 'E', who: 'Tural H.', tel: '+994 55 *** ** 18', num: 'TK-1048', agents: ['Rəşad M.', 'Nərmin Q.', 'Elçin S.'], load: [2, 5, 4], first: 30, res: 480,
    pw: 'Aygün S.', ptel: '+994 51 *** ** 72', pv: ['4', '1 · 40', '★★★★★'],
    prev: [['TK-1047', 'RM', 100, 0], ['TK-1046', 'ES', 25, 1], ['TK-1045', 'NQ', 190, 0], ['TK-1044', 'RM', 310, 0], ['TK-1043', 'NQ', 450, 0], ['TK-1042', 'ES', 60, 0]],
    copy: {
      az: { mac: 'Usta göndərilir', org: '«Ev Plus» servis', subj: 'Paltaryuyan: E21 xətası', ask: 'Salam! Aldığım paltaryuyan maşın E21 xətası verir, su axmır.', cat: 'Texniki nasazlıq', queue: 'Məişət texnikası', art: 'E21 xətası: drenaj filtrini təmizləyin', reply: 'Tural bəy, E21 — su axmır deməkdir. Filtri təmizləmək 5 dəqiqə çəkir, addım-addım burada:', thanks: 'Filtri təmizlədim, işləyir. Çox sağ olun!', list: ['Çatdırılma vaxtı', 'Zəmanət təmiri', 'Kondisioner quraşdırma', 'Hissə sifarişi', 'Quraşdırma', 'Qaytarma'], hist: ['Salam, paltaryuyan maşın nə vaxt çatdırılacaq?', 'Tural bəy, sabah 10:00–13:00 arası. Kuryer zəng edəcək.'], prev: { subj: 'Çatdırılma vaxtı', ask: 'Salam, soyuducunu bu gün gətirəcəksiniz? Saat neçədə?', reply: 'Aygün xanım, kuryer 15:00–17:00 arası gələcək, yola çıxanda zəng edəcək.', thanks: 'Əla, gözləyirəm. Sağ olun!', cat: 'Çatdırılma', queue: 'Logistika' } },
      ru: { mac: 'Выезд мастера', org: '«Ev Plus» сервис', subj: 'Стиральная: ошибка E21', ask: 'Здравствуйте! Стиральная машина, которую я купил, пишет E21, вода не уходит.', cat: 'Неисправность', queue: 'Бытовая техника', art: 'Ошибка E21: прочистите сливной фильтр', reply: 'Турал, E21 значит, что вода не уходит. Фильтр чистится за 5 минут, по шагам здесь:', thanks: 'Прочистил фильтр, всё работает. Спасибо!', list: ['Срок доставки', 'Гарантийный ремонт', 'Установка кондиционера', 'Заказ запчасти', 'Установка', 'Возврат'], hist: ['Здравствуйте, когда доставят стиральную машину?', 'Турал, завтра с 10:00 до 13:00, курьер позвонит.'], prev: { subj: 'Срок доставки', ask: 'Здравствуйте, холодильник сегодня привезут? Во сколько?', reply: 'Айгюн, курьер приедет с 15:00 до 17:00 и позвонит, когда выедет.', thanks: 'Отлично, жду. Спасибо!', cat: 'Доставка', queue: 'Логистика' } },
      en: { mac: 'Technician visit', org: '«Ev Plus» service', subj: 'Washer: error E21', ask: 'Hi! The washing machine I bought shows E21 and the water does not drain.', cat: 'Fault', queue: 'Home appliances', art: 'Error E21: clean the drain filter', reply: 'Tural, E21 means the water is not draining. Cleaning the filter takes 5 minutes, step by step here:', thanks: 'Cleaned the filter, it works now. Thank you!', list: ['Delivery date', 'Warranty repair', 'Air-con installation', 'Spare part order', 'Installation', 'Return'], hist: ['Hi, when will the washing machine be delivered?', 'Tural, tomorrow between 10:00 and 13:00, the courier will call.'], prev: { subj: 'Delivery date', ask: 'Hi, is the fridge coming today? What time?', reply: 'Aygün, the courier comes between 15:00 and 17:00 and will call when he leaves.', thanks: 'Great, I will wait. Thanks!', cat: 'Delivery', queue: 'Logistics' } },
    },
  },
  insurance: {
    lt: [['09:02', '09:02', '09:05', '09:52'], ['10:14', '10:14', '10:21', '10:24']],
    ini: 'K', who: 'Leyla Ə.', tel: '+994 50 *** ** 41', num: 'TK-2231', agents: ['Orxan B.', 'Səbinə K.', 'Kamal R.'], load: [3, 6, 4], first: 15, res: 1440,
    pw: 'Murad Q.', ptel: '+994 70 *** ** 33', pv: ['3', '0 · 50', '★★★★★'],
    prev: [['TK-2230', 'OB', 50, 0], ['TK-2229', 'KR', 10, 1], ['TK-2228', 'SK', 140, 0], ['TK-2227', 'OB', 380, 0], ['TK-2225', 'SK', 540, 0], ['TK-2224', 'KR', 75, 0]],
    copy: {
      az: { mac: 'Ekspert baxışı', org: '«Kəhrəba Sığorta»', subj: 'KASKO: arxa bamper zədəsi', ask: 'Salam! Maşınıma arxadan vurdular, KASKO var. Şəkillər:', cat: 'KASKO ziyanı', queue: 'Ziyanlar şöbəsi', art: 'KASKO ziyanı: lazım olan sənədlər', reply: 'Leyla xanım, ziyan qeydə alındı: CLM-0412. Ekspert sabah 11:00-da baxış keçirəcək. Sənədlər:', thanks: 'Aydındır, sənədləri hazırlayıram. Təşəkkürlər!', link: 'Ziyan CLM-0412 · ekspert baxışı', claim: ['Ziyanlar', 'CLM-0412 · KASKO', 'Status: ekspert baxışı · polis KS-20931'], list: ['Polisin yenilənməsi', 'Ödəniş qəbzi', 'Ziyan: şüşə', 'Benefisiar dəyişikliyi', 'Polis nüsxəsi', 'Yaşıl kart'], hist: ['Salam, KASKO polisimin nüsxəsini göndərə bilərsiniz?', 'Leyla xanım, polis KS-20931 əlavədədir. Yaxşı yollar!'], prev: { subj: 'Polisin yenilənməsi', ask: 'Salam, KASKO polisim gələn həftə bitir. Yeniləmək olar?', reply: 'Murad bəy, yeni polis hazırdır: KS-21877. Ödəniş keçidi SMS ilə göndərildi.', thanks: 'Ödədim, təşəkkürlər!', cat: 'Polis', queue: 'Yenilənmə' } },
      ru: { mac: 'Осмотр эксперта', org: '«Kəhrəba Sığorta»', subj: 'КАСКО: задний бампер', ask: 'Здравствуйте! В меня въехали сзади, есть КАСКО. Фото:', cat: 'Ущерб КАСКО', queue: 'Урегулирование', art: 'Ущерб по КАСКО: какие нужны документы', reply: 'Лейла, убыток CLM-0412 зарегистрирован, эксперт приедет завтра в 11:00. Документы:', thanks: 'Понятно, готовлю документы. Спасибо!', link: 'Убыток CLM-0412 · осмотр эксперта', claim: ['Убытки', 'CLM-0412 · КАСКО', 'Осмотр эксперта · полис KS-20931'], list: ['Продление полиса', 'Квитанция оплаты', 'Убыток: стекло', 'Смена выгодоприобретателя', 'Копия полиса', 'Зелёная карта'], hist: ['Здравствуйте, пришлите, пожалуйста, копию полиса КАСКО.', 'Лейла, полис KS-20931 во вложении. Хороших дорог!'], prev: { subj: 'Продление полиса', ask: 'Здравствуйте, мой полис КАСКО истекает на следующей неделе. Можно продлить?', reply: 'Мурад, новый полис готов: KS-21877. Ссылка на оплату ушла по SMS.', thanks: 'Оплатил, спасибо!', cat: 'Полис', queue: 'Продления' } },
      en: { mac: 'Assessor visit', org: '«Kəhrəba Sığorta»', subj: 'Motor: rear bumper damage', ask: 'Hi! Someone drove into the back of my car, I have comprehensive cover. Photos:', cat: 'Motor damage', queue: 'Claims team', art: 'Motor damage: documents you need', reply: 'Leyla, claim CLM-0412 is registered; an assessor comes tomorrow at 11:00. Documents:', thanks: 'Clear, I am getting the documents ready. Thanks!', link: 'Claim CLM-0412 · assessor visit', claim: ['Claims', 'CLM-0412 · motor', 'Status: assessor visit · policy KS-20931'], list: ['Policy renewal', 'Payment receipt', 'Claim: windscreen', 'Beneficiary change', 'Policy copy', 'Green card'], hist: ['Hi, could you send me a copy of my motor policy?', 'Leyla, policy KS-20931 is attached. Safe travels!'], prev: { subj: 'Policy renewal', ask: 'Hi, my motor policy ends next week. Can I renew it?', reply: 'Murad, your new policy is ready: KS-21877. The payment link went by SMS.', thanks: 'Paid, thank you!', cat: 'Policy', queue: 'Renewals' } },
    },
  },
  public: {
    lt: [['13.11', '13.11', '17.11', '24.11'], ['02.12', '02.12', '07.12', '11.12']],
    ini: 'Ş', who: 'Elnur V.', tel: '+994 70 *** ** 05', num: 'TK-3317', agents: ['Fərhad Ə.', 'Aynur M.', 'Vasif T.'], load: [4, 7, 6], first: 0, res: 15,
    pw: 'Səbinə R.', ptel: '+994 55 *** ** 90', pv: ['', '11', '★★★★☆'],
    prev: [['TK-3316', 'FƏ', 11, 0], ['TK-3314', 'VT', 2, 1], ['TK-3313', 'AM', 6, 0], ['TK-3311', 'FƏ', 8, 0], ['TK-3309', 'AM', 13, 0], ['TK-3308', 'VT', 9, 0]],
    copy: {
      az: { mac: 'Briqada göndərilir', org: 'Şəhər xidmətləri mərkəzi', subj: 'Küçə işıqları yanmır', ask: 'Gənclik küç. 12-nin həyətində iki həftədir küçə işıqları yanmır.', cat: 'Abadlıq', queue: 'Kommunal xidmətlər', art: 'Küçə işıqlandırması: təmir qaydası', reply: 'Elnur bəy, təmir briqadası 11 dekabrda Gənclik küç. 12-də işıqları bərpa edəcək. Qayda:', note: 'Briqada işi bitirdi, həyətdə işıqlar yanır. Foto aktda.', list: ['Lisenziya arayışı', 'Qrant müraciəti', 'Səs-küy şikayəti', 'Yol təmiri', 'Ağac budanması', 'Su sızması'], prev: { subj: 'Lisenziya arayışı', ask: 'Fərdi sahibkar lisenziyam üçün arayış lazımdır.', reply: 'Səbinə xanım, arayış hazırdır, portalda «Sənədlərim» bölməsindən yükləyə bilərsiniz.', thanks: 'Yüklədim, təşəkkür edirəm.', cat: 'Arayışlar', queue: 'Sənəd xidməti' } },
      ru: { mac: 'Выезд бригады', org: 'Центр городских услуг', subj: 'Не горят уличные фонари', ask: 'Во дворе дома Gənclik küç. 12 уже две недели не горят уличные фонари.', cat: 'Благоустройство', queue: 'Коммунальные службы', art: 'Уличное освещение: порядок ремонта', reply: 'Эльнур, бригада восстановит фонари во дворе 11 декабря. Порядок:', note: 'Бригада закончила, фонари во дворе горят. Фото в акте.', list: ['Справка по лицензии', 'Заявка на грант', 'Жалоба на шум', 'Ремонт дороги', 'Обрезка деревьев', 'Утечка воды'], prev: { subj: 'Справка по лицензии', ask: 'Нужна справка для лицензии ИП.', reply: 'Сабина, справка готова, её можно скачать на портале в разделе «Мои документы».', thanks: 'Скачала, спасибо.', cat: 'Справки', queue: 'Отдел документов' } },
      en: { mac: 'Crew visit', org: 'City Services Centre', subj: 'Street lights are out', ask: 'The street lights in the yard of Gənclik küç. 12 have been out for two weeks.', cat: 'Public spaces', queue: 'Municipal services', art: 'Street lighting: how repairs work', reply: 'Elnur, the repair crew will restore the lights at Gənclik küç. 12 on 11 December. How it works:', note: 'Crew finished, the yard lights are on. Photo in the work report.', list: ['Licence certificate', 'Grant application', 'Noise complaint', 'Road repair', 'Tree pruning', 'Water leak'], prev: { subj: 'Licence certificate', ask: 'I need a certificate for my sole-trader licence.', reply: 'Səbinə, the certificate is ready: download it under «My documents» on the portal.', thanks: 'Downloaded it, thank you.', cat: 'Certificates', queue: 'Documents desk' } },
    },
  },
};

const T = {
  az: { sd: 'Service Desk', queue: 'Növbə', st: ['Yeni', 'Açıq', 'Həll edildi'], prio: 'Yüksək', norm: 'Orta', auto: 'Avtomatik yönləndirmə', assigned: 'təyin edildi · ən az yüklü', kb: 'Bilik bazası · uyğun məqalə', kbUsed: 'cavaba əlavə edildi', tabs: ['Cavab', 'Daxili qeyd'], macros: 'Makrolar', sSla: 'sorğu göndərildi', send: 'Göndər', sla: 'SLA · yüksək prioritet', slaP: 'Cavab müddəti: 15 iş günü', closed: 'həll edildi', qs: 'Bacarıq növbəsi', dept: 'Şöbə', first: 'İlk cavab', res: 'Həll', rate: 'Qiymət', reg: 'Qeydiyyat', now: 'dərhal ✓', ddl: 'Cavab', inTime: 'müddətində', after: 'həlldən sonra', sSent: 'sorğu göndərildi', team: 'Komanda bu gün', slaOk: 'SLA vaxtında', m: 'dəq', h: 'saat', d: 'gün', wd: 'iş günü', ack: 'Müraciətiniz qeydə alındı: {n}. Tezliklə cavab verəcəyik.', autoL: 'avtomatik', done: '{n} həll edildi ✅', survey: 'Xidmətimizi qiymətləndirin:', sTitle: 'Xidməti qiymətləndirin', sThx: 'Təşəkkür edirik!', acc: 'Biznes hesabı', notice: 'Bu biznes söhbət üçün Meta-nın təhlükəsiz xidmətindən istifadə edir.', past: '28 noyabr', chip: 'Bu gün', msg: 'Mesaj', typing: 'yazır…', pNew: 'Yeni müraciət', pTopic: 'Mövzu', pText: 'Mətn', pMine: 'Müraciətlərim', pOld: ['TK-3290 · Yol təmiri', 'Həll edildi · 6 noyabr', 'TK-3251 · Ağac budanması', 'Həll edildi · 21 oktyabr'], pSteps: ['Qeydə alındı', 'Şöbəyə yönləndirildi', 'Cavab verildi', 'Həll edildi'], log: 'Tarixçə', ev: ['Müraciət yaradıldı', 'təyin edildi', 'Həll edildi'], steps: ['Müraciət', 'Yönləndirmə', 'SLA-da cavab', 'Həll və qiymət'], label: 'Canlı nümunə: müştərinin tərəfi və agentin iş masası' },
  ru: { sd: 'Service Desk', queue: 'Очередь', st: ['Новый', 'Открыт', 'Решён'], prio: 'Высокий', norm: 'Средний', auto: 'Автоматическая маршрутизация', assigned: 'назначен · меньше всех загружен', kb: 'База знаний · подходящая статья', kbUsed: 'добавлена в ответ', tabs: ['Ответ', 'Заметка'], macros: 'Макросы', sSla: 'опрос ушёл', send: 'Отправить', sla: 'SLA · высокий приоритет', slaP: 'Срок ответа: 15 рабочих дней', closed: 'решён', qs: 'Очередь по навыку', dept: 'Отдел', first: 'Первый ответ', res: 'Решение', rate: 'Оценка', reg: 'Регистрация', now: 'сразу ✓', ddl: 'Ответ', inTime: 'в срок', after: 'после решения', sSent: 'опрос отправлен', team: 'Команда сегодня', slaOk: 'SLA в срок', m: 'мин', h: 'ч', d: 'дн', wd: 'раб. дн', ack: 'Обращение зарегистрировано: {n}. Скоро ответим.', autoL: 'автоматически', done: '{n} решён ✅', survey: 'Оцените нашу работу:', sTitle: 'Оцените обслуживание', sThx: 'Спасибо за оценку!', acc: 'Бизнес-аккаунт', notice: 'Этот бизнес ведёт чат через защищённый сервис Meta.', past: '28 ноября', chip: 'Сегодня', msg: 'Сообщение', typing: 'печатает…', pNew: 'Новое обращение', pTopic: 'Тема', pText: 'Текст', pMine: 'Мои обращения', pOld: ['TK-3290 · Ремонт дороги', 'Решено · 6 ноября', 'TK-3251 · Обрезка деревьев', 'Решено · 21 октября'], pSteps: ['Зарегистрировано', 'Передано в отдел', 'Дан ответ', 'Решено'], log: 'История', ev: ['Обращение создано', 'назначен', 'Решён'], steps: ['Обращение', 'Маршрут', 'Ответ в SLA', 'Решён и оценён'], label: 'Живой пример: сторона клиента и рабочее место агента' },
  en: { sd: 'Service Desk', queue: 'Queue', st: ['New', 'Open', 'Resolved'], prio: 'High', norm: 'Medium', auto: 'Automatic routing', assigned: 'assigned · least loaded', kb: 'Knowledge base · matching article', kbUsed: 'added to the reply', tabs: ['Reply', 'Internal note'], macros: 'Macros', sSla: 'survey sent', send: 'Send', sla: 'SLA · high priority', slaP: 'Answer deadline: 15 working days', closed: 'resolved', qs: 'Skill queue', dept: 'Department', first: 'First response', res: 'Resolution', rate: 'Rating', reg: 'Registered', now: 'at once ✓', ddl: 'Answer', inTime: 'within deadline', after: 'after resolution', sSent: 'survey sent', team: 'Team today', slaOk: 'SLA met', m: 'min', h: 'h', d: 'd', wd: 'working days', ack: 'Your request is registered: {n}. We will answer soon.', autoL: 'automatic', done: '{n} is resolved ✅', survey: 'Please rate our service:', sTitle: 'Rate the service', sThx: 'Thank you!', acc: 'Business account', notice: 'This business uses a secure service from Meta to manage this chat.', past: '28 November', chip: 'Today', msg: 'Message', typing: 'typing…', pNew: 'New request', pTopic: 'Topic', pText: 'Text', pMine: 'My requests', pOld: ['TK-3290 · Road repair', 'Resolved · 6 November', 'TK-3251 · Tree pruning', 'Resolved · 21 October'], pSteps: ['Registered', 'Sent to department', 'Answered', 'Resolved'], log: 'Activity', ev: ['Request created', 'assigned', 'Resolved'], steps: ['Request', 'Routing', 'Answer in SLA', 'Resolved, rated'], label: 'Live sample: the customer’s side and the agent workspace' },
} as const;

// The loop, in ms.
const ASK = 400, NEW = 1200, ACK = 1300, ROUTE = 1500, PICK = 3000, KB = 1350, USE = 4300, TYPE = 4500, TYPED = 6900, SEND = 7300, GOT = 7800, THX = 10200, RES = 11100, SURV = 12200, SHEET = 13400, STAR = 14800, RATED = 15200;
const TOTAL = 23000;
const STILL = 19000;
const fade = (t: number, a: number) => { const k = ease(span(t, a, a + 320)); return { opacity: k, transform: `translateY(${(1 - k) * 8}px)` }; };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ini = (a: string) => a.split(' ').map((p) => p[0]).join('');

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
  const ch = pub ? 'Portal' : 'WhatsApp';
  const made = t >= NEW;
  const routed = t >= PICK;
  const sent = t >= GOT;
  const solved = t >= RES;
  const rated = t >= RATED;
  const step = t < NEW ? 0 : t < USE ? 1 : t < RES ? 2 : 3;
  const status = solved ? 2 : routed ? 1 : 0;
  const press = (a: number) => t > a - 240 && t < a + 60;

  // The SLA clock: business support runs in minutes (1 s on screen = 1 min), the public office in working days.
  const el = Math.max(0, t - NEW);
  const left1 = d.first * 60 - el * 0.06;
  const left2 = d.res * 60 - el * 0.06;
  const days = (ms: number) => ms / 2300;
  const rateV = rated ? '★★★★★' : t >= SURV ? c.sSla : c.after;
  const [ph, pm] = d.pv[1].split(' · ');
  const prevRes = ph === '0' ? `${pm} ${c.m}` : `${ph} ${c.h} ${pm} ${c.m}`;
  const rows: { l: string; v: string; s: 'run' | 'ok' | 'wait'; k: number }[] = !made ? (pub ? [
    { l: c.reg, v: c.now, s: 'ok', k: 0 }, { l: c.ddl, v: `${d.pv[1]} ${c.wd} ✓`, s: 'ok', k: 0 }, { l: `${c.rate} · CSAT`, v: d.pv[2], s: 'ok', k: 0 },
  ] : [
    { l: c.first, v: `${d.pv[0]} ${c.m} ✓`, s: 'ok', k: 0 }, { l: c.res, v: `${prevRes} ✓`, s: 'ok', k: 0 }, { l: `${c.rate} · CSAT`, v: d.pv[2], s: 'ok', k: 0 },
  ]) : [
    ...(pub ? [
      { l: c.reg, v: c.now, s: 'ok' as const, k: 0 },
      { l: c.ddl, v: sent ? `${Math.round(days(GOT - NEW))} ${c.wd} ✓` : `${Math.floor(d.res - days(el))} ${c.d} ${Math.floor(((d.res - days(el)) % 1) * 24)} ${c.h}`, s: sent ? 'ok' as const : 'run' as const, k: days(el) / d.res },
    ] : [
      { l: `${c.first} · ${d.first} ${c.m}`, v: sent ? `${Math.round((GOT - NEW) * 0.001)} ${c.m} ✓` : mmss(left1), s: sent ? 'ok' as const : 'run' as const, k: 1 - left1 / (d.first * 60) },
      { l: `${c.res} · ${d.res / 60} ${c.h}`, v: solved ? `${Math.round((RES - NEW) * 0.001)} ${c.m} ✓` : `${Math.floor(left2 / 3600)} ${c.h} ${Math.floor((left2 % 3600) / 60)} ${c.m}`, s: solved ? 'ok' as const : 'run' as const, k: 1 - left2 / (d.res * 60) },
    ]),
    { l: `${c.rate} · CSAT`, v: rateV, s: rated ? 'ok' : 'wait', k: 0 },
  ];
  const resTxt = pub ? c.inTime : `${Math.round((RES - NEW) * 0.001)} ${c.m}`;

  const typed = x.reply.slice(0, Math.round(x.reply.length * span(t, TYPE, TYPED)));
  const fly = span(t, pub ? 880 : ASK + 100, pub ? NEW + 150 : NEW);
  const fk = ease(fly);
  const list = d.prev.slice(0, made ? 4 : 5);
  const firstP = pub ? c.pSteps[2] : `${c.first} · ${d.pv[0]} ${c.m}`;
  const firstN = pub ? c.pSteps[2] : `${c.first} · ${Math.round((GOT - NEW) * 0.001)} ${c.m}`;
  const prevLog = log(c, d.lt[0], ch, d.agents[0], x.prev.queue, firstP, 4);
  const newLog = log(c, d.lt[1], ch, d.agents[0], x.queue, firstN, 3);

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className={`sp sp-${v}`} role="img" aria-label={c.label}>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="sp-light" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".15" /></linearGradient></defs></svg>
        <div className="sp-crm">
          <div className="sp-h"><span className="sp-t">{c.sd}</span><span className="sp-crumb">{made ? d.num : d.prev[0][0]}</span><span className={`sp-st s${made ? status : 2}`}>{c.st[made ? status : 2]}</span></div>
          <div className="sp-body">
            <div className="sp-list">
              <div className="sp-lh">{c.queue} · <b>{5 + (made && !solved ? 1 : 0)}</b></div>
              {made && (
                <div className={`sp-row new sel ${solved ? 'ok' : ''}`} style={fade(t, NEW)}>
                  <div><b>{d.num}</b><i className={routed ? 'on' : ''}>{routed ? ini(d.agents[0]) : '·'}</i></div>
                  <span>{x.subj}</span><em className={solved ? 'g' : 'o'}>{solved ? c.st[2] : rows[pub ? 1 : 0].v}</em>
                </div>
              )}
              {list.map(([n, a, s, warn], i) => (
                <div key={n} className={`sp-row ${!made && i === 0 ? 'sel' : ''}`}><div><b>{n}</b><i className="on">{a}</i></div><span>{x.list[i]}</span><em className={warn ? 'r' : ''}>{pub ? `${s} ${c.d}` : s < 60 ? `${s} ${c.m}` : `${Math.floor(s / 60)} ${c.h} ${s % 60} ${c.m}`}</em></div>
              ))}
              <div className="sp-team"><span>{c.team}</span><div><b>96%</b><em>{c.slaOk}</em></div><div><b>4.8</b><em>CSAT</em></div></div>
            </div>

            {!made ? (
              <div className="sp-pane" key="prev">
                <div className="sp-head"><div className="sp-subj">{x.prev.subj}</div><div className="sp-meta"><span className={`sp-ch ${pub ? 'pt' : 'wa'}`}>{ch}</span>{d.pw} · {d.ptel}</div></div>
                <div className="sp-route"><div className="sp-rl">{c.auto}</div><div className="sp-rc"><span>{x.prev.cat}</span><span>{c.norm}</span><span><em>{pub ? c.dept : c.qs}:</em> {x.prev.queue}</span></div><div className="sp-asg">✓ {d.agents[0]} · {c.assigned}</div></div>
                <div className="sp-thr">
                  <div className="sp-msg in">{x.prev.ask}</div>
                  <div className="sp-msg out">{x.prev.reply}</div>
                  <div className="sp-msg in">{x.prev.thanks}</div>
                </div>
                <div className="sp-done"><span>✓ {c.st[2]} · {pub ? c.inTime : prevRes}</span><em>{d.pv[2]}</em></div>
                {prevLog}
              </div>
            ) : (
              <div className="sp-pane" key="new">
                <div className="sp-head" style={fade(t, NEW)}>
                  <div className="sp-subj">{x.subj}</div>
                  <div className="sp-meta"><span className={`sp-ch ${pub ? 'pt' : 'wa'}`}>{ch}</span>{d.who} · {d.tel}</div>
                  {x.link && t >= GOT && <div className="sp-link" style={fade(t, GOT)}>{x.link}</div>}
                </div>
                <div className="sp-route" style={fade(t, NEW + 100)}>
                  <div className="sp-rl">{c.auto}</div>
                  <div className="sp-rc"><span>{x.cat}</span><span className="o">{c.prio}</span><span><em>{pub ? c.dept : c.qs}:</em> {x.queue}</span></div>
                  {t < GOT && <div className="sp-ag">{d.agents.map((a, i) => (
                    <span key={a} className={i === 0 && routed ? 'pick' : t >= ROUTE && t < PICK ? 'cmp' : ''}><i>{ini(a)}</i>{a}<em>{d.load[i]}</em></span>
                  ))}</div>}
                  <div className="sp-asg" style={{ opacity: routed ? 1 : 0 }}>✓ {d.agents[0]} · {c.assigned}</div>
                </div>
                <div className="sp-thr">
                  <div className="sp-msg in">{v === 'insurance' && <span className="sp-ph2"><Damage n={0} /><Damage n={1} /></span>}{x.ask}</div>
                  {t >= ACK && !solved && <div className="sp-msg auto" style={fade(t, ACK)}><em>{c.autoL}</em>{c.ack.replace('{n}', d.num)}</div>}
                  {sent && <div className="sp-msg out" style={fade(t, GOT)}>{x.reply}<span className="sp-art">{x.art}</span></div>}
                  {x.thanks && t >= RES && <div className="sp-msg in" style={fade(t, RES)}>{x.thanks}</div>}
                  {x.note && t >= RES && <div className="sp-msg note" style={fade(t, RES)}><em>{c.tabs[1]} · {d.agents[0]}</em>{x.note}</div>}
                </div>
                {t < (x.claim ? GOT : RES) && <div className={`sp-kb ${t >= USE ? 'used' : ''} ${t >= GOT ? 'keep' : ''}`} style={fade(t, KB)}><i /><div><span>{t >= USE ? c.kbUsed : c.kb}</span><b>{x.art}</b></div></div>}
                {solved ? (
                  <>
                    {x.claim && <div className="sp-claim" style={fade(t, RES)}><span>{x.claim[0]}</span><b>{x.claim[1]}</b><em>{x.claim[2]}</em></div>}
                    <div className="sp-done" style={fade(t, RES)}><span>✓ {c.st[2]} · {resTxt}</span><em className={rated ? '' : 'w'}>{rated ? '★★★★★ 5/5' : c.sSent}</em></div>
                    <div className="sp-logw" style={fade(t, RES + 150)}>{newLog}</div>
                  </>
                ) : (
                  <div className="sp-comp">
                    <div className="sp-tabs"><span className="on">{c.tabs[0]}</span><span>{c.tabs[1]}</span><em>{c.macros}</em></div>
                    {t < TYPE || t >= SEND ? (
                      <div className="sp-mac"><span>{x.mac}</span></div>
                    ) : (
                      <div className="sp-ta">{t < SEND && typed}{t < SEND && <i className="sp-cur" />}{t < SEND && <span className="sp-art sm">{x.art}</span>}</div>
                    )}
                    <span className={`sp-send ${press(SEND) ? 'press' : ''}`}>{c.send}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="sp-sla">
          <div className="sp-slh">{made ? d.num : d.prev[0][0]} <em className={made ? '' : 'g'}>{made ? (pub ? c.slaP : c.sla) : `${x.prev.subj} · ${c.closed}`}</em></div>
          {rows.map((r) => (
            <div key={r.l} className={`sp-sr ${r.s}`}><span>{r.l}</span><b className={r.l.includes('CSAT') && r.s === 'ok' ? 'sp-stars' : ''}>{r.v}</b>{r.s === 'run' && <i><u style={{ width: `${Math.min(100, r.k * 100)}%` }} /></i>}</div>
          ))}
        </div>

        <div className="sp-team sp-team2"><span>{c.team}</span><div><b>96%</b><em>{c.slaOk}</em></div><div><b>4.8</b><em>CSAT</em></div></div>

        <div className="sp-fly" style={{ left: `${14 + 40 * fk}%`, top: `${66 - 38 * fk}%`, opacity: Math.sin(Math.PI * fly) }}>{ch} → {d.num}</div>

        <div className="sp-ph"><div className={`sp-scr ${pub ? 'web' : ''}`}>
          <div className="sp-sb"><span>{`10:${String(14 + Math.floor(el / 1000)).padStart(2, '0')}`}</span><span>▲ ▮▮▮ 64%</span></div>
          {pub ? <Portal t={t} x={x} c={c} num={d.num} /> : (
            <>
              <div className="sp-wh"><i>‹</i><span className="sp-av">{d.ini}</span><span><b>{x.org}</b><em>{t >= SEND - 1200 && t < GOT ? c.typing : c.acc}</em></span></div>
              <div className="sp-chat">
                <div className="sp-note">{c.notice}</div>
                <div className="sp-chip">{c.past}</div>
                {x.hist && <div className="sp-m me"><div className="sp-b">{x.hist[0]}<small>18:20 <i>✓✓</i></small></div></div>}
                {x.hist && <div className="sp-m"><div className="sp-b">{x.hist[1]}<small>18:24</small></div></div>}
                <div className="sp-chip">{c.chip}</div>
                {t >= ASK && <div className="sp-m me" style={fade(t, ASK)}><div className="sp-b">{v === 'insurance' && <span className="sp-ph2 big"><Damage n={0} /><Damage n={1} /></span>}{x.ask}<small>10:14 <i>✓✓</i></small></div></div>}
                {t >= ACK && <div className="sp-m" style={fade(t, ACK)}><div className="sp-b">{c.ack.replace('{n}', d.num)}<small>10:14</small></div></div>}
                {sent && <div className="sp-m" style={fade(t, GOT)}><div className="sp-b">{x.reply}<span className="sp-card"><b>{x.art}</b><em>{x.org} · {lang === 'en' ? 'Help centre' : lang === 'ru' ? 'База знаний' : 'Bilik bazası'}</em></span><small>10:21</small></div></div>}
                {t >= THX && x.thanks && <div className="sp-m me" style={fade(t, THX)}><div className="sp-b">{x.thanks}<small>10:24 <i>✓✓</i></small></div></div>}
                {t >= SURV && <div className="sp-m" style={fade(t, SURV)}><div className="sp-b">{c.done.replace('{n}', d.num)}<br />{c.survey}<u>survey.leaddrivecrm.org/s/k7f2q</u><small>10:25</small></div></div>}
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

/** The ticket's activity log, as the ticket page keeps it: one line per event, the newest last. */
function log(c: C, at: string[], ch: string, agent: string, queue: string, first: string, n: number) {
  const ev = [`${c.ev[0]} · ${ch}`, `${agent} ${c.ev[1]} · ${queue}`, first, c.ev[2]];
  return (
    <div className="sp-log"><b>{c.log}</b>{ev.slice(0, n).map((e, i) => <div key={e}><span>{at[i]}</span>{e}</div>)}</div>
  );
}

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

/** The citizen's side: the portal form, then the request with its status trail; an older request below. */
function Portal({ t, x, c, num }: { t: number; x: Copy; c: C; num: string }) {
  const marks = [NEW, PICK, GOT, RES];
  const old = <div className="sp-old"><b>{c.pOld[0]}</b><em>{c.pOld[1]}</em></div>;
  return (
    <>
      <div className="sp-url"><span>🔒 portal · {x.org}</span></div>
      {t < NEW ? (
        <div className="sp-form">
          <b className="sp-pt">{c.pNew}</b>
          <label>{c.pTopic}<span>{x.cat}</span></label>
          <label>{c.pText}<span className="ta">{x.ask.slice(0, Math.round(x.ask.length * (0.55 + 0.45 * span(t, 0, 700))))}</span></label>
          <span className={`sp-psend ${t > 850 ? 'press' : ''}`}>{c.send}</span>
          <b className="sp-pt sm">{c.pMine}</b>
          {old}
        </div>
      ) : (
        <div className="sp-form">
          <b className="sp-pt sm">{c.pMine}</b>
          <div className="sp-req" style={fade(t, NEW)}>
            <div className="sp-rq"><b>{num}</b><em className={t >= RES ? 'g' : 'o'}>{t >= RES ? c.pSteps[3] : t >= GOT ? c.pSteps[2] : c.pSteps[0]}</em></div>
            <span>{x.subj}</span>
            <ol>{c.pSteps.map((s, i) => <li key={s} className={t >= marks[i] ? 'd' : ''}>{s}</li>)}</ol>
            {t >= GOT && <div className="sp-ans" style={fade(t, GOT)}>{x.reply}<span className="sp-card"><b>{x.art}</b></span></div>}
          </div>
          {t < GOT && old}
          {t < GOT && <div className="sp-old"><b>{c.pOld[2]}</b><em>{c.pOld[3]}</em></div>}
        </div>
      )}
    </>
  );
}
