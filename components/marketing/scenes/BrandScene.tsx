'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Brand monitoring, live: the outside world (a YouTube video with comments and a news site) next to the CRM
 * window «Sosial Monitorinq».
 * A comment that names the brand appears under a video; the scenario's keyword matches it and it lands at the
 * top of «Tapıntılar», where AI marks tone, PR risk and complaint. In «Cavablar» AI writes a reply draft; a
 * person edits a phrase, saves and approves it. Nothing is posted by the system: the person opens the original,
 * answers on YouTube by hand and marks the finding. The loop ends on the weekly new-findings report.
 * Labels are the product's own (messages `socialMonitoring.*`); people, sites and the brand are made up.
 */
const BRAND = 'Nur Mebel';
const T = {
  az: {
    title: 'Sosial Monitorinq', sub: 'Brendlər haqqında paylaşım və şərhləri tapın və yoxlayın',
    tabs: ['Tapıntılar', 'Cavablar', 'Mənbələr', 'Ssenarilər', 'PDF hesabatlar'],
    scen: 'Ssenari', kw: 'Açar sözlər', ht: 'Heşteqlər', web: 'Veb', last7: 'Son 7 gün',
    pos: 'Müsbət', neu: 'Neytral', neg: 'Mənfi', risk: 'Orta PR riski', compl: 'Şikayət', lead: 'Lid niyyəti',
    score: (n: number) => `AI çeşidləmə ${n}/100`, term: 'Uyğun termin: nur mebel', fresh: 'Yeni', manual: 'Manual qeyd edildi',
    open: 'Orijinalı aç', mark: 'Manual cavablandı kimi işarələ',
    replies: 'AI cavabları hazırladı', draft: 'AI cavab qaralaması', wait: 'Təsdiq gözləyir', okd: 'Təsdiqləndi', okAt: 'Təsdiqləndi: bu gün, 14:32',
    hint: 'Burada redaktə edin, saxlayın, sonra təsdiqləyin. Bu kartdan heç nə paylaşılmır.',
    policy: 'Bu kartdan live cavab göndərilmir. Orijinalı açın, orada cavab verin və sonra manual işarələyin.',
    approve: 'Təsdiqlə', save: 'Dəyişikliyi saxla', reject: 'Rədd et',
    rTitle: 'Yeni tapıntılar hesabatı', weekly: 'Həftəlik inkremental',
    rSub: 'Yalnız bu dövrdə dərc edilmiş yeni materiallar; köhnə arxiv və dublikatlar daxil edilmir.',
    m: ['Dövr üzrə yeni', 'Qəbul edilib', 'Yoxlama gözləyir', 'İstisna edilib'],
    sum: 'Müştəri üçün hazır xülasə', sumText: 'Bu həftə Nur Mebel haqqında 24 yeni tapıntı: 14 müsbət, 6 neytral, 4 mənfi. Mənfi rəylər çatdırılma gecikməsi ilə bağlıdır.',
    copy: 'Kopyala', xlsx: 'XLSX ixrac et', pdf: 'PDF endir', pdfOk: 'PDF hesabat endirildi',
    cmt: 'Nur Mebel-dən sifariş verdim, çatdırılma iki həftə gecikir. Zənglərə cavab verən yoxdur.',
    d: ['Aysel xanım, gecikməyə görə üzr istəyirik. Sifarişinizi yoxlayırıq və ', 'tezliklə', 'bu gün saat 18:00-dək', ' sizinlə əlaqə saxlayacağıq.'],
    f1: 'Nur Mebel-dən künc divan aldıq, keyfiyyət əladır. Ustalara təşəkkürlər!',
    f2: 'Nur Mebel Sumqayıtda yeni salon açdı', f2b: 'Şirkət yeni salonda 40 iş yeri yaradıb.',
    f3: 'Nur Mebel-də yataq dəsti neçəyədir? Gəncəyə çatdırılma var?',
    q2: 'Nur Mebel şkafının qapısı bir aya əyildi, zəmanət üzrə gələn olmadı.', c4: 'Sizdə mətbəx mebeli də sifariş etmək olur?', d2: '2 gün',
    site: 'Xəbər portalı', tag: 'Biznes', today: 'bu gün, 09:15', yday: 'dünən', h2: '2 saat', h5: '5 saat', now: 'indi',
    video: 'Nur Mebel: yeni divan kolleksiyasının icmalı', chan: 'Ev və İnteryer · 12 min baxış', cmts: 'Şərhlər', reply: 'Cavab ver',
    steps: ['Şərh', 'Tapıntı', 'AI qaralama', 'Təsdiq', 'Hesabat'],
    label: 'Brend monitorinqi: YouTube-da brend haqqında şərh tapıntılara düşür, AI cavab qaralaması hazırlayır, insan təsdiqləyib platformada özü cavab yazır, sonda həftəlik hesabat.',
  },
  ru: {
    title: 'Мониторинг соцсетей', sub: 'Находите и проверяйте публикации и комментарии о брендах',
    tabs: ['Находки', 'Ответы', 'Источники', 'Сценарии', 'PDF-отчёты'],
    scen: 'Сценарий', kw: 'Ключевые слова', ht: 'Хештеги', web: 'Веб', last7: 'Последние 7 дней',
    pos: 'Позитивные', neu: 'Нейтральные', neg: 'Негативные', risk: 'Средний PR-риск', compl: 'Жалоба', lead: 'Намерение лида',
    score: (n: number) => `AI-сортировка ${n}/100`, term: 'Совпавший термин: nur mebel', fresh: 'Новое', manual: 'Помечено вручную',
    open: 'Открыть оригинал', mark: 'Пометить как отвечено вручную',
    replies: 'ИИ подготовил ответы', draft: 'ИИ-черновик ответа', wait: 'Ждёт подтверждения', okd: 'Подтверждён', okAt: 'Подтверждено: сегодня, 14:32',
    hint: 'Редактируйте здесь, сохраните, затем подтвердите. С этой карточки ничего не публикуется.',
    policy: 'С этой карточки live-ответ не отправляется. Откройте оригинал, ответьте там и затем отметьте вручную.',
    approve: 'Подтвердить', save: 'Сохранить правку', reject: 'Отклонить',
    rTitle: 'Отчёт о новых находках', weekly: 'Еженедельно, инкрементально',
    rSub: 'Только впервые найденные материалы, опубликованные в этом периоде; старый архив и дубли не входят.',
    m: ['Новые за период', 'Принято', 'На проверке', 'Исключено'],
    sum: 'Готовая формулировка для клиента', sumText: 'За неделю о Nur Mebel 24 новые находки: 14 позитивных, 6 нейтральных, 4 негативные. Негатив связан с задержкой доставки.',
    copy: 'Копировать', xlsx: 'Экспорт XLSX', pdf: 'Скачать PDF', pdfOk: 'PDF-отчёт скачан',
    cmt: 'Заказала в Nur Mebel, доставка задерживается уже на две недели. На звонки никто не отвечает.',
    d: ['Айсель, приносим извинения за задержку. Проверяем ваш заказ и свяжемся с вами ', 'в ближайшее время', 'сегодня до 18:00', '.'],
    f1: 'Купили в Nur Mebel угловой диван, качество отличное. Спасибо мастерам!',
    f2: 'Nur Mebel открыла новый салон в Сумгаите', f2b: 'Компания создала в новом салоне 40 рабочих мест.',
    f3: 'Сколько стоит спальный гарнитур в Nur Mebel? Доставка в Гянджу есть?',
    q2: 'У шкафа Nur Mebel за месяц перекосило дверцу, по гарантии никто не приехал.', c4: 'А кухонную мебель у вас можно заказать?', d2: '2 дня',
    site: 'Новостной портал', tag: 'Бизнес', today: 'сегодня, 09:15', yday: 'вчера', h2: '2 ч', h5: '5 ч', now: 'сейчас',
    video: 'Nur Mebel: обзор новой коллекции диванов', chan: 'Дом и интерьер · 12 тыс. просмотров', cmts: 'Комментарии', reply: 'Ответить',
    steps: ['Комментарий', 'Находка', 'Черновик ИИ', 'Проверка', 'Отчёт'],
    label: 'Мониторинг бренда: комментарий о бренде на YouTube попадает в находки, ИИ готовит черновик ответа, человек подтверждает и сам отвечает на платформе, в конце недельный отчёт.',
  },
  en: {
    title: 'Social Monitoring', sub: 'Find and review posts and comments about your brands',
    tabs: ['Findings', 'Replies', 'Sources', 'Scenarios', 'PDF reports'],
    scen: 'Scenario', kw: 'Keywords', ht: 'Hashtags', web: 'Web', last7: 'Last 7 days',
    pos: 'Positive', neu: 'Neutral', neg: 'Negative', risk: 'Medium PR risk', compl: 'Complaint', lead: 'Lead intent',
    score: (n: number) => `AI triage ${n}/100`, term: 'Matched term: nur mebel', fresh: 'New', manual: 'Marked manually',
    open: 'Open original', mark: 'Mark replied manually',
    replies: 'AI-prepared replies', draft: 'AI reply draft', wait: 'Needs approval', okd: 'Approved', okAt: 'Approved: today, 14:32',
    hint: 'Edit here, save, then approve. Nothing is posted from this card.',
    policy: 'No live reply is sent from this card. Open the original and reply there, then mark it manually.',
    approve: 'Approve', save: 'Save edit', reject: 'Reject',
    rTitle: 'New findings report', weekly: 'Weekly incremental',
    rSub: 'Only newly discovered content published in this reporting window; old archive and duplicates stay out.',
    m: ['New this period', 'Accepted', 'Awaiting review', 'Excluded'],
    sum: 'Client-ready summary', sumText: 'This week: 24 new findings about Nur Mebel: 14 positive, 6 neutral, 4 negative. The negative ones are about late delivery.',
    copy: 'Copy', xlsx: 'Export XLSX', pdf: 'Download PDF', pdfOk: 'PDF report downloaded',
    cmt: 'I ordered from Nur Mebel and the delivery is already two weeks late. Nobody picks up the phone.',
    d: ['Aysel, we are sorry for the delay. We are checking your order and will contact you ', 'soon', 'today by 6 pm', '.'],
    f1: 'We bought a corner sofa from Nur Mebel, the quality is great. Thanks to the fitters!',
    f2: 'Nur Mebel opens a new showroom in Sumgait', f2b: 'The company created 40 jobs at the new showroom.',
    f3: 'How much is a bedroom set at Nur Mebel? Do you deliver to Ganja?',
    q2: 'The door of my Nur Mebel wardrobe warped in a month and nobody came under warranty.', c4: 'Can I order kitchen furniture from you too?', d2: '2 d',
    site: 'News portal', tag: 'Business', today: 'today, 09:15', yday: 'yesterday', h2: '2 h', h5: '5 h', now: 'now',
    video: 'Nur Mebel: new sofa collection review', chan: 'Home & Interior · 12K views', cmts: 'Comments', reply: 'Reply',
    steps: ['Comment', 'Finding', 'AI draft', 'Approval', 'Report'],
    label: 'Brand monitoring: a YouTube comment about the brand lands in findings, AI drafts a reply, a person approves it and answers on the platform by hand, then the weekly report.',
  },
} as const;

