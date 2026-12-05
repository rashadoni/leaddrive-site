'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Tasks, live: the manager's board in its list view («Siyahı») next to the assignee's phone (the CRM as an
 * installed web app). The manager creates a task; the phone gets the bell and the task shows up in «Mənim
 * işlərim»; the assignee takes it to work, ticks the subtasks, runs the timer, mentions the manager and sends
 * it to review; the manager closes it, and the board's reports recount. Every frame is a function of `t`.
 * People, companies and numbers are invented.
 */
const KEY = 'SL2612-047';
const HERO = 'Nazrin Ə.';
const BOSS = 'Kamran H.';
type Pr = 'hi' | 'mid' | 'lo';
/** Rows already on the board: status group, priority, assignee, overdue. Titles and dates come per language. */
const ROWS: { g: number; p: Pr; who: string; late?: boolean }[] = [
  { g: 0, p: 'hi', who: BOSS }, { g: 0, p: 'mid', who: 'Aysel M.' }, { g: 0, p: 'lo', who: 'Leyla S.', late: true },
  { g: 1, p: 'hi', who: 'Aysel M.' }, { g: 1, p: 'mid', who: HERO }, { g: 1, p: 'mid', who: 'Leyla S.' },
  { g: 2, p: 'mid', who: 'Leyla S.' }, { g: 2, p: 'lo', who: BOSS },
];
/** «Work done by person» this week before the task closes: tasks and subtasks. The sums are the tiles (12 + 19). */
const DONE: [string, number, number][] = [['Aysel M.', 4, 7], ['Leyla S.', 4, 6], [HERO, 2, 3], [BOSS, 2, 3]];
const AV: Record<string, string> = { [BOSS]: 'k', 'Aysel M.': 'a', 'Leyla S.': 'l', [HERO]: 'n' };
const ini = (n: string) => n.split(' ').map((w) => w[0]).join('');

