'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Contracts, live: the CRM's contract wizard next to the contract it is writing.
 * The manager types the counterparty's VÖEN, the tax register fills in the company's name, address and
 * director, the sample template (Azerbaijani, as the real seven are) takes those details and the terms, the
 * auto-renewal answer adds its clause, the contract passes the approval chain, is signed by personal link
 * with a code from WhatsApp, and lands in the registry with its end date and renewal reminder.
 * The register answers name, address and director; the bank comes from the CRM company card. Data is made up.
 */

const VOEN = '1403925671';
const CO = { name: '«Dəmir Usta» MMC', addr: 'Bakı, Xətai r., Babək pr. 12', dir: 'Rauf Həsənov', bank: 'AZ21 **** **** **** 0044' };
// When each blank of the template gets its value (ms into the loop).
const AT = { voen: 3200, name: 3300, addr: 3600, dir: 3900, bank: 4200, no: 5700, sum: 6000, dates: 6300, renew: 7000 };

const T = {
  az: { newC: 'Yeni müqavilə', wiz: ['Şablon', 'Tərəflər', 'Şərtlər', 'Yoxlama'], tpl: 'Şablon: Xidmət müqaviləsi · nümunə', ours: 'Bizim tərəf · faktura ayarlarından', curr: 'Tarix', apSum: ['12 ay · avtomatik uzadılma', 'Şablondan kənarlaşma yoxdur ✓'], sigs: 'İmzalar', chips: ['Hamısı 24', 'Qüvvədə 15', 'İmzada 2', '60 gündə bitir 1'], voen: 'Kontragentin VÖEN-i', look: 'Vergi reyestrində axtarılır…', found: 'Tapıldı', reg: 'Vergi reyestrindən', f: ['Ad', 'Hüquqi ünvan', 'Direktor'], bank: 'Bank · CRM kartından', next: 'Davam et', no: 'Nömrə', date: 'Müddət', sum: 'Məbləğ', fromDeal: 'sövdələşmədən', term: '04.12.2026 – 03.12.2027', renew: 'Avtomatik uzadılma bəndi', yes: 'Bəli', chk: ['Boş sahə yoxdur ✓', 'Rekvizitlər mətnə yazıldı', 'Təsdiq zənciri: hüquqşünas → direktor'], toAp: 'Təsdiqə göndər', track: ['Qaralama', 'Təsdiq', 'İmza', 'Qüvvədə'], ap: 'Təsdiq zənciri', roles: ['Hüquqşünas', 'Direktor'], apOk: 'təsdiqlədi', wait: 'gözlənilir', toSign: 'İmzaya göndər', how: 'İmza üsulu', ways: ['Keçid + WhatsApp kodu', 'Keçid e-poçtla'], us: 'Bizim tərəf', them: 'Kontragent', sg: ['Keçid WhatsApp-a göndərildi', 'Keçidi açdı', 'Kod göndərildi', 'Kodla təsdiqlədi · imzaladı ✓'], signed: 'İmzaladı ✓', copy: 'İmzalanmış nüsxə Rauf H.-a göndərildi', code: 'Müqavilə 2026-014 imzası üçün kod', regT: 'Müqavilələr', regC: ['Kontragent', 'Status', 'bitir'], st: { on: 'Qüvvədədir', sign: 'İmzada', soon: 'Tezliklə bitir', end: 'Bitib' }, rem: 'Uzadılma xatırlatması · 03.11.2027', auto: 'avtomatik uzadılma ✓', steps: ['VÖEN', 'Şablon', 'Təsdiq', 'İmza', 'Reyestr'], label: 'Canlı nümunə: VÖEN ilə müqavilə ustası, təsdiq, imza və reyestr' },
  ru: { newC: 'Новый договор', wiz: ['Шаблон', 'Стороны', 'Условия', 'Проверка'], tpl: 'Шаблон: договор услуг · образец', ours: 'Наша сторона · из настроек счетов', curr: 'Дата', apSum: ['12 месяцев · автопродление', 'Отклонений от шаблона нет ✓'], sigs: 'Подписи', chips: ['Все 24', 'Действуют 15', 'На подписи 2', 'Истекают за 60 дней 1'], voen: 'VÖEN контрагента', look: 'Ищем в налоговом реестре…', found: 'Найдено', reg: 'Из налогового реестра', f: ['Название', 'Юр. адрес', 'Директор'], bank: 'Банк · из карточки CRM', next: 'Далее', no: 'Номер', date: 'Срок', sum: 'Сумма', fromDeal: 'из сделки', term: '04.12.2026 – 03.12.2027', renew: 'Пункт об автопродлении', yes: 'Да', chk: ['Пустых полей нет ✓', 'Реквизиты внесены в текст', 'Согласование: юрист → директор'], toAp: 'Отправить на согласование', track: ['Черновик', 'Согласование', 'Подпись', 'Действует'], ap: 'Цепочка согласования', roles: ['Юрист', 'Директор'], apOk: 'согласовал(а)', wait: 'ждём', toSign: 'Отправить на подпись', how: 'Способ подписи', ways: ['Ссылка + код из WhatsApp', 'Ссылка по почте'], us: 'Наша сторона', them: 'Контрагент', sg: ['Ссылка ушла в WhatsApp', 'Открыл ссылку', 'Код отправлен', 'Подтвердил кодом · подписал ✓'], signed: 'Подписал ✓', copy: 'Подписанный экземпляр отправлен Rauf H.', code: 'Код для подписи договора 2026-014', regT: 'Договоры', regC: ['Контрагент', 'Статус', 'до'], st: { on: 'Действует', sign: 'На подписи', soon: 'Скоро истекает', end: 'Истёк' }, rem: 'Напоминание о продлении · 03.11.2027', auto: 'автопродление ✓', steps: ['VÖEN', 'Шаблон', 'Согласование', 'Подпись', 'Реестр'], label: 'Живой пример: мастер договора по VÖEN, согласование, подпись и реестр' },
  en: { newC: 'New contract', wiz: ['Template', 'Parties', 'Terms', 'Review'], tpl: 'Template: service contract · sample', ours: 'Our side · from invoice settings', curr: 'Date', apSum: ['12 months · auto-renewal', 'No deviations from the template ✓'], sigs: 'Signatures', chips: ['All 24', 'In force 15', 'Signing 2', 'Ending in 60 days 1'], voen: 'Counterparty VÖEN', look: 'Searching the tax register…', found: 'Found', reg: 'From the tax register', f: ['Name', 'Legal address', 'Director'], bank: 'Bank · from the CRM card', next: 'Next', no: 'Number', date: 'Term', sum: 'Amount', fromDeal: 'from the deal', term: '04.12.2026 – 03.12.2027', renew: 'Auto-renewal clause', yes: 'Yes', chk: ['No empty fields ✓', 'Details written into the text', 'Approval: lawyer → director'], toAp: 'Send for approval', track: ['Draft', 'Approval', 'Signing', 'In force'], ap: 'Approval chain', roles: ['Lawyer', 'Director'], apOk: 'approved', wait: 'waiting', toSign: 'Send for signing', how: 'Signing method', ways: ['Link + WhatsApp code', 'Link by e-mail'], us: 'Our side', them: 'Counterparty', sg: ['Link sent by WhatsApp', 'Opened the link', 'Code sent', 'Confirmed with the code · signed ✓'], signed: 'Signed ✓', copy: 'Signed copy sent to Rauf H.', code: 'Code to sign contract 2026-014', regT: 'Contracts', regC: ['Counterparty', 'Status', 'ends'], st: { on: 'In force', sign: 'Signing', soon: 'Ends soon', end: 'Ended' }, rem: 'Renewal reminder · 03.11.2027', auto: 'auto-renewal ✓', steps: ['VÖEN', 'Template', 'Approval', 'Signing', 'Registry'], label: 'Live sample: the contract wizard by VÖEN, approval, signing and the registry' },
} as const;

