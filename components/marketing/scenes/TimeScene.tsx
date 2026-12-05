'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Office attendance, live: the HR screen «Bu gün» next to the employee's phone with the LeadDrive Time app.
 * The employee starts the day 35 minutes late on the phone; HR's tiles and the «now» block recount, a row
 * appears in «needs your attention», HR asks for an explanation, the phone gets the request, the employee
 * answers, HR reads and accepts it, and the month's timesheet shows the day in progress.
 * Every label is the product's own (messages `personnel.*`, the app's `officeAttendance.*` and
 * `attendance.explanations.*`); timesheet codes are the seeded ones (İ worked, ~ day in progress, B day off,
 * M leave, X sick). No biometrics, no QR, no location: the product does not use them here. People are made up.
 */

const WHO = 'Kamran H.';
const EXPECTED = 22;
const WORKING: [string, string][] = [['Aysel M.', '08:52'], ['Leyla S.', '08:55'], ['Günel A.', '08:58']];
const NOT_YET = ['Tural B.', 'Elnur C.', 'Samir T.'];
type Code = 'w' | 'o' | 'b' | 'm' | 'x';
const SHEET: { n: string; d: string; days: number; h: string }[] = [
  { n: 'Aysel M.', d: 'wwwwbbwwwo', days: 7, h: '57:10' },
  { n: 'Günel A.', d: 'wwwwbbwwwo', days: 7, h: '56:25' },
  { n: WHO, d: 'wwwwbbwwwo', days: 7, h: '55:40' },
  { n: 'Leyla S.', d: 'mmmmbbwwwo', days: 3, h: '24:15' },
  { n: 'Orxan V.', d: 'wwwwbbwwwo', days: 7, h: '56:50' },
  { n: 'Rauf Q.', d: 'wwxxbbwwwo', days: 5, h: '40:35' },
  { n: 'Sabir M.', d: 'wwwwbbwwww', days: 8, h: '63:40' },
  { n: 'Vüsal K.', d: 'wwwwbbmmmm', days: 4, h: '32:20' },
  { n: 'Zaur N.', d: 'wwwwbbwwwo', days: 7, h: '56:05' },
];
const LETTER: Record<Lang, Record<Code, string>> = {
  az: { w: 'İ', o: '~', b: 'B', m: 'M', x: 'X' },
  ru: { w: 'Я', o: '~', b: 'В', m: 'ОТ', x: 'Б' },
  en: { w: 'İ', o: '~', b: 'B', m: 'M', x: 'X' },
};
const CODES: Code[] = ['w', 'o', 'b', 'm', 'x'];