const TOTAL = 26000;
const STILL = 18900;
const METRICS = [24, 19, 3, 2];
const TONES = [14, 6, 4];

const Ico = ({ d, s = 13 }: { d: string; s?: number }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const I = {
  radar: 'M12 12l6.5-6.5M12 3a9 9 0 109 9M12 7.5a4.5 4.5 0 104.5 4.5',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5',
  msg: 'M21 15a2 2 0 01-2 2H8l-5 4V5a2 2 0 012-2h14a2 2 0 012 2z',
  ok: 'M5 12.5l4.5 4.5L19 7.5',
  file: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4',
  down: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  clip: 'M9 4h6v3H9zM15 5h2a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h2',
};
const Yt = ({ s = 14 }: { s?: number }) => <svg viewBox="0 0 24 17" width={s} height={(s * 17) / 24} aria-hidden="true"><rect width="24" height="17" rx="4.5" fill="#e62117" /><path d="M9.7 4.8v7.4l6.4-3.7z" fill="#fff" /></svg>;
const Src = ({ web }: { web?: boolean }) => (web ? <i className="bm-src web"><Ico d={I.globe} s={11} /></i> : <i className="bm-src"><Yt s={13} /></i>);
/** The brand name marked the way a keyword match is. */
const hl = (s: string, hot = false): ReactNode => s.split(BRAND).flatMap((p, i) => (i ? [<mark key={i} className={`bm-mk${hot ? ' hot' : ''}`}>{BRAND}</mark>, p] : [p]));

export function BrandScene({ lang }: { lang: Lang; variant?: string }) {
  const c = T[lang] ?? T.az;
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const back = ease(span(t, TOTAL - 700, TOTAL));
  const press = (a: number) => t >= a && t < a + 250;

  /* outside: the comment appears, later the person answers there by hand */
  const cmtK = ease(span(t, 1300, 1800)) * (1 - back);
  const match = t >= 2300 && t < 3900;
  const opened = t >= 14750 && t < 17900;
  const replyK = ease(span(t, 14750, 15150)) * (1 - back);
  const answer = c.d[0] + c.d[2] + c.d[3];
  const answerN = Math.round(answer.length * span(t, 15250, 17300));
  const posted = t >= 17600;

  /* CRM */
  const pane = t < 6550 ? 0 : t < 19900 ? 1 : t < TOTAL - 450 ? 2 : 0;
  const landK = t < 19900 ? ease(span(t, 3400, 3900)) : 0;
  const badge = (a: number) => (t >= a ? ' on' : '');
  const draftN = Math.round((c.d[0] + c.d[1] + c.d[3]).length * span(t, 7000, 9800));
  const drafted = t >= 9800;
  const selecting = t >= 10700 && t < 11300;
  const editN = Math.round(c.d[2].length * span(t, 11300, 12400));
  const dirty = t >= 11300 && t < 12850;
  const approved = t >= 13650;
  const manual = t >= 18550;
  const cu = ease(span(t, 19900, 20700));
  const grow = ease(span(t, 20100, 20900));
  const toast = t >= 22550 && t < 25200;
  const tab = pane === 0 ? 0 : pane === 1 ? 1 : 4;
  const step = t < 3400 ? 0 : t < 6550 ? 1 : t < 10700 ? 2 : t < 19900 ? 3 : 4;

  const tone = { pos: <b key="t" className="bm-bd pos">{c.pos}</b>, neu: <b key="t" className="bm-bd neu">{c.neu}</b>, neg: <b key="t" className="bm-bd neg">{c.neg}</b> };
  const old = (web: boolean, who: string, when: string, text: ReactNode, badges: ReactNode, n: number) => (
    <div className="bm-card">
      <div className="bm-ch"><Src web={web} /><b>{who}</b><span>{web ? c.web : 'YouTube'} · {when}</span></div>
      <p>{text}</p>
      <div className="bm-bs">{badges}<em>{c.score(n)}</em></div>
    </div>
  );
  const mine = (
    <>
      <div className="bm-ch"><Src /><b>Aysel M.</b><span>YouTube · {c.now}</span>
        <b className={`bm-bd ${manual ? 'done' : 'fresh'}`}>{manual ? c.manual : c.fresh}</b></div>
      <p>{hl(c.cmt)}</p>
    </>
  );

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className={`bm bm-p${pane}`} role="img" aria-label={c.label}>
        <div className="bm-win">
          <div className="bm-h"><i><Ico d={I.radar} s={16} /></i><div><b>{c.title}</b><span>{c.sub}</span></div></div>
          <div className="bm-tabs">{c.tabs.map((x, i) => <span key={x} className={`${i === tab ? 'on' : ''}${(i === 1 && press(6300)) || (i === 4 && press(19650)) ? ' press' : ''}`}>{x}</span>)}</div>
          <div className={`bm-sc${match ? ' hot' : ''}`}>
            <div><span>{c.scen}:</span><b>{BRAND}</b><u><Yt s={12} />YouTube</u><u><Ico d={I.globe} s={11} />{c.web}</u></div>
            <div><span>{c.kw}:</span><i className="k">nur mebel</i><span>{c.ht}:</span><i>#nurmebel</i></div>
          </div>
          <div className="bm-b">
            <div className={`bm-pane${pane === 0 ? ' on' : ''}`}>
              <div className="bm-sh"><b>{c.tabs[0]}</b><i>{landK > 0.5 ? 24 : 23}</i><span>{c.last7}</span></div>
              <div className="bm-feed">
                <div className="bm-new" style={{ maxHeight: `calc(var(--bm-new) * ${landK})`, opacity: landK, marginBottom: 8 * landK - 8, transform: `translateX(${22 * (1 - landK)}px)` }}>
                  <div className={`bm-card${t < 6000 ? ' hot' : ''}`}>
                    {mine}
                    <div className="bm-bs pop">
                      <b className={`bm-bd neg${badge(4000)}`}>{c.neg}</b><b className={`bm-bd risk${badge(4300)}`}>{c.risk}</b><b className={`bm-bd line${badge(4600)}`}>{c.compl}</b>
                    </div>
                    <div className="bm-bs pop"><em className="on">{c.term}</em><em className={badge(4900).trim()}>{c.score(78)}</em></div>
                  </div>
                </div>
                {old(false, 'Kamran H.', c.h2, hl(c.f1), tone.pos, 64)}
                {old(true, `«${c.site}»`, c.today, <>{hl(c.f2)}. {c.f2b}</>, tone.neu, 71)}
                {old(false, 'Nazrin Ə.', c.h5, hl(c.f3), <>{tone.neu}<b className="bm-bd lead">{c.lead}</b></>, 82)}
                {old(false, 'Rauf S.', c.yday, hl(c.q2), <>{tone.neg}<b className="bm-bd line">{c.compl}</b></>, 74)}
              </div>
            </div>

            <div className={`bm-pane${pane === 1 ? ' on' : ''}`}>
              <div className="bm-sh"><b>{c.replies}</b><i>2</i></div>
              <div className="bm-card big">
                {mine}
                <div className="bm-bs"><b className="bm-bd neg">{c.neg}</b><b className="bm-bd risk">{c.risk}</b><b className="bm-bd line">{c.compl}</b></div>
                <div className="bm-acts">
                  <span className={`bm-ob${press(14500) ? ' press' : ''}${approved && !posted ? ' cue' : ''}`}><Ico d={I.ext} s={12} />{c.open}</span>
                  <span className={`bm-ob${press(18300) ? ' press' : ''}${posted && !manual ? ' cue' : ''}`}><Ico d={I.msg} s={12} />{c.mark}</span>
                </div>
                <div className="bm-dr">
                  <div className="bm-dh"><i className={drafted ? '' : 'busy'}><Ico d={I.spark} s={13} /></i><b>{c.draft}</b>
                    <b className={`bm-bd pop ${approved ? 'done' : 'wait'}${drafted ? ' on' : ''}`}>{approved ? c.okd : c.wait}</b></div>
                  <div className={`bm-ta${t >= 10700 && t < 12850 ? ' act' : ''}`}>
                    {!drafted ? <>{(c.d[0] + c.d[1] + c.d[3]).slice(0, draftN)}<i className="bm-car" /></> : (
                      <>{c.d[0]}{t < 11300 ? <span className={selecting ? 'sel' : ''}>{c.d[1]}</span> : <span className={dirty ? 'ed' : ''}>{c.d[2].slice(0, editN)}{t < 12600 && <i className="bm-car" />}</span>}{c.d[3]}</>
                    )}
                  </div>
                  <div className="bm-df">
                    <div className={approved ? '' : 'on'}>
                      <p>{c.hint}</p>
                      <div className="bm-btns">
                        <span className={`bm-btn${press(13400) ? ' press' : ''}${drafted ? '' : ' dis'}`}><Ico d={I.ok} s={13} />{c.approve}</span>
                        <span className={`bm-ob${press(12600) ? ' press' : ''}${dirty ? ' cue' : ' dis'}`}>{c.save}</span>
                        <span className="bm-ob ghost">{c.reject}</span>
                      </div>
                    </div>
                    <div className={approved ? 'on' : ''}>
                      <strong><Ico d={I.ok} s={13} />{c.okAt}</strong>
                      <p className="pol">{c.policy}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bm-card mini">
                <div className="bm-ch"><Src /><b>Rauf S.</b><span>YouTube · {c.yday}</span><b className="bm-bd wait">{c.wait}</b></div>
                <p>{hl(c.q2)}</p>
              </div>
            </div>

            <div className={`bm-pane rp${pane === 2 ? ' on' : ''}`}>
              <div className="bm-rh"><i><Ico d={I.file} s={15} /></i><div><b>{c.rTitle}</b><u>{c.weekly}</u><span>{c.rSub}</span></div></div>
              <div className="bm-ms">{c.m.map((x, i) => <div key={x}><span>{x}</span><b className={`m${i}`}>{Math.round(METRICS[i] * (0.6 + 0.4 * cu))}</b></div>)}</div>
              <div className="bm-pl"><u><Yt s={13} />YouTube <b>15</b></u><u><Ico d={I.globe} s={12} />{c.web} <b>9</b></u></div>
              <div className="bm-tn">
                <div style={{ width: `${40 + 60 * grow}%` }}>{TONES.map((n, i) => <i key={i} className={`t${i}`} style={{ flexGrow: n }} />)}</div>
                <p><span className="t0">{c.pos} <b>{TONES[0]}</b></span><span className="t1">{c.neu} <b>{TONES[1]}</b></span><span className="t2">{c.neg} <b>{TONES[2]}</b></span></p>
              </div>
              <div className="bm-sum">
                <label>{c.sum}<em className={toast ? 'on' : ''}><Ico d={I.ok} s={12} />{c.pdfOk}</em></label>
                <p>{c.sumText}</p>
                <div className="bm-btns">
                  <span className={`bm-btn${press(22300) ? ' press' : ''}`}><Ico d={I.down} s={13} />{c.pdf}</span>
                  <span className="bm-ob"><Ico d={I.down} s={12} />{c.xlsx}</span>
                  <span className="bm-ob ghost"><Ico d={I.clip} s={12} />{c.copy}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bm-out">
          <div className={`bm-yt${opened ? ' open' : ''}`}>
            <div className="bm-yh"><Yt s={17} /><b>YouTube</b></div>
            <div className="bm-th">
              <svg viewBox="0 0 200 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <rect width="200" height="84" fill="#d9cfc1" /><rect y="62" width="200" height="22" fill="#b89f84" />
                <rect x="20" y="10" width="34" height="26" rx="2" fill="#f3ece2" /><rect x="150" y="6" width="5" height="56" fill="#7a6a58" /><circle cx="152.5" cy="8" r="9" fill="#f1c56b" />
                <rect x="46" y="34" width="96" height="26" rx="7" fill="#2f6f73" /><rect x="40" y="44" width="108" height="22" rx="7" fill="#3b8a8f" /><rect x="52" y="40" width="40" height="14" rx="5" fill="#57a7ab" /><rect x="96" y="40" width="40" height="14" rx="5" fill="#57a7ab" />
              </svg>
              <i /><em>8:24</em>
            </div>
            <div className="bm-vt"><b>{hl(c.video)}</b><span>{c.chan}</span></div>
            <div className="bm-cs"><b>{c.cmts}</b><span>{cmtK > 0.5 ? 49 : 48}</span></div>
            <div className="bm-cl">
              <div className="bm-grow" style={{ maxHeight: `calc(var(--bm-cm) * ${cmtK} + var(--bm-rp) * ${replyK})`, opacity: cmtK }}>
                <div className={`bm-c${t >= 1300 && t < 3900 ? ' hot' : ''}`}>
                  <i className="a">A</i><div><b>Aysel M.<span>{c.now}</span></b><p>{hl(c.cmt, match)}</p></div>
                </div>
                <div className={`bm-re${posted ? ' sent' : ''}`} style={{ opacity: replyK }}>
                  <i className="n">N</i><div><b>{BRAND}<span>{posted ? c.now : c.reply}</span></b><p>{answer.slice(0, answerN)}{!posted && <i className="bm-car" />}</p></div>
                </div>
              </div>
              <div className="bm-c"><i className="k">K</i><div><b>Kamran H.<span>{c.h2}</span></b><p>{c.f1}</p></div></div>
              <div className="bm-c"><i className="z">N</i><div><b>Nazrin Ə.<span>{c.h5}</span></b><p>{c.f3}</p></div></div>
              <div className="bm-c"><i>R</i><div><b>Rauf S.<span>{c.yday}</span></b><p>{c.q2}</p></div></div>
              <div className="bm-c"><i className="l">L</i><div><b>Leyla Q.<span>{c.d2}</span></b><p>{c.c4}</p></div></div>
            </div>
          </div>
          <div className="bm-nw">
            <div className="bm-nh"><i><Ico d={I.globe} s={12} /></i><b>{c.site}</b><span>{c.tag}</span></div>
            <b>{hl(c.f2)}</b>
            <p>{c.f2b}</p>
            <span>{c.today}</span>
          </div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
