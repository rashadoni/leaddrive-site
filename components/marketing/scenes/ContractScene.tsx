'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { span, useSceneClock } from './useSceneClock';

/**
 * Contracts, live: the CRM's contract wizard next to the contract it is writing.
 * The wizard is opened from a deal, so the counterparty's name and its bank (from the CRM company card) are
 * already in the text. The manager types the VÖEN and presses «Fill by VÖEN»: the tax register returns the
 * legal address and director, and they land in the contract. The terms step fills the dates and the
 * auto-renewal answer adds its clause; the contract passes the approval chain, is signed by link with a code
 * from WhatsApp (the signature sheet records who, when and from where) and lands in the registry with its
 * end date and renewal reminder. Strings follow the product's own wizard. Data is made up.
 */

const VOEN = '1403925671';
const CO = { name: '«Dəmir Usta» MMC', addr: 'Bakı, Xətai r., Babək pr. 12', dir: 'Rauf Həsənov', bank: 'AZ21 **** **** **** 0044' };
const US = { name: '«Mühafizə Sistemləri» MMC' };
// When each blank of the template gets its value (ms into the loop). The name and bank come from the deal.
const AT = { lookup: 1100, voen: 1800, addr: 2000, dir: 2300, no: 4700, sum: 4700, start: 4700, end: 6100, renew: 6800 };
const END = '03.12.2027';