const T = {
  az: { tabs: ['Bu gün', 'Tabel', 'Əməkdaşlar', 'İzahatlar', 'Hesabatlar', 'Parametrlər'], kpi: ['Gəlib', 'Gecikib', 'Gəlməyib', 'Çıxış qeyd edilməyib'], kpiS: [`${EXPECTED} nəfərdən`, 'Kim və nə qədər', 'səbəbsiz · müraciətlə: 2', 'Günləri göstər'], now: 'İndi', auto: 'Blok hər dəqiqə özü yenilənir.', cols: ['İşdədir', 'Fasilədə', 'Çıxıblar', 'Hələ gəlməyiblər'], more: 'daha', priv: 'Biometriya yoxdur: nə üz, nə barmaq izi. Fasilədə yalnız vaxt görünür — əməkdaşın yeri yazılmır.', att: 'Diqqətinizi tələb edir', ask: 'İzahat istə (1)', late: (m: number, at: string) => `Gecikmə ${m} dəq · gəliş ${at}`, absent: 'Gəliş qeydi yoxdur, səbəb yoxdur', st: { no: 'istənməyib', wait: 'cavab gözlənilir · ', ans: 'cavab verib · oxu', ok: 'izahat qəbul edilib' }, ansOf: `${WHO} cavabı:`, ansAt: 'Cavab saat 09:38-də gəlib', accept: 'Qəbul et', decline: 'Qəbul etmə', moreAtt: 'Tabeldə daha', quiet: (n: number) => `Qalan ${n} nəfər — sualsız`, sheetT: 'Dekabr tabeli', legend: ['İş günü', 'İş günü davam edir', 'İstirahət günü', 'İllik məzuniyyət', 'Xəstəlik'], emp: 'Əməkdaş', days: 'Gün', hours: 'Saat', dayOf: '10 dekabr', planFact: 'Plan və fakt', plan: 'Qrafik üzrə', fact: 'Faktiki', going: 'gün davam edir', lateL: 'Gecikmə', lateV: '35 dəq', dayT: 'Gün', date: 'C.a., 10 dek', idle: 'Gün hələ başlamayıb', run: 'İş günü davam edir', since: 'İş gününün başlanğıcı', start: 'Günü başlat', pause: 'Fasilə ver', finish: 'Günü bitir', hist: 'Son qeydlər', from: 'Bu telefondan', mIn: 'İşin başlanğıcı', mOut: 'İşin sonu', recv: 'Serverə çatıb', yest: '9 dek', yest2: '8 dek', noTrack: 'Bu iş günündə məkanın fasiləsiz izlənməsi istifadə edilmir.', ptabs: ['Gün', 'Sorğular', 'İzahatlar', 'Bildirişlər'], rows: 3, push: 'Kadrlar izah etməyi xahiş edir', lateOn: '10 dekabr gecikmə: 35 dəq', nowW: 'indi', expT: 'İzahatlar', body: 'Nə baş verdiyini yazın.', send: 'İzahatı göndər', written: 'Göndərilənlər', sentN: 'İzahat göndərildi.', stA: 'Göndərilib, kadrların qərarı gözlənilir', stOk: 'Qəbul edilib', old: [['24 noyabr gecikmə: 15 dəq', 'Avtobus gecikdi.'], ['6 noyabr işə gəlməmisiniz', 'Həkim qəbulunda idim.']], reason: 'Uşağı bağçaya apardım, yolda tıxac idi.', steps: ['Gəliş', 'Gecikmə', 'İzahat', 'Qərar', 'Tabel'], label: 'Canlı nümunə: kadrların «Bu gün» ekranı və əməkdaşın telefonunda LeadDrive Time tətbiqi' },
  ru: { tabs: ['Сегодня', 'Табель', 'Сотрудники', 'Объяснительные', 'Отчёты', 'Настройки'], kpi: ['Пришли', 'Опоздали', 'Не пришли', 'Не отметили уход'], kpiS: [`из ${EXPECTED}`, 'Кто и на сколько', 'без причины · по заявке: 2', 'Показать дни'], now: 'Сейчас', auto: 'Блок обновляется сам раз в минуту.', cols: ['На работе', 'На перерыве', 'Ушли', 'Ещё не пришли'], more: 'ещё', priv: 'Без биометрии: ни лица, ни отпечатков пальцев. В перерыве видно только время — где сотрудник, не записывается.', att: 'Нужно ваше внимание', ask: 'Запросить объяснительную (1)', late: (m: number, at: string) => `Опоздание ${m} мин · приход в ${at}`, absent: 'Нет отметки прихода, причины нет', st: { no: 'не запрошено', wait: 'ждём ответа · с ', ans: 'ответил(а) · прочитать', ok: 'объяснительная принята' }, ansOf: `Ответ ${WHO}:`, ansAt: 'Ответ пришёл в 09:38', accept: 'Принять', decline: 'Не принять', moreAtt: 'Ещё в табеле:', quiet: (n: number) => `Остальные ${n} — без вопросов`, sheetT: 'Табель за декабрь', legend: ['Рабочий день', 'День продолжается', 'Выходной', 'Ежегодный отпуск', 'Больничный'], emp: 'Сотрудник', days: 'Дни', hours: 'Часы', dayOf: '10 декабря', planFact: 'План и факт', plan: 'По графику', fact: 'Факт', going: 'день идёт', lateL: 'Опоздание', lateV: '35 мин', dayT: 'День', date: 'чт, 10 дек.', idle: 'День ещё не начат', run: 'День идёт', since: 'Начало рабочего дня', start: 'Начать день', pause: 'Перерыв', finish: 'Завершить день', hist: 'Последние отметки', from: 'С этого телефона', mIn: 'Начало работы', mOut: 'Окончание работы', recv: 'Получено сервером', yest: '9 дек.', yest2: '8 дек.', noTrack: 'Непрерывное отслеживание места в этом рабочем дне не используется.', ptabs: ['День', 'Заявки', 'Ответы', 'Входящие'], rows: 2, push: 'Кадры просят объяснить', lateOn: 'Опоздание 10 декабря: на 35 мин', nowW: 'сейчас', expT: 'Объяснительные', body: 'Напишите, что случилось.', send: 'Отправить объяснительную', written: 'Отправленные', sentN: 'Объяснительная отправлена.', stA: 'Отправлено, ждёт решения кадров', stOk: 'Принята', old: [['Опоздание 24 ноября: на 15 мин', 'Автобус опоздал.'], ['Не пришли 6 ноября', 'Был у врача.']], reason: 'Отвозил ребёнка в сад, попал в пробку.', steps: ['Приход', 'Опоздание', 'Объяснение', 'Решение', 'Табель'], label: 'Живой пример: экран кадровика «Сегодня» и приложение LeadDrive Time на телефоне сотрудника' },
  en: { tabs: ['Today', 'Timesheet', 'Employees', 'Explanations', 'Reports', 'Settings'], kpi: ['Came to work', 'Late', 'Did not come', 'No finish mark'], kpiS: [`of ${EXPECTED}`, 'Who and by how much', 'no reason · on leave: 2', 'Show the days'], now: 'Now', auto: 'The block refreshes itself every minute.', cols: ['At work', 'On a break', 'Gone', 'Not in yet'], more: 'more:', priv: 'No biometrics: no face, no fingerprints. A break shows only its time — where the employee is, is not recorded.', att: 'Needs your attention', ask: 'Ask for an explanation (1)', late: (m: number, at: string) => `Late ${m} min · came at ${at}`, absent: 'No start mark and no reason', st: { no: 'not asked', wait: 'waiting since ', ans: 'answered · read', ok: 'explanation accepted' }, ansOf: `${WHO}'s answer:`, ansAt: 'The answer came at 09:38', accept: 'Accept', decline: 'Do not accept', moreAtt: 'More in the timesheet:', quiet: (n: number) => `Everyone else (${n}) — no questions`, sheetT: 'Timesheet for December', legend: ['Worked day', 'Day in progress', 'Day off', 'Annual leave', 'Sick leave'], emp: 'Employee', days: 'Days', hours: 'Hours', dayOf: '10 December', planFact: 'Plan and actual', plan: 'Schedule', fact: 'Actual', going: 'the day is on', lateL: 'Late', lateV: '35 min', dayT: 'Day', date: 'Thu, 10 Dec', idle: 'Day not started', run: 'Day in progress', since: 'Working day started', start: 'Start day', pause: 'Take a break', finish: 'Finish day', hist: 'Latest marks', from: 'From this phone', mIn: 'Work started', mOut: 'Work finished', recv: 'Received by server', yest: '9 Dec', yest2: '8 Dec', noTrack: 'This workday does not use continuous location tracking.', ptabs: ['Day', 'Requests', 'Replies', 'Inbox'], rows: 3, push: 'HR asks you to explain', lateOn: 'Late on 10 December: 35 min', nowW: 'now', expT: 'Explanations', body: 'Write what happened.', send: 'Send the explanation', written: 'Sent', sentN: 'Explanation sent.', stA: 'Sent, waiting for HR', stOk: 'Accepted', old: [['Late on 24 November: 15 min', 'The bus was late.'], ['Did not come on 6 November', 'I was at the doctor’s.']], reason: 'Took my child to kindergarten, got stuck in traffic.', steps: ['Check-in', 'Late', 'Explanation', 'Decision', 'Timesheet'], label: 'Live sample: the HR «Today» screen and the LeadDrive Time app on the employee’s phone' },
} as const;

