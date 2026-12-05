'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { span, useSceneClock } from './useSceneClock';

/**
 * AI in the CRM, live: the manager asks by voice «Nəyi buraxdım?», the assistant reads the CRM
 * (read-only, under the manager's own session) and answers with the night's figures — the shape of
 * get_missed_summary: calls and chats the AI handled, how many qualified, meetings booked, who asked
 * for this person. The tiles light up as each figure is said. Then a night call's insight (summary,
 * topics, mood, tasks from the conversation), the tasks go to people only after the manager confirms
 * (review mode; the voice itself never writes), and Da Vinci flags a deal going cold with its evidence;
 * the employee confirms the suggested step and the deal card shows it. Names and figures are made up.
 */

const TOTAL = 29000;
const STILL = 24000;
const STEP_AT = [0, 3600, 11800, 15600, 18300];
const SAY = [3600, 5800, 7700, 9300, 11400];
const TILE_N = [9, 17, 3, 2];
const PEOPLE: [string, string][] = [['Aysel K.', '#7a5bd6'], ['Murad Ə.', '#2f6fd6'], ['Elvin R.', '#1d7a55']];
const NIGHT: [string, string, string, number][] = [['Rauf H.', '22:14', '4:36', 1], ['Nigar S.', '23:02', '2:10', 1], ['Kamran Ə.', '07:40', '3:05', 0], ['+994 50 *** ** 41', '08:12', '0:48', 2], ['Səbinə H.', '08:31', '1:52', 0], ['Leyla M.', '08:47', '1:15', 0]];
const DEALS: [string, string][] = [['«Kaspi Logistika»', '18 400 AZN'], ['«Nur Market»', '2 400 AZN'], ['«Dəniz Otel»', '9 750 AZN']];