const T = {
  az: { newC: 'Yeni müqavilə', wiz: ['Şablon', 'Tərəflər', 'Şərtlər', 'Yoxlama'], deal: 'Sövdələşmə', dealN: 'Videomüşahidə sistemi · «Dəmir Usta»', ours: 'Bizim tərəf', fromSet: 'Ayarlardan', co: 'Şirkət', addr: 'Ünvan', dir: 'Direktor', bank: 'Bank hesabı', them: 'Qarşı tərəf', lookup: 'VÖEN ilə doldur', found: 'Reyestrdə tapıldı', vat: 'ƏDV ödəyicisidir', fromDeal: 'sövdələşmədən', fromCard: 'Kartdan', fromTpl: 'şablondan', today: 'bu gün', hint: 'Ünvan və direktor vergi reyestrindən gələcək', known: 'CRM-də bu şirkət var — kartı yenilənəcək.', next: 'Davam et', check: 'Yoxla', filled: (f: number, n: number) => `${n} sahədən ${f}-i doldu`, auto: 'avtomatik', autoF: '7 sahə tərəflərdən və sövdələşmədən', autoL: 'ad · VÖEN · ünvan · direktor · bank · məbləğ · nömrə', start: 'Başlanğıc tarixi', end: 'Bitmə tarixi', work: 'İş müddəti', workV: '10 iş günü', pay: 'Ödəniş müddəti', payV: '5 bank günü', renew: 'Avtomatik uzadılma', yes: 'Bəli', preview: 'Müqavilə belə olacaq', voen: 'VÖEN', sum: 'Məbləğ', term: 'Müddət', plan: '«Dəmir Usta» MMC kartında yenilənəcək: VÖEN, ünvan, direktor.', draft: 'Qaralama kimi saxla', toAp: 'Təsdiqə göndər', track: ['Qaralama', 'Təsdiq', 'İmza', 'Qüvvədə'], ap: 'Razılaşma zənciri · ardıcıl', roles: ['Hüquqşünas', 'Direktor'], sla: 'SLA 24 saat', apOk: 'Təsdiqləndi', wait: 'Gözləyir', turn: 'növbəsi çatanda', y12: '12 ay · avtomatik uzadılma', toSign: 'İmzaya göndər', how: 'İmza üsulu', ways: ['Keçid + WhatsApp kodu', 'SİMA', 'DocuSign'], us: 'Bizim tərəf', sg: ['Göndərildi', 'Baxıldı', 'Kod', 'İmzalandı'], sheet: 'İmza vərəqi', notS: 'İmzalamayıb', pdfW: 'İmzalanmış PDF hər iki tərəfə gedəcək', pdf: 'İmzalanmış PDF Rauf H.-a göndərildi', regT: 'Müqavilələr', regC: ['Qarşı tərəf', 'Status', 'bitir'], chips: ['Hamısı 25', 'Qüvvədə 16', 'İmzada 2', '60 gündə bitir 1'], st: { on: 'Qüvvədədir', sign: 'İmzada', soon: 'Tezliklə bitir', end: 'Bitib' }, rem: 'Uzadılma xatırlatması · 03.11.2027', autoOk: 'avtomatik uzadılma ✓', bar: 'Önbaxış · PDF', ds: ['Qaralama', 'Təsdiqdə', 'Təsdiqləndi 2/2', 'İmzalandı'], steps: ['VÖEN', 'Şərtlər', 'Təsdiq', 'İmza', 'Reyestr'], label: 'Canlı nümunə: VÖEN ilə müqavilə ustası, təsdiq, imza və reyestr' },
  ru: { newC: 'Новый договор', wiz: ['Шаблон', 'Стороны', 'Условия', 'Проверка'], deal: 'Сделка', dealN: 'Видеонаблюдение · «Dəmir Usta»', ours: 'Наша сторона', fromSet: 'Из настроек', co: 'Компания', addr: 'Адрес', dir: 'Директор', bank: 'Банковский счёт', them: 'Контрагент', lookup: 'Заполнить по VÖEN', found: 'Найдено в реестре', vat: 'Плательщик ƏDV', fromDeal: 'из сделки', fromCard: 'Из карточки', fromTpl: 'из шаблона', today: 'сегодня', hint: 'Адрес и директор придут из налогового реестра', known: 'Компания уже есть в CRM — карточка дополнится.', next: 'Далее', check: 'Проверить', filled: (f: number, n: number) => `Заполнено полей: ${f} из ${n}`, auto: 'автоматически', autoF: 'Из сторон и сделки: 7 полей', autoL: 'название · VÖEN · адрес · директор · банк · сумма · номер', start: 'Дата начала', end: 'Дата окончания', work: 'Срок работ', workV: '10 рабочих дней', pay: 'Срок оплаты', payV: '5 банковских дней', renew: 'Автопродление', yes: 'Да', preview: 'Так будет выглядеть договор', voen: 'VÖEN', sum: 'Сумма', term: 'Срок', plan: 'В карточке «Dəmir Usta» MMC обновится: VÖEN, адрес, директор.', draft: 'Сохранить черновик', toAp: 'На согласование', track: ['Черновик', 'Согласование', 'Подпись', 'Действует'], ap: 'Цепочка согласования · по очереди', roles: ['Юрист', 'Директор'], sla: 'SLA 24 ч', apOk: 'Утверждено', wait: 'Ожидает', turn: 'когда дойдёт очередь', y12: '12 месяцев · автопродление', toSign: 'Отправить на подпись', how: 'Способ подписи', ways: ['Ссылка + код из WhatsApp', 'SİMA', 'DocuSign'], us: 'Наша сторона', sg: ['Отправлено', 'Открыто', 'Код', 'Подписано'], sheet: 'Лист подписей', notS: 'Не подписал', pdfW: 'Подписанный PDF уйдёт обеим сторонам', pdf: 'Подписанный PDF отправлен Rauf H.', regT: 'Договоры', regC: ['Контрагент', 'Статус', 'до'], chips: ['Все 25', 'Действуют 16', 'На подписи 2', 'Истекают за 60 дней 1'], st: { on: 'Действует', sign: 'На подписи', soon: 'Скоро истекает', end: 'Истёк' }, rem: 'Напоминание о продлении · 03.11.2027', autoOk: 'автопродление ✓', bar: 'Предпросмотр · PDF', ds: ['Черновик', 'На согласовании', 'Утверждён 2/2', 'Подписан'], steps: ['VÖEN', 'Условия', 'Согласование', 'Подпись', 'Реестр'], label: 'Живой пример: мастер договора по VÖEN, согласование, подпись и реестр' },
  en: { newC: 'New contract', wiz: ['Template', 'Parties', 'Terms', 'Check'], deal: 'Deal', dealN: 'CCTV installation · «Dəmir Usta»', ours: 'Our side', fromSet: 'From settings', co: 'Company', addr: 'Address', dir: 'Director', bank: 'Bank account', them: 'Counterparty', lookup: 'Fill by VÖEN', found: 'Found in the registry', vat: 'VAT payer', fromDeal: 'from the deal', fromCard: 'From the card', fromTpl: 'from the template', today: 'today', hint: 'Address and director will come from the tax registry', known: 'Already in the CRM — its card will be updated.', next: 'Continue', check: 'Check', filled: (f: number, n: number) => `Fields filled: ${f} of ${n}`, auto: 'automatic', autoF: 'From the parties and the deal: 7 fields', autoL: 'name · VÖEN · address · director · bank · amount · number', start: 'Start date', end: 'End date', work: 'Work period', workV: '10 working days', pay: 'Payment term', payV: '5 banking days', renew: 'Auto-renewal', yes: 'Yes', preview: 'The contract will read', voen: 'VÖEN', sum: 'Amount', term: 'Term', plan: 'On the «Dəmir Usta» MMC card: VÖEN, address, director will be updated.', draft: 'Save as draft', toAp: 'Send for approval', track: ['Draft', 'Approval', 'Signing', 'In force'], ap: 'Approval chain · in order', roles: ['Lawyer', 'Director'], sla: '24h SLA', apOk: 'Approved', wait: 'Pending', turn: 'when the turn comes', y12: '12 months · auto-renewal', toSign: 'Send for signing', how: 'Signing method', ways: ['Link + WhatsApp code', 'SİMA', 'DocuSign'], us: 'Our side', sg: ['Sent', 'Viewed', 'Code', 'Signed'], sheet: 'Signature sheet', notS: 'Not signed', pdfW: 'The signed PDF will go to both sides', pdf: 'Signed PDF sent to Rauf H.', regT: 'Contracts', regC: ['Counterparty', 'Status', 'ends'], chips: ['All 25', 'In force 16', 'Signing 2', 'Ending in 60 days 1'], st: { on: 'In force', sign: 'Signing', soon: 'Ends soon', end: 'Ended' }, rem: 'Renewal reminder · 03.11.2027', autoOk: 'auto-renewal ✓', bar: 'Preview · PDF', ds: ['Draft', 'In approval', 'Approved 2/2', 'Signed'], steps: ['VÖEN', 'Terms', 'Approval', 'Signing', 'Registry'], label: 'Live sample: the contract wizard by VÖEN, approval, signing and the registry' },
} as const;