const TOTAL = 23600;
const STILL = 16400;
// The moments of the story, ms into the loop.
const A = { start: 1300, hr: 1750, row: 2300, asked: 4700, push: 5000, open: 6700, type0: 7300, type1: 9900, sent: 10800, ans: 11300, opened: 12900, done: 15300, phOk: 15750, sheet: 17600 };
const press = (t: number, at: number) => (t > at - 300 && t < at ? 'press' : '');

const ICON: ReactNode[] = [
  <><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.8h11M5.5 2v3M10.5 2v3" /></>,
  <><path d="M4 2.5h5.2l2.8 2.8v8.2H4z" /><path d="M6.2 8h3.6M6.2 10.5h3.6" /></>,
  <path d="M2.5 3.5h11v7.2H8l-3 2.3v-2.3H2.5z" />,
  <><path d="M4 11.2V7.6a4 4 0 018 0v3.6l1 1.4H3z" /><path d="M6.6 13.6a1.5 1.5 0 002.8 0" /></>,
];

/** A block that opens and closes with `k` (0…1) whatever its height. */
function Fold({ k, children }: { k: number; children: ReactNode }) {
  return <div className="tm-fold" style={{ gridTemplateRows: `${k.toFixed(3)}fr`, opacity: Math.min(1, k * 1.4) }} aria-hidden={k < 0.5}><div>{children}</div></div>;
}