const T = {
  az: {
    day: 'Bu gün · Cümə, 5 dekabr', me: 'Elvin R. · menecer', away: 'Siz yoxkən AI cavab verdi · dünən 18:00 – 09:00',
    tiles: [['Zəng', '2-si sizi gözləyir'], ['Yazışma', '5-i lid oldu'], ['Görüş', 'WhatsApp-da yazıldı'], ['Sizi soruşdu', 'Rauf H., Nigar S.']],
    hist: [['Bu gün görüşlərim?', 'Bu gün 3 görüş var: ilki 11:00-da, «Dəniz Otel».'], ['Gecikən ödəniş var?', 'Bir hesab: «Nur Market», 2 400 AZN, 6 gün gecikir.']], busy: ['Müqavilə · Dəniz Otel', 'Göndəriş · Nur Market', 'Zəng · Səbinə H.'],
    vt: 'Səsli köməkçi', live: 'canlı', ask: 'Nəyi buraxdım?', read: 'CRM-dən oxuyur…', ro: 'Yalnız oxuyur · sizin girişinizlə', tap: 'Soruşmaq üçün toxunun', listen: 'Dinləyir…',
    say: ['Dünən 18:00-dan bəri AI 9 zəngə cavab verdi: 4-ü uyğun lid, 2-si sizi gözləyir.', ' 17 yazışmaya cavab verdi, 5-i lid oldu.', ' WhatsApp-da 3 görüş yazıldı.', ' Sizi 2 nəfər soruşub: Rauf H. və Nigar S.'],
    nightL: 'Gecə zəngləri', verdict: ['uyğun lid', 'sizi gözləyir', 'uyğun deyil'],
    call: 'Zəng · Rauf H. · «Ofis Plus»', callM: '22:14 · 4:36 · AI cavab verdi', sumL: 'Xülasə', sum: '40 ofis kreslosu istəyir, cümə gününə qədər təklif gözləyir. Çatdırılma tarixi vacibdir. Sizinlə danışmaq istədi.', topics: ['Ofis kreslosu', 'Çatdırılma'], moodL: 'Əhval', mood: 'maraqlı, tələsir',
    tasksL: 'Söhbətdən tapşırıqlar', tasks: [['Təklif göndər', 'cümə'], ['40 kreslonu yoxla', 'bu gün']], mode: 'Rejim: yoxla', rights: 'Sizin hüquqlarınızla yoxlanır', ok: 'Təsdiqlə', done: 'Təyin edildi ✓',
    team: 'Komanda · tapşırıqlar', role: ['satış', 'anbar', 'siz'], deals: 'Sövdələşmələr', stage: ['Təklif · 12 gün səssiz', 'Danışıq', 'Müqavilə'], next: 'Növbəti: zəng, sabah 10:00',
    dv: 'Da Vinci · məsləhətçi', old: [['Ödəniş gecikir · «Nur Market»', 'Xatırlatma göndərildi ✓'], ['İsti lid · Kamran Ə.', 'Elvin R.-ə verildi ✓'], ['Neqativ ton · tiket #2291', 'Rəhbərə qaldırıldı ✓'], ['Tapşırıq gecikir · Murad Ə.', 'Xatırlatma göndərildi ✓']], sig: 'Sövdələşmə soyuyur', why: ['12 gündür əlaqə yoxdur', 'Təklifə cavab gəlməyib', 'Təklif mərhələsində 21 gün'], act: 'Təklif: Elvin R. sabah zəng etsin', mk: 'Tapşırıq yarat', made: 'Tapşırıq yaradıldı ✓ · təsdiq: siz', call2: 'Zəng · Kaspi Logistika',
    steps: ['Sual', 'Rəqəmlər', 'Zəng', 'Tapşırıqlar', 'Da Vinci'], label: 'Canlı nümunə: səsli sual, CRM-dən cavab, zəngin təhlili, tapşırıqlar və Da Vinci siqnalı',
  },
  ru: {
    day: 'Сегодня · пятница, 5 декабря', me: 'Elvin R. · менеджер', away: 'Пока вас не было, ответил AI · вчера 18:00 – 09:00',
    tiles: [['Звонков', '2 ждут вас'], ['Переписок', '5 стали лидами'], ['Встречи', 'записаны в WhatsApp'], ['Вас искали', 'Rauf H., Nigar S.']],
    hist: [['Какие встречи сегодня?', 'Сегодня 3 встречи: первая в 11:00, «Dəniz Otel».'], ['Есть просроченные оплаты?', 'Один счёт: «Nur Market», 2 400 AZN, 6 дней.']], busy: ['Договор · Dəniz Otel', 'Отгрузка · Nur Market', 'Звонок · Səbinə H.'],
    vt: 'Голосовой помощник', live: 'онлайн', ask: 'Что я пропустил?', read: 'Читает CRM…', ro: 'Только чтение · под вашим входом', tap: 'Нажмите и спросите', listen: 'Слушает…',
    say: ['С 18:00 вчера AI ответил на 9 звонков: 4 — подходящие лиды, 2 ждут вас.', ' Ответил в 17 переписках, 5 стали лидами.', ' В WhatsApp записано 3 встречи.', ' Вас спрашивали двое: Rauf H. и Nigar S.'],
    nightL: 'Ночные звонки', verdict: ['подходящий лид', 'ждёт вас', 'не подходит'],
    call: 'Звонок · Rauf H. · «Ofis Plus»', callM: '22:14 · 4:36 · ответил AI', sumL: 'Резюме', sum: 'Нужны 40 офисных кресел, ждёт предложение до пятницы. Важна дата доставки. Просил связаться с вами.', topics: ['Офисные кресла', 'Доставка'], moodL: 'Настроение', mood: 'интерес, спешит',
    tasksL: 'Задачи из разговора', tasks: [['Отправить КП', 'пятница'], ['Проверить 40 кресел', 'сегодня']], mode: 'Режим: проверка', rights: 'Проверяется по вашим правам', ok: 'Подтвердить', done: 'Назначено ✓',
    team: 'Команда · задачи', role: ['продажи', 'склад', 'вы'], deals: 'Сделки', stage: ['КП · 12 дней тишины', 'Переговоры', 'Договор'], next: 'Дальше: звонок, завтра 10:00',
    dv: 'Da Vinci · советник', old: [['Просрочка оплаты · «Nur Market»', 'Напоминание отправлено ✓'], ['Горячий лид · Kamran Ə.', 'Передан Elvin R. ✓'], ['Негативный тон · тикет #2291', 'Поднят руководителю ✓'], ['Задача просрочена · Murad Ə.', 'Напоминание отправлено ✓']], sig: 'Сделка остывает', why: ['12 дней без контакта', 'На КП нет ответа', '21 день на этапе КП'], act: 'Совет: Elvin R. звонит завтра', mk: 'Создать задачу', made: 'Задача создана ✓ · подтвердили вы', call2: 'Звонок · Kaspi Logistika',
    steps: ['Вопрос', 'Цифры', 'Звонок', 'Задачи', 'Da Vinci'], label: 'Живой пример: вопрос голосом, ответ из CRM, разбор звонка, задачи и сигнал Da Vinci',
  },
  en: {
    day: 'Today · Friday, 5 December', me: 'Elvin R. · manager', away: 'While you were away, the AI answered · 18:00 – 09:00',
    tiles: [['Calls', '2 wait for you'], ['Chats', '5 became leads'], ['Meetings', 'booked on WhatsApp'], ['Asked for you', 'Rauf H., Nigar S.']],
    hist: [['Any meetings today?', 'Three today: the first at 11:00, «Dəniz Otel».'], ['Any overdue payments?', 'One invoice: «Nur Market», 2 400 AZN, 6 days late.']], busy: ['Contract · Dəniz Otel', 'Shipment · Nur Market', 'Call · Səbinə H.'],
    vt: 'Voice assistant', live: 'live', ask: 'What did I miss?', read: 'Reading the CRM…', ro: 'Read-only · under your sign-in', tap: 'Tap and ask', listen: 'Listening…',
    say: ['Since 18:00 yesterday the AI answered 9 calls: 4 are good leads, 2 are waiting for you.', ' It replied in 17 chats, 5 became leads.', ' 3 meetings were booked on WhatsApp.', ' Two people asked for you: Rauf H. and Nigar S.'],
    nightL: 'Night calls', verdict: ['good lead', 'waiting for you', 'not a fit'],
    call: 'Call · Rauf H. · «Ofis Plus»', callM: '22:14 · 4:36 · answered by AI', sumL: 'Summary', sum: 'Wants 40 office chairs and expects a quote by Friday. The delivery date matters. Asked to speak with you.', topics: ['Office chairs', 'Delivery'], moodL: 'Mood', mood: 'interested, in a hurry',
    tasksL: 'Tasks from the call', tasks: [['Send the quote', 'Friday'], ['Check 40 chairs', 'today']], mode: 'Mode: review', rights: 'Checked against your permissions', ok: 'Confirm', done: 'Assigned ✓',
    team: 'Team · tasks', role: ['sales', 'warehouse', 'you'], deals: 'Deals', stage: ['Quote · 12 days silent', 'Negotiation', 'Contract'], next: 'Next: a call, tomorrow 10:00',
    dv: 'Da Vinci · advisor', old: [['Payment overdue · «Nur Market»', 'Reminder sent ✓'], ['Hot lead · Kamran Ə.', 'Handed to Elvin R. ✓'], ['Negative tone · ticket #2291', 'Escalated to the lead ✓'], ['Task overdue · Murad Ə.', 'Reminder sent ✓']], sig: 'Deal going cold', why: ['No contact for 12 days', 'The quote got no reply', '21 days at the quote stage'], act: 'Suggested: Elvin R. calls tomorrow', mk: 'Create task', made: 'Task created ✓ · confirmed by you', call2: 'Call · Kaspi Logistika',
    steps: ['Question', 'Figures', 'Call', 'Tasks', 'Da Vinci'], label: 'Live sample: a voice question, the answer from the CRM, a call insight, tasks and a Da Vinci signal',
  },
} as const;

