import type { Lang } from '@/lib/product-map';

type T3 = Record<Lang, string>;
const L = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

/**
 * What the opened module card says for the modules whose product-map entry is too short to explain them
 * (owner, 2026-12-05: «в описаниях слабовато показал… не изучил возможности модулей»). Every line was read off the
 * product itself — the same facts the live scene of the module plays. Nothing here may promise what the product
 * does not do: no biometrics in attendance, no automatic posting of replies in brand monitoring, and so on.
 * `about` is optional: without it the card keeps the product-map paragraph.
 */
export const MODULE_COPY: Record<string, { about?: T3; inside: T3[] }> = {
  muqavile: {
    about: L(
      'Şablondan imza və ödənişə qədər: VÖEN yazırsınız — rekvizitlər özü dolur, müqavilə təsdiqdən keçir və imzalanır. SİMA və DocuSign ilə inteqrasiya var; şəxsi keçidlə, WhatsApp kodu ilə imza da mümkündür.',
      'От шаблона до подписи и оплаты: пишете VÖEN — реквизиты заполняются сами, договор проходит согласование и подписывается. Есть интеграция с SİMA и DocuSign; можно подписать и по личной ссылке с кодом из WhatsApp.',
      'From template to signature and payment: type the VÖEN and the details fill in, the contract passes approval and gets signed. It integrates with SİMA and DocuSign; signing by personal link with a WhatsApp code works too.',
    ),
    inside: [
      L('Hazır şablonlar və VÖEN ilə usta', 'Готовые шаблоны и мастер по VÖEN', 'Ready templates and a wizard by VÖEN'),
      L('SİMA və DocuSign ilə inteqrasiya', 'Интеграция с SİMA и DocuSign', 'Integration with SİMA and DocuSign'),
      L('Keçidlə imza, WhatsApp kodu ilə', 'Подпись по ссылке с кодом из WhatsApp', 'Signing by link with a WhatsApp code'),
      L('Bir toxunuşla və ya marşrutla təsdiq', 'Согласование в одно нажатие или по маршруту', 'Approval in one tap or by a route'),
      L('Ödəniş qrafiki və uzadılma xatırlatmaları', 'График оплат и напоминания о продлении', 'Payment schedule and renewal reminders'),
      L('Reyestr, qiymət protokolu və akt', 'Реестр, протокол цены и акт', 'Registry, price protocol and acceptance act'),
    ],
  },
  tabel: {
    about: L(
      'İşçi iş gününü telefonda bir düymə ilə başladır və bitirir. Kadrlar dərhal kimin işdə olduğunu, kimin gecikdiyini görür, ayın sonunda isə hazır tabel alır. Barmaq izi və üz toplanmır.',
      'Сотрудник начинает и заканчивает день кнопкой в телефоне. Кадры сразу видят, кто на месте и кто опоздал, а в конце месяца получают готовый табель. Отпечатки и лица не собираются.',
      'An employee starts and ends the day with a button on the phone. HR sees at once who is in and who is late, and gets a ready timesheet at the end of the month. No fingerprints, no faces.',
    ),
    inside: [
      L('Günün başlanması və bitməsi telefondan', 'Начало и конец дня с телефона', 'Day start and end from the phone'),
      L('«Bu gün» ekranı: işdə, gecikən, gəlməyən', 'Экран «Сегодня»: на месте, опоздали, отсутствуют', '“Today” screen: in, late, absent'),
      L('Gecikmə özü hesablanır, izahat kadrların sorğusu ilə', 'Опоздание считается само, объяснение — по запросу кадров', 'Lateness is counted automatically, explanation on HR’s request'),
      L('Məzuniyyət və vaxt düzəlişi sorğuları', 'Заявки на отпуск и исправление времени', 'Leave and time-correction requests'),
      L('Aylıq tabel və dövrün bağlanması', 'Табель за месяц и закрытие периода', 'Monthly timesheet and period close'),
      L('Excel və PDF-ə ixrac', 'Выгрузка в Excel и PDF', 'Export to Excel and PDF'),
    ],
  },
  lovhe: {
    about: L(
      'Komandanın tapşırıqları bir yerdə: siyahı, lövhə və ya təqvim kimi. İcraçı tapşırıqdan dərhal telefonda xəbər tutur, rəhbər isə nəyin icrada, nəyin baxışda olduğunu və nəyin gecikdiyini görür.',
      'Задачи команды в одном месте: списком, доской или календарём. Исполнитель узнаёт о задаче сразу, в телефоне, а руководитель видит, что в работе, что на проверке и что просрочено.',
      'The team’s tasks in one place: as a list, a board or a calendar. The assignee learns about a task at once, on the phone, and the manager sees what is in progress, what is in review and what is overdue.',
    ),
    inside: [
      L('Siyahı, lövhə, təqvim və qeydlər', 'Список, доска, календарь и заметки', 'List, board, calendar and notes'),
      L('«Mənim işlərim»: insanın bütün işləri bir ekranda', '«Мои дела»: всё, что на человеке, одним экраном', '“My work”: everything on one person, on one screen'),
      L('Alt tapşırıqlar, taymer və şərhlərdə @ ilə qeyd', 'Подзадачи, таймер и упоминания в комментариях', 'Subtasks, a timer and @mentions in comments'),
      L('Xatırlatmalar və telefona bildirişlər', 'Напоминания и уведомления в телефон', 'Reminders and phone notifications'),
      L('Şablonlar, komandalar və öz tapşırıq növləri', 'Шаблоны, команды и свои типы задач', 'Templates, teams and your own task types'),
      L('Hesabatlar və PowerPoint-ə ixrac', 'Отчёты с выгрузкой в PowerPoint', 'Reports with PowerPoint export'),
    ],
  },
  loyalliq: {
    about: L(
      'Öz loyallıq proqramınız, proqramçısız: alışa görə ballar, əmsallı səviyyələr və mükafatlar. Müştəri QR-lı kartını göstərir, kassir balları bir neçə saniyəyə yazır.',
      'Своя программа лояльности без разработки: баллы за покупки, уровни с множителем и награды. Клиент показывает карту с QR, кассир начисляет баллы за несколько секунд.',
      'Your own loyalty programme with no development: points for purchases, tiers with a multiplier and rewards. The customer shows a card with a QR code and the cashier adds the points in seconds.',
    ),
    inside: [
      L('Səviyyələr: hədlər və bal əmsalı', 'Уровни с порогами и множителем баллов', 'Tiers with thresholds and a points multiplier'),
      L('Kassa: müştərinin QR-ı və ya kart nömrəsi ilə', 'Касса: по QR клиента или номеру карты', 'Till: by the customer’s QR code or card number'),
      L('Ödənilmiş fakturaya və qazanılmış sövdələşməyə görə ballar özü yazılır', 'Баллы за оплаченный счёт и выигранную сделку — сами', 'Points for a paid invoice and a won deal, automatically'),
      L('Ballara mükafatlar və promokodlar', 'Награды за баллы и промокоды', 'Rewards for points and promo codes'),
      L('İştirakçının balansı və bal tarixçəsi', 'Баланс и история баллов участника', 'A member’s balance and points history'),
      L('Əl ilə əlavə və ya silmə — səbəbi ilə', 'Начислить или списать вручную — с причиной', 'Manual add or deduct, with a reason'),
    ],
  },
  brend: {
    about: L(
      'Brendiniz haqqında sosial şəbəkələrdə və xəbərlərdə nə yazılır — bir lentdə, tonallıq və risk qiyməti ilə. AI cavab qaralaması hazırlayır, lakin insan təsdiqləmədən heç nə dərc olunmur.',
      'Что пишут о вашем бренде в соцсетях и новостях — в одной ленте, с тональностью и оценкой риска. AI готовит черновик ответа, но без подтверждения человека ничего не публикуется.',
      'What people write about your brand on social media and in the news, in one feed, with sentiment and a risk score. The AI drafts a reply, but nothing is published without a person’s approval.',
    ),
    inside: [
      L('Açar sözlər, həştəqlər və adlar üzrə axtarış', 'Поиск по ключевым словам, хештегам и названиям', 'Search by keywords, hashtags and names'),
      L('Tonallıq, prioritet və reputasiya riski', 'Тональность, приоритет и риск для репутации', 'Sentiment, priority and reputation risk'),
      L('AI cavab qaralaması — yalnız təsdiqdən sonra', 'AI-черновик ответа — только после подтверждения', 'AI reply draft, used only after approval'),
      L('Şikayətlər və hüquqi risklər — insanın yoxlamasına', 'Жалобы и юридические риски — на проверку человеку', 'Complaints and legal risks go to a person for review'),
      L('Yeni tapıntıların həftəlik icmalı', 'Еженедельная сводка новых находок', 'Weekly digest of new findings'),
      L('PDF və XLSX hesabatlar', 'Отчёты в PDF и XLSX', 'Reports in PDF and XLSX'),
    ],
  },
  analitika: {
    about: L(
      'Satış, tapşırıq və müraciətlər üzrə rəqəmlər bir ekranda. KPI Arena planı kimin yerinə yetirdiyini göstərir, Da Vinci isə məlumatlarınız haqqında suallara adi sözlərlə cavab verir.',
      'Цифры по продажам, задачам и обращениям на одном экране. KPI Arena показывает, кто выполняет план, а Da Vinci отвечает на вопросы о ваших данных обычными словами.',
      'The numbers for sales, tasks and requests on one screen. KPI Arena shows who is hitting the plan, and Da Vinci answers questions about your data in plain words.',
    ),
    inside: [
      L('İcmal panel: müştərilər, sövdələşmələr, lidlər, tapşırıqlar, tiketlər', 'Сводная панель: клиенты, сделки, лиды, задачи, тикеты', 'Summary dashboard: customers, deals, leads, tasks, tickets'),
      L('KPI Arena: planın icrasının canlı reytinqi', 'KPI Arena: живой рейтинг выполнения плана', 'KPI Arena: a live ranking of plan completion'),
      L('Gündən ilə qədər dövrlər', 'Периоды от дня до года', 'Periods from a day to a year'),
      L('Da Vinci-yə sual — adi sözlərlə', 'Вопрос к Da Vinci — обычными словами', 'Ask Da Vinci in plain words'),
      L('Hesabat qurucusu: obyekt, sütunlar, filtrlər, qrafiklər', 'Конструктор отчётов: объект, столбцы, фильтры, графики', 'Report builder: object, columns, filters, charts'),
      L('Excel və CSV-yə ixrac', 'Выгрузка в Excel и CSV', 'Export to Excel and CSV'),
    ],
  },
  techizat: {
    about: L(
      'Sövdələşmə üçün mal birbaşa CRM-də alınır: sövdələşmənin sətirlərindən sorğu, təchizatçı təkliflərinin müqayisəsi, təsdiqli sifariş. Satıcı statusu, rəhbər isə maya dəyərini və marjanı görür.',
      'Товар под сделку закупается прямо в CRM: заявка из строк сделки, сравнение предложений поставщиков, заказ с согласованием. Продавец видит статус, руководитель — себестоимость и маржу.',
      'Goods for a deal are bought right in the CRM: a request from the deal lines, supplier quotes side by side, an order with approval. Sales see the status; the manager sees cost and margin.',
    ),
    inside: [
      L('Sövdələşmənin sətirlərindən satınalma sorğusu', 'Заявка на закупку из строк сделки', 'Purchase request from the deal lines'),
      L('Təkliflərin müqayisəsi: hər sətir üzrə ən yaxşı qiymət', 'Сравнение предложений: лучшая цена по каждой строке', 'Quote comparison: the best price per line'),
      L('Təchizatçıya sifariş, məbləğə görə təsdiqlə', 'Заказ поставщику с согласованием по сумме', 'Supplier order with approval by amount'),
      L('Sifarişin PDF-i üç dildə, e-poçtla göndəriş', 'PDF заказа на трёх языках, отправка письмом', 'Order PDF in three languages, sent by e-mail'),
      L('Müddətlər: «yoldadır», «gecikir», hissə-hissə qəbul', 'Сроки: «в пути», «опаздывает», приёмка частями', 'Dates: “in transit”, “late”, partial receiving'),
      L('Maya dəyəri və marja, Excel və PDF hesabatlar', 'Себестоимость и маржа, отчёты в Excel и PDF', 'Cost and margin, reports in Excel and PDF'),
    ],
  },
  ziyaretci: {
    inside: [
      L('Yeni kameralar lazım deyil', 'Новые камеры не нужны', 'No new cameras needed'),
      L('Saatlar və günlər üzrə girişlər, pik saat', 'Входы по часам и дням, пиковый час', 'Entries by hour and day, the peak hour'),
      L('Keçən həftə ilə və məkanlar arasında müqayisə', 'Сравнение с прошлой неделей и между точками', 'Comparison with last week and between locations'),
      L('Kamera video vermirsə — xəbərdarlıq və «məlumat yoxdur», sıfır deyil', 'Камера не даёт видео — тревога и «нет данных», а не ноль', 'A camera with no video raises an alert and shows “no data”, not zero'),
      L('Məkanların reytinqi yalnız tam məlumat əsasında', 'Рейтинг точек — только по полным данным', 'Location ranking only on complete data'),
      L('Excel hesabatlar', 'Отчёты в Excel', 'Reports in Excel'),
    ],
  },
  qiymet: {
    inside: [
      L('Rəqiblərin qiymət və çeşidi hər gecə toplanır', 'Цены и ассортимент конкурентов — каждую ночь', 'Competitors’ prices and range, every night'),
      L('Eyni mallar sizinkilərlə tutuşdurulur', 'Те же товары сопоставляются с вашими', 'The same products are matched with yours'),
      L('Kim ucuz, kim baha — fərq faizlə', 'Кто дешевле, кто дороже — разница в процентах', 'Who is cheaper, who is dearer: the difference in per cent'),
      L('30 günlük qiymət trendi', 'Тренд цены за 30 дней', '30-day price trend'),
      L('Kateqoriyalar üzrə qiymət indeksi', 'Индекс цен по категориям', 'Price index by category'),
      L('Hər səhər Excel ilə məktub', 'Письмо с Excel каждое утро', 'An e-mail with Excel every morning'),
    ],
  },
  satinalma: {
    inside: [
      L('Satınalma üsulu məbləğə görə seçilir', 'Способ закупки выбирается по сумме', 'The purchase method is chosen by amount'),
      L('Sorğunun 1–3 addımda təsdiqi', 'Согласование заявки в 1–3 шага', 'Request approval in 1–3 steps'),
      L('Qiymət sorğusu, tender və canlı əks auksion', 'Запрос цен, тендер и живой реверсивный аукцион', 'RFQ, tender and a live reverse auction'),
      L('Təchizatçı kabineti: təkliflər və mərclər', 'Кабинет поставщика: предложения и ставки', 'Supplier portal: offers and bids'),
      L('Müqavilə, sifariş və qəbul', 'Договор, заказ и приёмка', 'Contract, order and receiving'),
      L('Ödənişdən əvvəl faktura sifariş və qəbulla tutuşdurulur', 'До оплаты счёт сверяется с заказом и приёмкой', 'Before payment the invoice is matched with the order and the receipt'),
    ],
  },
};
