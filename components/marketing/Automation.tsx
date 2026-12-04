'use client';

import { TypedH2 } from './Typewriter';

import { Eye, Sparkles, UserCheck } from 'lucide-react';
import { AI_LEVELS, AUTOPILOT_SCENARIOS, type Lang } from '@/lib/product-map';

const COPY = {
  ru: { eyebrow: 'AI ПОД ВАШИМ КОНТРОЛЕМ', t1: 'Сколько доверить AI,', t2: 'решаете вы.', intro: 'Три уровня делегирования настраиваются в CRM. Автопилот включается по отдельным сценариям и работает в пределах месячного бюджета.', scen: 'Сценарии автопилота', budget: 'Месячный бюджет AI и лимит ответов одному клиенту задаются в настройках. Сверх лимита AI молчит и разговор остаётся человеку; о закончившемся бюджете администраторы узнают сразу.' },
  az: { eyebrow: 'AI SİZİN NƏZARƏTİNİZDƏ', t1: 'AI-yə nə qədər etibar etmək —', t2: 'siz qərar verirsiniz.', intro: 'Üç həvalə səviyyəsi CRM-də tənzimlənir. Avtopilot ayrı-ayrı ssenarilər üzrə işə salınır və aylıq büdcə çərçivəsində işləyir.', scen: 'Avtopilot ssenariləri', budget: 'Aylıq AI büdcəsi və bir müştəriyə cavab limiti parametrlərdə təyin olunur. Limitdən sonra AI susur və söhbət insanda qalır; büdcə bitəndə administratorlar dərhal xəbər tutur.' },
  en: { eyebrow: 'AI UNDER YOUR CONTROL', t1: 'How much to trust the AI', t2: 'is your call.', intro: 'Three delegation levels are configured in the CRM. Autopilot is enabled per scenario and runs within a monthly budget.', scen: 'Autopilot scenarios', budget: 'The monthly AI budget and the reply limit per customer are set in the settings. Past the limit the AI stays silent and the conversation stays with a person; admins hear at once when the budget runs out.' },
} as const;

const ICONS = [Eye, UserCheck, Sparkles];

export function Automation({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <section className="automation" id="automation">
      <div className="wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{c.eyebrow}</span>
            <TypedH2 a={c.t1} b={c.t2} />
          </div>
          <p>{c.intro}</p>
        </div>
        <ol className="levels">
          {AI_LEVELS.map((lvl, i) => {
            const Icon = ICONS[i];
            return (
              <li className={`level level-${lvl.id}`} key={lvl.id}>
                <span className="level-icon"><Icon size={20} /></span>
                <span className="level-badge">{lvl.badge[lang]}</span>
                <h3>{lvl.title[lang]}</h3>
                <p>{lvl.text[lang]}</p>
                <span className="level-switch" aria-hidden="true"><i /></span>
              </li>
            );
          })}
        </ol>
        <div className="scenarios">
          <span className="scen-label">{c.scen}</span>
          <ul>
            {AUTOPILOT_SCENARIOS.map((s) => (<li key={s.ru}>{s[lang]}</li>))}
          </ul>
          <p>{c.budget}</p>
        </div>
      </div>
    </section>
  );
}