const REG: [string, string, 'sign' | 'on' | 'soon' | 'end', string][] = [['2026-013', '«Bakı Print»', 'sign', '14.12.2027'], ['2026-011', '«Sahil Otel»', 'soon', '15.01.2027'], ['2026-009', '«Gəncə Mebel»', 'on', '31.08.2027'], ['2026-007', '«Xəzər Logistik»', 'on', '30.06.2027'], ['2026-004', '«Nur Klinika»', 'on', '28.02.2027'], ['2025-031', '«Elm Lab»', 'end', '01.12.2026']];
const SG_AT = [14900, 15600, 16400, 18400];
const SG_TM = ['14:02', '14:05', '14:06', '14:07'];

const TOTAL = 30000;
const STILL = 26500;

/** A blank of the template: its field name until the wizard fills it, then the value, briefly highlighted. */
function F({ t, at, v, k }: { t: number; at: number; v: string; k: string }) {
  if (t < at) return <span className="ct-slot">{k}</span>;
  return <span className={`ct-val ${t < at + 1400 ? 'new' : ''}`}>{v}</span>;
}
/** A label/value line of the wizard, with an optional source tag. */
function R({ k, v, tag, cls = '' }: { k: string; v: ReactNode; tag?: string; cls?: string }) {
  return <div className={`ct-kv ${cls}`}><span>{k}</span><b>{v}{tag && <em>{tag}</em>}</b></div>;
}