const T = {
  az: { board: 'Satış', tabs: ['Siyahı', 'Lövhə', 'Təqvim', 'Qeydlər', 'Üzvlər', 'Hesabatlar'], newTask: 'Yeni Tapşırıq', groups: ['Ediləcək', 'İcrada', 'Baxışda', 'Tamamlandı'], pr: { hi: 'Yüksək', mid: 'Orta', lo: 'Aşağı' }, hero: 'Təklif hazırla — «Sahil Otel»', heroDue: 'bu gün 17:00', titles: ['Zəng et: «Kaspi Tikinti»', 'Müqavilə layihəsi — «Nur Mebel»', 'Qiymət siyahısını yenilə', 'Təqdimat — «Kaspi Tikinti»', 'Hesab-faktura göndər', 'Müştəri sorğusu — «Nur Mebel»', 'Aylıq satış hesabatı', 'Endirim şərtləri — «Nur Mebel»'], dues: ['bu gün 16:00', 'sabah', '8 dek', 'bu gün 18:00', 'sabah', '12 dek', 'bu gün', 'sabah'], dName: 'Başlıq', dWho: 'Təyin olunan', dDue: 'Son tarix', dPr: 'Prioritet', dType: 'Tip', dTypeV: 'Tapşırıq', noDate: 'Tarix yoxdur', cancel: 'Ləğv et', create: 'Yarat', mention: `${HERO} sizi qeyd etdi:`, at: '@Kamran', msg: ' təklif hazırdır', kpi: ['İşdə', 'Bu həftə görülən iş', 'Bu həftə bağlandı', 'Gecikmiş'], kpiS: ['indi açıq', '', 'tamamlanma tarixinə görə', 'açıq, vaxtı keçib'], units: (a: number, b: number) => `${a} tapşırıq + ${b} alt tapşırıq`, who: 'Kim nə qədər gördü', legend: ['tapşırıq', 'alt tapşırıq'], wip: 'İşdə olan tapşırıqlar', wipS: 'sütunlara görə açıq tapşırıqlar', now: 'indi', push: 'Sizə tapşırıq təyin olundu', mine: 'Mənim işlərim', open: (n: number) => `${n} açıq`, views: ['Siyahı', 'Təqvim'], all: 'Bütün lövhələr', mg: ['Bu gün', 'Sabah', 'Bu həftə', 'Sonra'], items: [['Zəng: «Nur Mebel»', 'Dəstək · 15:00'], ['Aktı imzaya göndər', 'Maliyyə · 18:00'], ['Hesab-faktura göndər', 'Satış'], ['Ödəniş qrafikini razılaşdır', 'Maliyyə · 12 dek'], ['Sərgi stendini sifariş et', 'Marketinq · 13 dek'], ['Rüblük planı yenilə', 'Marketinq · 21 dek']], heroMeta: 'Satış · 17:00', status: 'Status', due: 'Son tarix', prio: 'Prioritet', subs: 'Alt tapşırıqlar', sub: ['Qiymətləri hesabla', 'Təklifi PDF-ə çevir', 'Rəhbərlə razılaşdır'], timer: 'Taymer', stop: 'Dayandır', spent: '1,4 saat sərf olunub', made: `${BOSS} tapşırığı yaratdı`, moved: (n: string, to: string) => `${n} statusu dəyişdi: ${to}`, ph: 'Mesaj yazın… @ ilə kimisə çağırın', send: 'Göndər', steps: ['Tapşırıq', 'Bildiriş', 'İcra', 'Baxış', 'Hesabat'], label: 'Tapşırıqlar canlı: rəhbər lövhədə tapşırıq yaradır, icraçının telefonuna bildiriş gəlir, o tapşırığı icraya götürür, alt tapşırıqları bağlayır, rəhbəri qeyd edib baxışa göndərir, rəhbər tapşırığı tamamlayır və lövhənin hesabatları yenilənir.' },
  ru: { board: 'Продажи', tabs: ['Список', 'Доска', 'Календарь', 'Заметки', 'Участники', 'Отчёты'], newTask: 'Новая задача', groups: ['К выполнению', 'В работе', 'На проверке', 'Выполнено'], pr: { hi: 'Высокий', mid: 'Средний', lo: 'Низкий' }, hero: 'Подготовить КП — «Sahil Otel»', heroDue: 'сегодня 17:00', titles: ['Позвонить: «Kaspi Tikinti»', 'Договор для «Nur Mebel»', 'Обновить прайс-лист', 'Презентация — «Kaspi Tikinti»', 'Отправить счёт-фактуру', 'Запрос клиента — «Nur Mebel»', 'Отчёт по продажам за месяц', 'Условия скидки — «Nur Mebel»'], dues: ['сегодня 16:00', 'завтра', '8 дек.', 'сегодня 18:00', 'завтра', '12 дек.', 'сегодня', 'завтра'], dName: 'Заголовок', dWho: 'Исполнитель', dDue: 'Срок', dPr: 'Приоритет', dType: 'Тип', dTypeV: 'Задача', noDate: 'Без даты', cancel: 'Отмена', create: 'Создать', mention: `${HERO} упомянула вас:`, at: '@Kamran', msg: ' КП готово', kpi: ['В работе', 'Сделано за неделю', 'Закрыто за неделю', 'Просрочено'], kpiS: ['открыто сейчас', '', 'по дате завершения', 'открыто, дедлайн прошёл'], units: (a: number, b: number) => `задач ${a} + подзадач ${b}`, who: 'Кто сколько сделал', legend: ['задачи', 'подзадачи'], wip: 'Задачи в работе', wipS: 'открытые задачи по колонкам', now: 'сейчас', push: 'Вам назначена задача', mine: 'Мои задачи', open: (n: number) => `Открыто: ${n}`, views: ['Список', 'Календарь'], all: 'Все доски', mg: ['Сегодня', 'Завтра', 'На этой неделе', 'Позже'], items: [['Звонок: «Nur Mebel»', 'Поддержка · 15:00'], ['Отправить акт на подпись', 'Финансы · 18:00'], ['Отправить счёт-фактуру', 'Продажи'], ['Согласовать график оплат', 'Финансы · 12 дек.'], ['Стенд для выставки', 'Маркетинг · 13 дек.'], ['Обновить план на квартал', 'Маркетинг · 21 дек.']], heroMeta: 'Продажи · 17:00', status: 'Статус', due: 'Срок', prio: 'Приоритет', subs: 'Подзадачи', sub: ['Посчитать цены', 'Собрать КП в PDF', 'Согласовать скидку'], timer: 'Таймер', stop: 'Стоп', spent: '1,4 ч потрачено', made: `${BOSS} создал(а) задачу`, moved: (n: string, to: string) => `${n} сменил(а) статус: ${to}`, ph: 'Сообщение… @ — упомянуть', send: 'Отправить', steps: ['Задача', 'Уведомление', 'Работа', 'Проверка', 'Отчёт'], label: 'Задачи вживую: руководитель создаёт задачу на доске, исполнителю на телефон приходит уведомление, он берёт задачу в работу, закрывает подзадачи, упоминает руководителя и отправляет на проверку, руководитель завершает задачу, и отчёты доски пересчитываются.' },
  en: { board: 'Sales', tabs: ['List', 'Board', 'Calendar', 'Notes', 'Members', 'Reports'], newTask: 'New Task', groups: ['To do', 'In progress', 'In review', 'Done'], pr: { hi: 'High', mid: 'Medium', lo: 'Low' }, hero: 'Prepare the offer — «Sahil Otel»', heroDue: 'today 17:00', titles: ['Call: «Kaspi Tikinti»', 'Draft contract — «Nur Mebel»', 'Update the price list', 'Presentation — «Kaspi Tikinti»', 'Send the invoice', 'Client request — «Nur Mebel»', 'Monthly sales report', 'Discount terms — «Nur Mebel»'], dues: ['today 16:00', 'tomorrow', '8 Dec', 'today 18:00', 'tomorrow', '12 Dec', 'today', 'tomorrow'], dName: 'Title', dWho: 'Assignee', dDue: 'Due date', dPr: 'Priority', dType: 'Type', dTypeV: 'Task', noDate: 'No date', cancel: 'Cancel', create: 'Create', mention: `${HERO} mentioned you:`, at: '@Kamran', msg: ' the offer is ready', kpi: ['In progress', 'Work done this week', 'Closed this week', 'Overdue'], kpiS: ['open tasks now', '', 'by completion date', 'open & past due'], units: (a: number, b: number) => `${a} tasks + ${b} subtasks`, who: 'Work done by person', legend: ['tasks', 'subtasks'], wip: 'Work in progress', wipS: 'open tasks per column', now: 'now', push: 'A task was assigned to you', mine: 'My work', open: (n: number) => `${n} open`, views: ['List', 'Calendar'], all: 'All boards', mg: ['Today', 'Tomorrow', 'This week', 'Later'], items: [['Call: «Nur Mebel»', 'Support · 15:00'], ['Send the act for signing', 'Finance · 18:00'], ['Send the invoice', 'Sales'], ['Agree the payment schedule', 'Finance · 12 Dec'], ['Order the expo stand', 'Marketing · 13 Dec'], ['Update the quarter plan', 'Marketing · 21 Dec']], heroMeta: 'Sales · 17:00', status: 'Status', due: 'Due date', prio: 'Priority', subs: 'Subtasks', sub: ['Work out the prices', 'Put the offer into a PDF', 'Agree it with the head'], timer: 'Timer', stop: 'Stop', spent: '1.4 h spent', made: `${BOSS} created the task`, moved: (n: string, to: string) => `${n} changed the status: ${to}`, ph: 'Write a message… @ to mention', send: 'Send', steps: ['Task', 'Notice', 'Work', 'Review', 'Report'], label: 'Tasks, live: the manager creates a task on the board, the assignee’s phone gets the notice, she takes the task to work, closes the subtasks, mentions the manager and sends it to review, the manager completes it, and the board’s reports recount.' },
};