export function TimeScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const L = LETTER[lang];

  const started = t >= A.start;
  const arrived = t >= A.hr;
  const kMove = ease(span(t, A.hr, A.hr + 550));
  const kRow = ease(span(t, A.row, A.row + 500));
  const askable = t >= A.row + 250 && t < A.asked;
  const asked = t >= A.asked;
  const answered = t >= A.ans;
  const accepted = t >= A.done;
  const kAns = ease(span(t, A.opened, A.opened + 400)) * (1 - ease(span(t, A.done, A.done + 400)));
  const sheet = t >= A.sheet;
  const hidden = Math.round(kRow) + (kAns > 0.5 ? 2 : 0);
  const clock = t < 4000 ? '09:35' : t < 8200 ? '09:36' : t < A.sent ? '09:37' : t < A.done ? '09:38' : '09:39';
  const st: keyof typeof c.st = accepted ? 'ok' : answered ? 'ans' : asked ? 'wait' : 'no';
  const kpi = [18 + +arrived, 2 + +arrived, 1, 1];
  const step = t < A.hr ? 0 : t < A.asked ? 1 : t < A.ans ? 2 : t < A.sheet ? 3 : 4;

  // Phone.
  const pane = t < A.open ? 'day' : 'exp';
  const pushOn = t >= A.push && t < A.open;
  const typed = c.reason.slice(0, Math.round(span(t, A.type0, A.type1) * c.reason.length));
  const kSent = ease(span(t, A.sent, A.sent + 450));
  const phOk = t >= A.phOk;

  const marks = [...(started ? [[c.mIn, '09:35', ''] as const] : []), [c.mOut, '18:04', c.yest] as const, [c.mIn, '08:57', c.yest] as const, [c.mOut, '18:10', c.yest2] as const].slice(0, c.rows);
  const row = (n: string, sub: string, s: keyof typeof c.st, at = '', mine = false) => (
    <div className="tm-row" key={n}>
      {mine && !asked && <i className="tm-cb" />}
      <div><b>{n}</b><span>{sub}</span></div>
      <em className={`tm-st ${s} ${mine && s === 'ans' ? press(t, A.opened) : ''} ${mine && ((answered && t < A.ans + 1200) || (accepted && t < A.done + 1200)) ? 'ping' : ''}`}>{c.st[s]}{s === 'wait' ? at : ''}</em>
    </div>
  );

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="tm" role="img" aria-label={c.label}>
        <div className="tm-win">
          <div className="tm-tabs">{c.tabs.map((x, i) => <span key={x} className={`${i === (sheet ? 1 : 0) ? 'on' : ''} ${i === 1 ? press(t, A.sheet) : ''}`}>{x}</span>)}</div>

          <div className={`tm-view ${sheet ? '' : 'on'}`}>
            <div className="tm-kgap" />
            <div className="tm-now">
              <div className="tm-nh"><b>{c.now} · {clock}</b><span>{c.auto}</span></div>
              <div className="tm-cols">
                <div className="tm-col"><b className="g">{c.cols[0]} <i>{16 + +arrived}</i></b>
                  <Fold k={kMove}><div className={`tm-nm ${t < A.hr + 2600 ? 'new' : ''}`}>{WHO} <em>09:35</em></div></Fold>
                  {WORKING.slice(0, 2).map(([n, at]) => <div key={n} className="tm-nm">{n} <em>{at}</em></div>)}
                  <Fold k={1 - kMove}><div className="tm-nm">{WORKING[2][0]} <em>{WORKING[2][1]}</em></div></Fold>
                  <div className="tm-more">{c.more} {13 + +arrived}</div>
                </div>
                <div className="tm-col"><b className="a">{c.cols[1]} <i>1</i></b><div className="tm-nm">Orxan V. <em>09:28</em></div></div>
                <div className="tm-col"><b className="n">{c.cols[2]} <i>1</i></b><div className="tm-nm">Sabir M. <em>08:00</em></div></div>
                <div className="tm-col"><b className="r">{c.cols[3]} <i>{4 - +arrived}</i></b>
                  <Fold k={1 - kMove}><div className="tm-nm">{WHO}</div></Fold>
                  {NOT_YET.map((n) => <div key={n} className="tm-nm">{n}</div>)}
                </div>
              </div>
              <div className="tm-priv">{c.priv}</div>
            </div>
            <div className="tm-att">
              <div className="tm-ah"><b>{c.att}</b><i>{3 + Math.round(kRow)}</i><span className={`tm-ask ${askable ? '' : 'off'} ${press(t, A.asked)}`}>{c.ask}</span></div>
              <div className="tm-list">
                <Fold k={kRow}>{row(WHO, c.late(35, '09:35'), st, '09:36', true)}</Fold>
                <Fold k={kAns}>
                  <div className="tm-ans">
                    <p><span>{c.ansOf}</span> «{c.reason}»</p>
                    <div><span>{c.ansAt}</span><b className={`tm-acc ${press(t, A.done)}`}>{c.accept}</b><b className="tm-dec">{c.decline}</b></div>
                  </div>
                </Fold>
                {row('Rauf Q.', c.late(12, '09:12'), 'wait', '09:20')}
                {row('Zaur N.', c.late(25, '09:25'), 'ok')}
                {row('Samir T.', c.absent, 'wait', '09:31')}
              </div>
              <div className="tm-af">{hidden > 0 && <>{c.moreAtt} {hidden} · </>}{c.quiet(EXPECTED - 3 - Math.round(kRow))}</div>
            </div>
          </div>

          <div className={`tm-view tm-sheet ${sheet ? 'on' : ''}`}>
            <div className="tm-sh"><b>{c.sheetT}</b><span>Excel</span><span>PDF</span></div>
            <div className="tm-leg">{CODES.map((k, i) => <span key={k}><i className={k}>{L[k]}</i>{c.legend[i]}</span>)}</div>
            <div className="tm-grid">
              <div className="tm-gr h"><span>{c.emp}</span>{Array.from({ length: 10 }, (_, i) => <i key={i} className={i === 9 ? 'td' : ''}>{i + 1}</i>)}<em>{c.days}</em><em>{c.hours}</em></div>
              {SHEET.map((r) => (
                <div key={r.n} className={`tm-gr ${r.n === WHO ? 'me' : ''}`}>
                  <span>{r.n}</span>
                  {r.d.split('').map((k, i) => <i key={i} className={`${k} ${i === 9 ? 'td' : ''} ${r.n === WHO && i === 9 && sheet ? 'pop' : ''}`}>{L[k as Code]}</i>)}
                  <em>{r.days}</em><em>{r.h}</em>
                </div>
              ))}
            </div>
            <div className="tm-day">
              <div><b>{WHO} · {c.dayOf}</b><span>{c.planFact}</span></div>
              <dl><dt>{c.plan}</dt><dd>09:00–18:00</dd><dt>{c.fact}</dt><dd>09:35 · {c.going}</dd><dt>{c.lateL}</dt><dd>{c.lateV} · <u>{c.st.ok}</u></dd></dl>
            </div>
          </div>
        </div>

        <div className={`tm-kpi ${sheet ? 'off' : ''}`}>
          {c.kpi.map((x, i) => (
            <div key={x} className={`k${i} ${i < 2 && arrived && t < A.hr + 1500 ? 'flash' : ''}`}>
              <span>{x}</span><b>{kpi[i]}</b><em>{c.kpiS[i]}</em><i style={{ width: `${(kpi[i] / EXPECTED) * 100}%` }} />
            </div>
          ))}
        </div>

        <div className="tm-ph"><div className="tm-scr">
          <div className="tm-sb"><span>{clock}</span><span>▲ ▮▮▮ 78%</span></div>
          <div className={`tm-pane ${pane === 'day' ? 'on' : ''}`}>
            <div className="tm-pb">LeadDrive Time</div>
            <div className="tm-pt"><b>{c.dayT}</b><span>{WHO} · {c.date}</span></div>
            <div className="tm-card">
              <div className={`tm-state ${started ? '' : 'idle'}`}>{started ? c.run : c.idle}</div>
              {started ? (
                <><div className="tm-since">{c.since} · 09:35</div><div className="tm-acts"><span className="tm-b sec">{c.pause}</span><span className="tm-b">{c.finish}</span></div></>
              ) : (
                <div className="tm-acts"><span className={`tm-b ${press(t, A.start)}`}>{c.start}</span></div>
              )}
            </div>
            <div className="tm-card tm-hist">
              <div className="tm-hh"><b>{c.hist}</b><span>{c.from}</span></div>
              {marks.map(([n, at, day]) => <div key={n + at} className={`tm-mk ${!day && t < A.start + 2500 ? 'new' : ''}`}><b>{n}</b><em>{at}</em><span>{day && <u>{day} · </u>}{c.recv}</span></div>)}
            </div>
            <div className="tm-hint">{c.noTrack}</div>
          </div>
          <div className={`tm-pane tm-exp ${pane === 'exp' ? 'on' : ''}`}>
            <div className="tm-pb">LeadDrive Time</div>
            <div className="tm-pt"><b>{c.expT}</b></div>
            <Fold k={1 - kSent}>
              <div className="tm-card tm-q">
                <span className="tm-badge">{c.push}</span>
                <b>{c.lateOn}</b>
                <p>{c.body}</p>
                <div className={`tm-ta ${typed.length < c.reason.length ? 'act' : ''}`}>{typed}<i /></div>
                <span className={`tm-b ${press(t, A.sent)}`}>{c.send}</span>
              </div>
            </Fold>
            <Fold k={kSent}><div className="tm-note">{c.sentN}</div></Fold>
            <div className="tm-wt">{c.written}</div>
            <Fold k={kSent}>
              <div className="tm-card tm-w"><b>{c.lateOn}</b><p>«{c.reason}»</p><em className={phOk ? 'ok' : 'wait'}>{phOk ? c.stOk : c.stA}</em></div>
            </Fold>
            {c.old.map(([d, a], i) => <Fold key={d} k={i ? kSent : 1}><div className="tm-card tm-w"><b>{d}</b><p>«{a}» · <em className="ok">{c.stOk}</em></p></div></Fold>)}
          </div>
          <div className={`tm-push ${pushOn ? 'on' : ''} ${press(t, A.open)}`} aria-hidden={!pushOn}>
            <i>LT</i><div><span>LeadDrive Time · {c.nowW}</span><b>{c.push}</b><p>{c.lateOn}</p></div>
          </div>
          <div className="tm-tb">{c.ptabs.map((x, i) => (
            <span key={x} className={(pane === 'day' ? 0 : 2) === i ? 'on' : ''}>
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{ICON[i]}</svg>
              {x}{i === 2 && t >= A.push && t < A.sent && <u />}
            </span>
          ))}</div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