export function ContractScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  const phase = t < 9600 ? 'wiz' : t < 13600 ? 'ap' : t < 20500 ? 'sign' : 'reg';
  const wstep = t < 4500 ? 1 : t < 7600 ? 2 : 3;
  const typed = VOEN.slice(0, 6 + Math.round(span(t, 0, 800) * 4));
  const looking = t >= AT.lookup && t < AT.voen;
  const found = t >= AT.voen;
  const endTyped = END.slice(0, Math.round(span(t, 4900, 6100) * 10));
  const ap = [t >= 10700, t >= 12000];
  const ourSigned = t >= 14400;
  const sg = SG_AT.filter((a) => t >= a).length;
  const theySigned = sg === 4;
  const track = phase === 'wiz' ? 0 : phase === 'ap' ? 1 : phase === 'sign' && !theySigned ? 2 : 3;
  const step = t < 4500 ? 0 : t < 9600 ? 1 : t < 13600 ? 2 : t < 20500 ? 3 : 4;
  const ds = theySigned ? 3 : ap[1] ? 2 : t >= 9600 ? 1 : 0;
  const press = (a: number) => (t > a && t < a + 260 ? 'press' : '');
  const nw = (a: number) => (t >= a && t < a + 1400 ? 'new' : '');

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="ct" role="img" aria-label={c.label}>
        <div className="ct-win">
          <div className="ct-h"><span className="ct-t">{phase === 'wiz' ? c.newC : phase === 'reg' ? c.regT : `№ 2026-014 · ${CO.name}`}</span></div>
          {phase !== 'reg' && (
            <div className="ct-track">
              {(phase === 'wiz' ? c.wiz : c.track).map((s, i) => {
                const cur = phase === 'wiz' ? wstep : track;
                return <span key={s} className={i < cur ? 'd' : i === cur ? 'c' : ''}><i>{i < cur ? '✓' : i + 1}</i>{s}</span>;
              })}
            </div>
          )}
          {phase === 'wiz' && <div className="ct-deal">{c.deal}: <b>{c.dealN}</b></div>}
          <div className="ct-body">
            {phase === 'wiz' && wstep === 1 && (
              <>
                <div className="ct-box">
                  <div className="ct-bh"><b>{c.ours}</b><em>{c.fromSet}</em></div>
                  <R k={c.co} v={US.name} />
                  <R k={c.dir} v="Elçin Məmmədov" />
                  <R k={c.bank} v="Kapital Bank · AZ77 ··· 0012" />
                </div>
                <div className="ct-box">
                  <div className="ct-bh"><b>{c.them}</b>{found && <em className="ct-found">✓ {c.found} · {c.vat}</em>}</div>
                  <div className="ct-vr">
                    <div className={`ct-in ${t < AT.lookup ? 'act' : ''}`}><small>VÖEN</small><b>{typed}{t < 900 && <i className="ct-caret" />}</b></div>
                    <span className={`ct-lk ${press(AT.lookup - 150)} ${looking ? 'busy' : ''}`}>{c.lookup}</span>
                  </div>
                  {!found && <div className="ct-hint">{c.hint}</div>}
                  <R k={c.co} v={CO.name} tag={c.fromDeal} />
                  {found && <R k={c.addr} v={CO.addr} cls={`ct-add ${nw(AT.addr)}`} />}
                  {found && t >= AT.addr && <R k={c.dir} v={CO.dir} cls={`ct-add ${nw(AT.dir)}`} />}
                  <R k={c.bank} v={CO.bank} tag={c.fromCard} />
                </div>
                <div className="ct-note">{c.known}</div>
                <div className={`ct-btn ${press(4200)}`}>{c.next}</div>
              </>
            )}
            {phase === 'wiz' && wstep === 2 && (
              <>
                <div className="ct-cnt"><b>{c.filled(t >= AT.end ? 11 : 10, 11)}</b><i><u style={{ width: t >= AT.end ? '100%' : '91%' }} /></i></div>
                <div className="ct-auto"><span>{c.auto}</span><b>{c.autoF}</b><em>{c.autoL}</em></div>
                <div className="ct-fl"><span>{c.start} <em>{c.today}</em></span><div className="ct-fi">04.12.2026</div></div>
                <div className="ct-fl"><span>{c.end}</span><div className={`ct-fi ${t < AT.end ? 'act' : ''}`}>{endTyped}{t < AT.end && <i className="ct-caret" />}</div></div>
                <div className="ct-fl ct-two">
                  <div><span>{c.work} <em>{c.fromTpl}</em></span><div className="ct-fi">{c.workV}</div></div>
                  <div><span>{c.pay} <em>{c.fromTpl}</em></span><div className="ct-fi">{c.payV}</div></div>
                </div>
                <div className="ct-q"><span>{c.renew}</span><span className={`ct-tg ${t >= AT.renew - 200 ? 'on' : ''}`}><i />{c.yes}</span></div>
                <div className={`ct-btn ${press(7300)}`}>{c.check}</div>
              </>
            )}
            {phase === 'wiz' && wstep === 3 && (
              <>
                <div className="ct-sub">{c.preview} →</div>
                <R k={c.ours} v={US.name} />
                <R k={c.them} v={CO.name} />
                <R k={c.voen} v={VOEN} />
                <R k={c.sum} v="6 726,00 AZN" />
                <R k={c.term} v={`04.12.2026 – ${END}`} />
                <R k={c.renew} v={c.yes} />
                <div className="ct-note">{c.plan}</div>
                <div className="ct-chk">✓ {c.filled(11, 11)}</div>
                <div className="ct-btns"><span>{c.draft}</span><span className={`ct-btn ${press(9200)}`}>{c.toAp}</span></div>
              </>
            )}
            {phase === 'ap' && (
              <>
                <div className="ct-sub">{c.ap}</div>
                {c.roles.map((r, i) => (
                  <div key={r} className={`ct-pp ${ap[i] ? 'ok' : ''}`}><i>{i ? 'EM' : 'AK'}</i><div><b>{i ? 'Elçin M.' : 'Aysel K.'}</b><span>{r} · {c.sla}</span></div><em className={ap[i] ? '' : i && !ap[0] ? 'q' : 'w'}>{ap[i] ? `${c.apOk} · ${i ? '10:40' : '10:12'}` : i && !ap[0] ? `${c.wait} · ${c.turn}` : c.wait}</em></div>
                ))}
                <R k={c.ours} v={US.name} />
                <R k={c.them} v={CO.name} />
                <R k={c.voen} v={VOEN} />
                <R k={c.sum} v="6 726,00 AZN" />
                <R k={c.term} v={c.y12} />
                <div className={`ct-btn ${press(13000)} ${ap[1] ? '' : 'off'}`}>{c.toSign}</div>
              </>
            )}
            {phase === 'sign' && (
              <>
                <div className="ct-sub">{c.how}</div>
                <div className="ct-ways">{c.ways.map((w, i) => <span key={w} className={i ? '' : 'on'}>{w}</span>)}</div>
                <div className={`ct-pp ${ourSigned ? 'ok' : ''}`}><i>EM</i><div><b>Elçin M.</b><span>{c.us}</span></div><em className={ourSigned ? '' : 'w'}>{ourSigned ? `${c.sg[3]} · 13:58` : c.wait}</em></div>
                <div className={`ct-pp ct-them ${theySigned ? 'ok' : ''}`}><i>RH</i><div><b>{CO.dir}</b><span>{c.them} · +994 50 *** ** 47</span></div>
                  <ol>{c.sg.map((s, i) => <li key={s} className={i < sg ? 'd' : ''}><b>{s}</b><span>{i < sg ? SG_TM[i] : ' '}</span></li>)}</ol>
                </div>
                <div className="ct-sheet">
                  <div className="ct-bh"><b>{c.sheet}</b></div>
                  <div className="ct-sr"><b>Elçin Məmmədov</b>{ourSigned ? <span>04.12 · 13:58 · IP 85.132.**.14</span> : <span className="n">{c.notS}</span>}</div>
                  <div className="ct-sr"><b>{CO.dir}</b>{theySigned ? <span>04.12 · 14:07 · WhatsApp · IP 94.20.**.61</span> : <span className="n">{c.notS}</span>}</div>
                </div>
                <div className={`ct-pdf ${t >= 19200 ? 'on' : ''}`}>{t >= 19200 ? `✓ ${c.pdf}` : c.pdfW}</div>
              </>
            )}
            {phase === 'reg' && (
              <div className="ct-rg">
                <div className="ct-chips">{c.chips.map((x, i) => <span key={x} className={i ? '' : 'on'}>{x}</span>)}</div>
                <div className="ct-rh"><span>{c.regC[0]}</span><span>{c.regC[1]}</span></div>
                <div className="ct-rr new"><div><b>{CO.name}</b><span>2026-014 · 6 726 AZN · {c.regC[2]} {END}</span></div><em className="on">{c.st.on}</em></div>
                <div className="ct-rem"><span>{c.rem}</span><span>{c.autoOk}</span></div>
                {REG.map(([n, who, s, end]) => <div key={n} className="ct-rr"><div><b>{who}</b><span>{n} · {c.regC[2]} {end}</span></div><em className={s}>{c.st[s]}</em></div>)}
              </div>
            )}
          </div>
        </div>

        <div className="ct-doc">
          <div className="ct-dbar"><span>{c.bar}</span><em className={`d${ds}`}>{c.ds[ds]}</em></div>
          <div className="ct-paper">
            <div className="ct-dt">XİDMƏT MÜQAVİLƏSİ № <F t={t} at={AT.no} v="2026-014" k="nömrə" /></div>
            <div className="ct-dp"><span>Bakı şəhəri</span><span>04 dekabr 2026</span></div>
            <p>{US.name} (bundan sonra «İcraçı») direktor Elçin Məmmədov şəxsində, və {CO.name} (VÖEN <F t={t} at={AT.voen} v={VOEN} k="voen" />) direktor <F t={t} at={AT.dir} v={CO.dir} k="direktor" /> şəxsində (bundan sonra «Sifarişçi») bu Müqaviləni bağladılar.</p>
            <h6>1. Müqavilənin predmeti</h6>
            <p>İcraçı videomüşahidə sisteminin quraşdırılması xidmətini göstərir, Sifarişçi isə onu qəbul edib ödəyir.</p>
            <h6>2. Qiymət və ödəniş</h6>
            <p>Xidmətin dəyəri <F t={t} at={AT.sum} v="6 726,00 AZN" k="məbləğ" />, ƏDV daxil, 5 bank günü ərzində ödənilir.</p>
            <h6>3. Müddət</h6>
            <p>Müqavilə <F t={t} at={AT.start} v="04.12.2026" k="başlanğıc" /> tarixindən <F t={t} at={AT.end} v={END} k="son" /> tarixinədək qüvvədədir.</p>
            <p className={`ct-cl ${t >= AT.renew ? 'on' : ''}`}>3.2. Tərəflərdən biri müddət bitməzdən 30 gün əvvəl yazılı bildiriş göndərməzsə, Müqavilə eyni müddətə avtomatik uzadılır.</p>
            <h6>4. Tərəflərin öhdəlikləri</h6>
            <p>İcraçı işləri 10 iş günü ərzində görür, Sifarişçi təhvil-təslim aktını 3 gün ərzində imzalayır.</p>
            <div className="ct-rq">
              <div><b>İcraçı</b>{US.name}<br />VÖEN 1700456321<br />Bakı, Füzuli küç. 40</div>
              <div><b>Sifarişçi</b>{CO.name}<br />VÖEN <F t={t} at={AT.voen} v={VOEN} k="voen" /><br /><F t={t} at={AT.addr} v={CO.addr} k="ünvan" /><br />{CO.bank}</div>
            </div>
            <div className="ct-sig">
              <div><span className={`ct-ink ${ourSigned ? 'on' : ''}`}><svg viewBox="0 0 90 28" aria-hidden="true"><path d="M3 20c8-14 13-15 12-4s7-12 12-8-3 12 4 9 9-10 14-6 4 8 12 2 10-5 16-4" /></svg></span><em>Elçin Məmmədov</em><small className={ourSigned ? 'on' : ''}>04.12.2026 · 13:58</small></div>
              <div><span className={`ct-ink ${theySigned ? 'on' : ''}`}><svg viewBox="0 0 90 28" aria-hidden="true"><path d="M4 18c6-10 10-12 10-5s5 6 9-3 6-6 7 2 6 7 11-1 7-4 9 3 8 2 16-6" /></svg></span><em><F t={t} at={AT.dir} v={CO.dir} k="direktor" /></em><small className={theySigned ? 'on' : ''}>WhatsApp kodu · 14:07</small></div>
            </div>
          </div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