const TOTAL = 26000;
const STILL = 23600;
/** The moments of the loop, ms. */
const A = { btn: 1300, dlg: 1500, who: 3100, due: 3500, pr: 3900, create: 4700, push: 5200, open: 7200, prog: 8500, timer: 9200, s1: 10000, s2: 10900, s3: 11800, stop: 12700, type0: 13300, type1: 15000, send: 15600, toast: 15900, review: 16900, done: 18700, tab: 20300, tick: 21600 };
const press = (t: number, at: number) => (t > at - 300 && t < at ? 'press' : '');
const pad = (n: number) => String(n).padStart(2, '0');

const PR_ICON: Record<Pr, ReactNode> = { hi: <path d="M3 8.5 6 5l3 3.5" />, mid: <path d="M3 4.8h6M3 7.6h6" />, lo: <path d="M3 4.5 6 8l3-3.5" /> };
const Prio = ({ p, label }: { p: Pr; label: string }) => (
  <span className={`tk-pr ${p}`}><svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PR_ICON[p]}</svg>{label}</span>
);
const Av = ({ n }: { n: string }) => <i className={`tk-av ${AV[n]}`}>{ini(n)}</i>;
const BELL = <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M4 11.2V7.6a4 4 0 018 0v3.6l1 1.4H3z" /><path d="M6.6 13.6a1.5 1.5 0 002.8 0" /></svg>;