const REG: [string, string, 'sign' | 'on' | 'soon' | 'end', string][] = [['2026-012', '«Bakı Print»', 'sign', '—'], ['2026-009', '«Sahil Otel»', 'soon', '15.01.2027'], ['2026-007', '«Gəncə Mebel»', 'on', '31.08.2027'], ['2026-004', '«Xəzər Logistik»', 'on', '30.06.2027'], ['2025-031', '«Elm Lab»', 'end', '01.12.2026']];

const TOTAL = 30000;
const STILL = 26500;

/** A blank of the template: its field name until the wizard fills it, then the value, briefly highlighted. */
function F({ t, at, v, k }: { t: number; at: number; v: string; k: string }) {
  if (t < at) return <span className="ct-slot">{k}</span>;
  return <span className={`ct-val ${t < at + 1400 ? 'new' : ''}`}>{v}</span>;
}

export function ContractScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  const phase = t < 9600 ? 'wiz' : t < 13600 ? 'ap' : t < 20500 ? 'sign' : 'reg';
  const wstep = t < 5400 ? 1 : t < 8200 ? 2 : 3;
  const typed = VOEN.slice(0, Math.round(span(t, 700, 2300) * 10));
  const looking = t >= 2400 && t < 3200;
  const ap = [t >= 10700, t >= 12000];
  const sg = t >= 18400 ? 3 : t >= 16400 ? 2 : t >= 15600 ? 1 : 0;
  const ourSigned = t >= 14600;
  const theySigned = t >= 18400;
  const track = phase === 'wiz' ? 0 : phase === 'ap' ? 1 : phase === 'sign' && !theySigned ? 2 : 3;
  const step = t < 4400 ? 0 : t < 9600 ? 1 : t < 13600 ? 2 : t < 20500 ? 3 : 4;
  const codeOn = t >= 16600 && t < 18600;
  const press = (a: number) => (t > a && t < a + 260 ? 'press' : '');
  const row = (v: boolean) => (v ? 'on' : '');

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
          <div className="ct-body">
            {phase === 'wiz' && wstep === 1 && (
              <>
                <div className="ct-tpl">{c.tpl}<br /><b>{c.ours}:</b> «Mühafizə Sistemləri» MMC</div>
                <label className="ct-l">{c.voen}</label>
                <div className={`ct-in ${t < 2400 ? 'act' : ''}`}><b>{typed}{t < 2400 && <i className="ct-caret" />}</b>{looking && <span className="ct-spin">{c.look}</span>}{t >= AT.voen && <span className="ct-ok">✓ {c.found}</span>}</div>
                <div className={`ct-reg ${t >= AT.voen ? 'on' : ''}`}>
                  <div className="ct-src">{c.reg}</div>
                  {[[c.f[0], CO.name, AT.name], [c.f[1], CO.addr, AT.addr], [c.f[2], CO.dir, AT.dir]].map(([k, v, at]) => <div key={k} className={`ct-kv ${row(t >= +at)}`}><span>{k}</span><b>{t >= +at ? v : <i className="ct-sk" />}</b></div>)}
                  <div className={`ct-kv ct-crm ${row(t >= AT.bank)}`}><span>{c.bank}</span><b>{t >= AT.bank ? CO.bank : <i className="ct-sk" />}</b></div>
                </div>
                <div className={`ct-btn ${press(5000)} ${t >= AT.bank ? '' : 'off'}`}>{c.next}</div>
              </>
            )}
            {phase === 'wiz' && wstep === 2 && (
              <>
                <div className="ct-kv on"><span>{c.no}</span><b>2026-014</b></div>
                <div className="ct-kv on"><span>{c.curr}</span><b>04.12.2026</b></div>
                <div className={`ct-kv ${row(t >= AT.sum)}`}><span>{c.sum}</span><b>{t >= AT.sum ? <>6 726,00 AZN <em>· {c.fromDeal}</em></> : <i className="ct-sk" />}</b></div>
                <div className={`ct-kv ${row(t >= AT.dates)}`}><span>{c.date}</span><b>{t >= AT.dates ? c.term : <i className="ct-sk" />}</b></div>
                <div className="ct-q"><span>{c.renew}</span><span className={`ct-tg ${t >= AT.renew - 200 ? 'on' : ''}`}><i />{c.yes}</span></div>
                <div className={`ct-btn ${press(7800)}`}>{c.next}</div>
              </>
            )}
            {phase === 'wiz' && wstep === 3 && (
              <>
                <div className="ct-kv on"><span>{c.them}</span><b>{CO.name}</b></div>
                <div className="ct-kv on"><span>{c.sum}</span><b>6 726,00 AZN</b></div>
                <div className="ct-kv on"><span>{c.date}</span><b>{c.term}</b></div>
                {c.chk.map((x, i) => <div key={x} className={`ct-chk ${row(t >= 8300 + i * 250)}`}>{x}</div>)}
                <div className={`ct-btn ${press(9200)}`}>{c.toAp}</div>
              </>
            )}
            {phase === 'ap' && (
              <>
                <div className="ct-sub">{c.ap}</div>
                {c.roles.map((r, i) => (
                  <div key={r} className={`ct-pp ${ap[i] ? 'ok' : ''}`}><i>{i ? 'EM' : 'AK'}</i><div><b>{i ? 'Elçin M.' : 'Aysel K.'}</b><span>{r}</span></div><em>{ap[i] ? `${c.apOk} · ${i ? '10:40' : '10:12'}` : c.wait}</em></div>
                ))}
                <div className="ct-kv on"><span>{c.sum}</span><b>6 726,00 AZN</b></div>
                <div className="ct-kv on"><span>{c.date}</span><b>{c.apSum[0]}</b></div>
                <div className="ct-chk on">{c.apSum[1]}</div>
                <div className={`ct-btn ${press(13000)} ${ap[1] ? '' : 'off'}`}>{c.toSign}</div>
              </>
            )}
            {phase === 'sign' && (
              <>
                <div className="ct-sub">{c.how}</div>
                <div className="ct-ways">{c.ways.map((w, i) => <span key={w} className={i ? '' : 'on'}>{w}</span>)}</div>
                <div className={`ct-pp ${ourSigned ? 'ok' : ''}`}><i>EM</i><div><b>Elçin M.</b><span>{c.us}</span></div><em>{ourSigned ? c.signed : c.wait}</em></div>
                <div className={`ct-pp ${theySigned ? 'ok' : 'go'}`}><i>RH</i><div><b>{CO.dir}</b><span>{c.them} · +994 50 *** ** 47</span></div><em>{c.sg[sg]}</em></div>
                <div className="ct-kv on"><span>{c.sigs}</span><b>{(ourSigned ? 1 : 0) + (theySigned ? 1 : 0)} / 2</b></div>
                <div className={`ct-chk ${row(t >= 19200)}`}>{c.copy}</div>
              </>
            )}
            {phase === 'reg' && (
              <div className="ct-rg">
                <div className="ct-chips">{c.chips.map((x, i) => <span key={x} className={i ? '' : 'on'}>{x}</span>)}</div>
                <div className="ct-rh"><span>{c.regC[0]}</span><span>{c.regC[1]}</span></div>
                <div className="ct-rr new"><div><b>{CO.name}</b><span>2026-014 · 6 726 AZN · {c.regC[2]} 03.12.2027</span></div><em className="on">{c.st.on}</em></div>
                <div className="ct-rem"><span>{c.rem}</span><span>{c.auto}</span></div>
                {REG.map(([n, who, s, end]) => <div key={n} className="ct-rr"><div><b>{who}</b><span>{n}{end !== '—' ? ` · ${c.regC[2]} ${end}` : ''}</span></div><em className={s}>{c.st[s]}</em></div>)}
              </div>
            )}
          </div>
        </div>

        <div className="ct-doc">
          <div className={`ct-mark ${t >= 12000 ? 'on' : ''} ${theySigned ? 'sg' : ''}`}>{theySigned ? 'İmzalanıb' : 'Təsdiqlənib 2/2'}</div>
          <div className="ct-dt">XİDMƏT MÜQAVİLƏSİ № <F t={t} at={AT.no} v="2026-014" k="nömrə" /></div>
          <div className="ct-dp"><span>Bakı şəhəri</span><span>04 dekabr 2026</span></div>
          <p>«Mühafizə Sistemləri» MMC (bundan sonra «İcraçı») direktor Elçin Məmmədov şəxsində, və <F t={t} at={AT.name} v={CO.name} k="kontragent" /> (VÖEN <F t={t} at={AT.voen} v={VOEN} k="voen" />) direktor <F t={t} at={AT.dir} v={CO.dir} k="direktor" /> şəxsində (bundan sonra «Sifarişçi») bu Müqaviləni bağladılar.</p>
          <h6 className="ct-p1">1. Müqavilənin predmeti</h6>
          <p className="ct-p1">İcraçı videomüşahidə sisteminin quraşdırılması xidmətini göstərir, Sifarişçi isə onu qəbul edib ödəyir.</p>
          <h6>2. Qiymət</h6>
          <p>Xidmətin dəyəri <F t={t} at={AT.sum} v="6 726,00 AZN" k="məbləğ" />, ƏDV daxil.</p>
          <h6>3. Müddət</h6>
          <p>Müqavilə <F t={t} at={AT.dates} v="04.12.2026" k="başlanğıc" /> tarixindən <F t={t} at={AT.dates} v="03.12.2027" k="son" /> tarixinədək qüvvədədir.</p>
          <p className={`ct-cl ${t >= AT.renew ? 'on' : ''}`}>3.2. Tərəflərdən biri müddət bitməzdən 30 gün əvvəl yazılı bildiriş göndərməzsə, Müqavilə eyni müddətə avtomatik uzadılır.</p>
          <h6 className="ct-p4">4. Tərəflərin öhdəlikləri</h6>
          <p className="ct-p4">İcraçı işləri 10 iş günü ərzində görür, Sifarişçi təhvil-təslim aktını 3 gün ərzində imzalayır.</p>
          <div className="ct-rq">
            <div><b>İcraçı</b>«Mühafizə Sistemləri» MMC<br />Bakı, Nəsimi r., Füzuli küç. 40</div>
            <div><b>Sifarişçi</b><F t={t} at={AT.name} v={CO.name} k="ad" /><br /><F t={t} at={AT.addr} v={CO.addr} k="ünvan" /><br /><F t={t} at={AT.bank} v={CO.bank} k="h/h" /></div>
          </div>
          <div className="ct-sig">
            <div><span className={`ct-ink ${ourSigned ? 'on' : ''}`}><svg viewBox="0 0 90 28" aria-hidden="true"><path d="M3 20c8-14 13-15 12-4s7-12 12-8-3 12 4 9 9-10 14-6 4 8 12 2 10-5 16-4" /></svg></span><em>Elçin Məmmədov</em>{ourSigned && <small>04.12.2026 · 13:58</small>}</div>
            <div><span className={`ct-ink ${theySigned ? 'on' : ''}`}><svg viewBox="0 0 90 28" aria-hidden="true"><path d="M4 18c6-10 10-12 10-5s5 6 9-3 6-6 7 2 6 7 11-1 7-4 9 3 8 2 16-6" /></svg></span><em>{t >= AT.dir ? CO.dir : 'direktor'}</em>{theySigned && <small>WhatsApp kodu · 14:07</small>}</div>
          </div>
        </div>

        <div className={`ct-code ${codeOn ? 'on' : ''}`} aria-hidden={!codeOn}>
          <i />
          <div><b>LeadDrive</b><span>{c.code}: <strong>482 913</strong></span></div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
