'use client';

import { PRODUCT_LINEUP, publicIndustries, type Lang } from '@/lib/product-map';
import { hubPath } from '@/lib/site-paths';
import { solutionPath } from '@/lib/solutions';

type Panel = { id: string; img?: string; tone: 'photo' | 'orange' | 'green'; title: Record<Lang, string>; chips: Record<Lang, string[]>; href: (lang: Lang) => string };

const INDUSTRY_COUNT = publicIndustries().length;
const MODULE_COUNT = PRODUCT_LINEUP.length;

const PANELS: Panel[] = [
  { id: 'cycle', img: '/team-work.webp', tone: 'photo', title: { ru: 'Продажи, поддержка, поле', az: 'Satış, dəstək, sahə', en: 'Sales, support, field' }, chips: { ru: ['одна карточка клиента'], az: ['bir müştəri kartı'], en: ['one customer card'] }, href: (l) => hubPath(l) },
  { id: 'platform', tone: 'orange', title: { ru: 'Одна платформа:', az: 'Bir platforma:', en: 'One platform:' }, chips: { ru: [`${MODULE_COUNT} модулей`, '430+ разделов'], az: [`${MODULE_COUNT} modul`, '430+ bölmə'], en: [`${MODULE_COUNT} modules`, '430+ sections'] }, href: () => '#product-map' },
  { id: 'industries', img: '/team-men.webp', tone: 'photo', title: { ru: 'Направления', az: 'İstiqamətlər', en: 'Areas' }, chips: { ru: [`${INDUSTRY_COUNT} готовых разделов`], az: [`${INDUSTRY_COUNT} hazır bölmə`], en: [`${INDUSTRY_COUNT} ready sections`] }, href: () => '#industries' },
  { id: 'local', tone: 'green', title: { ru: 'На азербайджанском', az: 'Azərbaycan dilində', en: 'In Azerbaijani' }, chips: { ru: ['поддержка и внедрение'], az: ['dəstək və tətbiq'], en: ['support and rollout'] }, href: () => '#start' },
  { id: 'people', img: '/presenter-office.webp', tone: 'photo', title: { ru: 'Люди и AI', az: 'İnsanlar və AI', en: 'People and AI' }, chips: { ru: ['работают вместе'], az: ['birlikdə işləyir'], en: ['working together'] }, href: (l) => solutionPath(l, 'ai-crm') },
];

const LABEL: Record<Lang, string> = { ru: 'Что даёт LeadDrive', az: 'LeadDrive nə verir', en: 'What LeadDrive gives' };

export function Panels({ lang }: { lang: Lang }) {
  return (
    <section className="panels" aria-label={LABEL[lang]}>
      {PANELS.map((p) => (
        <a className={`panel panel-${p.tone} panel-${p.id}`} href={p.href(lang)} key={p.id} style={p.img ? { backgroundImage: `url(${p.img})` } : undefined}>
          {p.tone === 'orange' && <span className="panel-mark" aria-hidden="true">lD</span>}
          {p.tone === 'green' && <span className="panel-az" aria-hidden="true">AZ</span>}
          <span className="panel-body">
            <strong>{p.title[lang]}</strong>
            {p.chips[lang].map((ch) => <span className="panel-chip" key={ch}>{ch}</span>)}
          </span>
        </a>
      ))}
    </section>
  );
}