const typed = (s: string, t: number, a: number, b: number) => s.slice(0, Math.round(s.length * span(t, a, b)));
const ini = (n: string) => n.split(' ').map((w) => w[0]).join('');

export function AiScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const step = STEP_AT.filter((s) => t >= s).length - 1;
  const userTalk = t > 900 && t < 2600;
  const aiTalk = t >= SAY[0] && t < SAY[4];
  const listening = t > 700 && t < 2700;
  const bars = Array.from({ length: 30 }, (_, i) => (userTalk || aiTalk ? 4 + 22 * Math.abs(Math.sin(t / 95 + i * 0.7) * Math.sin(t / 330 + i * 1.3)) : 3));
  const answer = c.say.map((s, i) => typed(s, t, SAY[i], SAY[i + 1] - 150)).join('');
  const lit = SAY.slice(0, 4).filter((s) => t >= s).length;
  const insight = t >= 11800;
  const confirmed = t >= 16100;
  const signal = t >= 18300;
  const made = t >= 21000;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="ai-scene" role="img" aria-label={c.label}>
        <div className="ai-crm">
          <div className="ai-hd"><b>{c.day}</b><span><i>ER</i>{c.me}</span></div>
          <div className="ai-sec">
            <div className="ai-lab">{c.away}</div>
            <div className="ai-tiles">{c.tiles.map(([n, s], i) => (
              <div key={n} className={i < lit && t - SAY[i] < 1900 ? 'now' : ''}>
                <b>{TILE_N[i]}</b><span>{n}</span><em>{s}</em>
              </div>
            ))}</div>
          </div>
          {!insight ? (
            <div className="ai-call">
              <div className="ai-k ai-tl">{c.nightL}</div>
              {NIGHT.map(([n, h, dur, v]) => (
                <div key={n} className={`ai-nc ${n === 'Rauf H.' && t > 11300 ? 'tap' : ''} ${n === 'Leyla M.' ? 'x6' : ''}`}><i className="ai-ph" /><b>{n}</b><span>{h} · {dur}</span><em className={['ok', 'wt', ''][v]}>{c.verdict[v]}</em></div>
              ))}
            </div>
          ) : (
          <div className={`ai-call on ${t < 15600 ? 'focus' : ''}`}>
            <div className="ai-ch"><i className="ai-ph" /><b>{c.call}</b><span>{c.callM}</span></div>
            <div className="ai-sum"><span className="ai-k">{c.sumL}</span>{c.sum}</div>
            <div className="ai-meta">
              <span className="ai-tp">{c.topics.map((x, i) => <i key={x}>{x}</i>)}</span>
              <span className="ai-mood"><span>{c.moodL}:</span> {c.mood}</span>
            </div>
            <div className="ai-k ai-tl">{c.tasksL}</div>
            {c.tasks.map(([x, due], i) => (
              <div key={x} className={`ai-task ${t >= 12900 + i * 500 && t < 14700 + i * 500 ? 'hl' : ''}`}>
                <b>{x}</b><span><i style={{ background: PEOPLE[i][1] }}>{ini(PEOPLE[i][0])}</i><small>{PEOPLE[i][0]} · </small>{due}</span><em className={confirmed ? 'ok' : ''}>{confirmed ? c.done : ''}</em>
              </div>
            ))}
            <div className="ai-foot"><span className="ai-mode">{c.mode}</span><span className="ai-rt">{c.rights}</span>{confirmed ? null : <span className={`ai-btn ${t > 15800 ? 'press' : ''}`}>{c.ok}</span>}</div>
          </div>
          )}
          <div className="ai-row">
            <div className="ai-team">
              <div className="ai-lab">{c.team}</div>
              {PEOPLE.map(([n, col], i) => {
                const got = i < 2 ? confirmed : made;
                const fresh = got && t - (i < 2 ? 16100 + i * 250 : 21000) < 1600;
                return (
                  <div key={n} className={`ai-p ${fresh ? 'hl' : ''}`}>
                    <i style={{ background: col }}>{ini(n)}</i>
                    <div><b>{n} <small>{c.role[i]}</small></b><span className={got ? 'got' : ''}>{got ? (i < 2 ? c.tasks[i][0] : c.call2) : c.busy[i]}</span></div>
                    <em>{[3, 2, 4][i] + (got ? 1 : 0)}</em>
                  </div>
                );
              })}
            </div>
            <div className="ai-deals">
              <div className="ai-lab">{c.deals}</div>
              {DEALS.map(([n, a], i) => (
                <div key={n} className={`ai-d ${i === 0 && signal && !made ? 'cold' : ''} ${i === 0 && made && t < 22600 ? 'hl' : ''}`}>
                  <b>{n}</b><strong>{a}</strong>
                  <span className={i === 0 && made ? 'ok' : ''}>{i === 0 && made ? c.next : c.stage[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="ai-voice">
          <div className="ai-vh"><b>{c.vt}</b><span>{c.live}</span></div>
          <div className={`ai-tr ${t > 6400 ? 'long' : ''}`}>
            {c.hist.map(([q, a]) => <div key={q} className="ai-old"><div className="ai-me">{q}</div><div className="ai-bot">{a}</div></div>)}
            {t > 900 && <div className="ai-me">{typed(c.ask, t, 900, 2400)}</div>}
            {t >= 2700 && t < SAY[0] && <div className="ai-read">{c.read}</div>}
            {t >= SAY[0] && <div className="ai-bot">{answer}<em>{c.ro}</em></div>}
          </div>
          <div className="ai-wave">{bars.map((h, i) => <i key={i} className={userTalk ? 'u' : aiTalk ? 'a' : ''} style={{ height: `${h}px` }} />)}</div>
          <div className="ai-mic"><span className={`${listening ? 'on' : ''} ${t > 650 && t < 850 ? 'press' : ''}`}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></span><em>{listening ? c.listen : c.tap}</em></div>
        </div>

        <div className={`ai-dv ${signal ? 'sig' : ''}`}>
          <div className="ai-dh"><i>DV</i><b>{c.dv}</b></div>
          {signal ? (
            <div className="ai-s" key="s">
              <div className="ai-st">{c.sig}</div>
              <div className="ai-sd"><b>{DEALS[0][0]}</b> · {DEALS[0][1]}</div>
              <ul>{c.why.map((w) => <li key={w}>{w}</li>)}</ul>
              <div className="ai-sa">{c.act}</div>
              {made ? <div className="ai-made">{c.made}</div> : <span className={`ai-btn ${t > 20700 ? 'press' : ''}`}>{c.mk}</span>}
            </div>
          ) : (
            <div className="ai-s old">{c.old.map(([x, r]) => <div key={x} className="ai-o"><span>{x}</span><em>{r}</em></div>)}</div>
          )}
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