/** A block that opens and closes with `k` (0…1) whatever its height. */
function Fold({ k, children }: { k: number; children: ReactNode }) {
  return <div className="tk-fold" style={{ gridTemplateRows: `${k.toFixed(3)}fr`, opacity: Math.min(1, k * 1.4) }} aria-hidden={k < 0.5}><div>{children}</div></div>;
}

export function TasksScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  /* The board: the new task sits in one status group at a time and folds from one into the next. */
  const from = [A.create, A.prog + 250, A.review + 250];
  const till = [A.prog + 250, A.review + 250, A.done];
  const kG = from.map((a, g) => ease(span(t, a, a + 450)) * (1 - ease(span(t, till[g], till[g] + 350))));
  const fresh = from.map((a, g) => t >= a && t < Math.min(a + 1700, till[g]));
  const closed = t >= A.done;
  const count = [3, 3, 2].map((n, g) => n + (t >= from[g] && t < till[g] ? 1 : 0));
  const dlg = t >= A.dlg && t < A.create;
  const typedTitle = c.hero.slice(0, Math.round(span(t, A.dlg + 100, A.dlg + 1300) * c.hero.length));
  const toast = t >= A.toast && t < A.toast + 2600;
  const rep = t >= A.tab;
  const ticked = t >= A.tick;
  const grow = ease(span(t, A.tick, A.tick + 900));
  const kpi = [ticked ? 8 : 9, ticked ? 35 : 31, ticked ? 13 : 12, 1];
  const step = t < A.push ? 0 : t < A.prog ? 1 : t < A.type0 ? 2 : t < A.tab ? 3 : 4;
  const pop = (at: number) => (t >= at && t < at + 600 ? 'pop' : '');

  /* The assignee's phone. */
  const pane = t < A.open ? 'list' : 'task';
  const pushOn = t >= A.push && t < A.open;
  const kNew = ease(span(t, A.push + 300, A.push + 750));
  const pS = t < A.prog ? 0 : t < A.review ? 1 : t < A.done + 300 ? 2 : 3;
  const subsDone = +(t >= A.s1) + +(t >= A.s2) + +(t >= A.s3);
  const running = t >= A.timer && t < A.stop;
  const sec = Math.floor(84 * 60 * span(t, A.timer, A.stop));
  const typed = (c.at + c.msg).slice(0, t < A.send ? Math.round(span(t, A.type0, A.type1) * (c.at + c.msg).length) : 0);
  const kMsg = ease(span(t, A.send, A.send + 400));
  const mins = 11 * 60 + 5 + Math.round(sec / 60) + (t >= A.send ? 3 : 0) + (t >= A.done ? 9 : 0);
  const event = pS === 0 ? c.made : c.moved(pS === 3 ? BOSS : HERO, c.groups[pS]);
  const mention = (s: string) => <><u>{s.slice(0, c.at.length)}</u>{s.slice(c.at.length)}</>;

  const row = (title: string, due: string, p: Pr, who: string, late = false, mine = false) => (
    <div className={`tk-row ${mine && fresh.some(Boolean) ? 'new' : ''}`} key={title}>
      <i className={`tk-box ${mine ? press(t, A.done) : ''}`} />
      <b>{title}</b>
      <span className={`tk-due ${late ? 'late' : ''}`}>{due}</span>
      <Prio p={p} label={c.pr[p]} />
      <Av n={who} />
    </div>
  );
  const item = ([title, meta]: string[], mine = false) => (
    <div className={`tk-it ${mine ? 'new' : ''} ${mine ? press(t, A.open) : ''}`} key={title}><i /><div><b>{title}</b><span>{meta}</span></div></div>
  );

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="tk" role="img" aria-label={c.label}>
        <div className="tk-win">
          <div className="tk-top">
            <b>{c.board}</b><span className="tk-chip">SL</span>
            <span className={`tk-bell ${t >= A.toast && !closed ? 'on' : ''}`}>{BELL}<u /></span>
            <span className={`tk-btn ${press(t, A.btn)}`}>+ {c.newTask}</span>
          </div>
          <div className="tk-tabs">{c.tabs.map((x, i) => <span key={x} className={`${i === (rep ? 5 : 0) ? 'on' : ''} ${i === 5 ? press(t, A.tab) : ''}`}>{x}</span>)}</div>

          <div className={`tk-view ${rep ? '' : 'on'}`}>
            {[0, 1, 2].map((g) => (
              <div className="tk-g" key={g}>
                <div className="tk-gh"><s /><i className={`d${g}`} /><b>{c.groups[g]}</b><em className={fresh[g] ? 'flash' : ''}>{count[g]}</em></div>
                <Fold k={kG[g]}>{row(c.hero, c.heroDue, 'hi', HERO, false, true)}</Fold>
                {ROWS.map((r, i) => r.g === g && row(c.titles[i], c.dues[i], r.p, r.who, r.late))}
              </div>
            ))}
            <div className="tk-g"><div className="tk-gh shut"><s /><i className="d3" /><b>{c.groups[3]}</b><em className={closed && t < A.done + 1700 ? 'flash' : ''}>{46 + +closed}</em></div></div>
          </div>

          <div className={`tk-view tk-rep ${rep ? 'on' : ''}`}>
            <div className="tk-kpi">
              {c.kpi.map((x, i) => (
                <div key={x} className={`k${i} ${i < 3 && ticked && t < A.tick + 1600 ? 'flash' : ''}`}><span>{x}</span><b>{kpi[i]}</b><em>{i === 1 ? c.units(ticked ? 13 : 12, ticked ? 22 : 19) : c.kpiS[i]}</em></div>
              ))}
            </div>
            <div className="tk-card">
              <div className="tk-ch"><b>{c.who}</b><span><i className="t" />{c.legend[0]}<i className="s" />{c.legend[1]}</span></div>
              {DONE.map(([n, a, b]) => {
                const [x, y] = n === HERO ? [a + grow, b + 3 * grow] : [a, b];
                return <div key={n} className={`tk-bar ${n === HERO ? 'me' : ''}`}><span><Av n={n} />{n}</span><div><i className="t" style={{ width: `${(x / 12) * 100}%` }} /><i className="s" style={{ width: `${(y / 12) * 100}%` }} /></div><em>{Math.round(x + y)}</em></div>;
              })}
            </div>
            <div className="tk-card">
              <div className="tk-ch"><b>{c.wip}</b><span>{c.wipS}</span></div>
              {[3, 3, 2].map((n, g) => <div key={g} className="tk-bar"><span><i className={`d${g}`} />{c.groups[g]}</span><div><i className={`d${g}`} style={{ width: `${(n / 4) * 100}%` }} /></div><em>{n}</em></div>)}
            </div>
          </div>

          <div className={`tk-dim ${dlg ? 'on' : ''}`} aria-hidden={!dlg}>
            <div className="tk-dlg">
              <b>{c.newTask}</b>
              <em>{c.dName}</em>
              <div className="tk-in act">{typedTitle}<i /></div>
              <div className="tk-f2">
                <div><em>{c.dWho}</em><div className={`tk-in ${pop(A.who)}`}><Av n={t >= A.who ? HERO : BOSS} />{t >= A.who ? HERO : BOSS}</div></div>
                <div><em>{c.dDue}</em><div className={`tk-in ${pop(A.due)}`}>{t >= A.due ? c.heroDue : c.noDate}</div></div>
                <div><em>{c.dPr}</em><div className={`tk-in ${pop(A.pr)}`}><Prio p={t >= A.pr ? 'hi' : 'mid'} label={c.pr[t >= A.pr ? 'hi' : 'mid']} /></div></div>
                <div><em>{c.dType}</em><div className="tk-in">{c.dTypeV}</div></div>
              </div>
              <div className="tk-da"><span className="tk-btn sec">{c.cancel}</span><span className={`tk-btn ${press(t, A.create)}`}>{c.create}</span></div>
            </div>
          </div>
          <div className={`tk-toast ${toast ? 'on' : ''}`} aria-hidden={!toast}><Av n={HERO} /><div><b>{c.mention} <span>{c.hero}</span></b><p>{mention(c.at + c.msg)}</p></div></div>
        </div>

        <div className="tk-ph"><div className="tk-scr">
          <div className="tk-sb"><span>{pad(Math.floor(mins / 60))}:{pad(mins % 60)}</span><span>▲ ▮▮▮ 82%</span></div>
          <div className="tk-ab"><i>LD</i><b>LeadDrive CRM</b><span className={`tk-bell ${t >= A.push && t < A.open ? 'on' : ''}`}>{BELL}<u /></span></div>
          <div className={`tk-pane ${pane === 'list' ? 'on' : ''}`}>
            <div className="tk-pt"><b>{c.mine}</b><span>{c.open(6 + Math.round(kNew))}</span></div>
            <div className="tk-sw"><span className="on">{c.views[0]}</span><span>{c.views[1]}</span><em>{c.all}</em></div>
            {[[0, 2], [2, 3], [3, 5], [5, 6]].map(([a, b], g) => {
              const body = <><div className="tk-mg"><b>{c.mg[g]}</b><em>{b - a + (g === 0 ? Math.round(kNew) : 0)}</em></div>{g === 0 && <Fold k={kNew}>{item([c.hero, c.heroMeta], true)}</Fold>}{c.items.slice(a, b).map((x) => item(x))}</>;
              return g === 3 ? <Fold key={g} k={1 - kNew}>{body}</Fold> : <div key={g}>{body}</div>;
            })}
          </div>
          <div className={`tk-pane tk-task ${pane === 'task' ? 'on' : ''}`}>
            <div className="tk-back">‹ {c.mine}<span>{KEY}</span></div>
            <b className="tk-tt">{c.hero}</b>
            <dl className="tk-dl">
              <dt>{c.status}</dt><dd><span className={`tk-st d${pS} ${press(t, A.prog)} ${press(t, A.review)}`}><i className={`d${pS}`} />{c.groups[pS]}</span></dd>
              <dt>{c.due}</dt><dd>{c.heroDue}</dd>
              <dt>{c.prio}</dt><dd><Prio p="hi" label={c.pr.hi} /></dd>
            </dl>
            <div className="tk-subs">
              <div className="tk-sh"><b>{c.subs}</b><em>{subsDone}/3</em><span><i style={{ width: `${(subsDone / 3) * 100}%` }} /></span></div>
              {c.sub.map((x, i) => <div key={x} className={`tk-s ${i < subsDone ? 'ok' : ''} ${press(t, [A.s1, A.s2, A.s3][i])}`}><i />{x}</div>)}
            </div>
            <div className="tk-tm">
              <span className={`tk-btn sec ${press(t, A.timer)} ${press(t, A.stop)}`}>{running ? c.stop : c.timer}</span>
              <em className={running ? 'run' : ''}>{t >= A.stop ? c.spent : `${pad(Math.floor(sec / 3600))}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`}</em>
            </div>
            <div className="tk-ev">{event}</div>
            <Fold k={kMsg}><div className="tk-msg"><Av n={HERO} /><p>{mention(c.at + c.msg)}</p></div></Fold>
            <div className="tk-cmp"><div className={`tk-in ${typed ? 'act' : 'ph'}`}>{typed ? <>{mention(typed)}<i /></> : c.ph}</div><span className={`tk-btn ${press(t, A.send)}`}>{c.send}</span></div>
          </div>
          <div className={`tk-push ${pushOn ? 'on' : ''} ${press(t, A.open)}`} aria-hidden={!pushOn}>
            <i>LD</i><div><span>LeadDrive CRM · {c.now}</span><b>{c.push}</b><p>{c.hero}</p></div>
          </div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
