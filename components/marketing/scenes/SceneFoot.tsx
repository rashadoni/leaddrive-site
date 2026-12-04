'use client';

import type { Lang } from '@/lib/product-map';

const PAUSE = { az: ['Dayandır', 'Davam et'], ru: ['Пауза', 'Продолжить'], en: ['Pause', 'Play'] } as const;
export const SAMPLE = { az: 'Adlar və rəqəmlər uydurmadır', ru: 'Имена и цифры выдуманы', en: 'Names and figures are made up' } as const;

/** The line under every live scene: where the story is now, the sample-data note, and the pause button. */
export function SceneFoot({ lang, steps, step, stopped, toggle }: { lang: Lang; steps: readonly string[]; step: number; stopped: boolean; toggle: () => void }) {
  return (
    <div className="ls-foot">
      <ol className="ls-steps">{steps.map((s, i) => <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>{s}</li>)}</ol>
      <span className="ls-note">{SAMPLE[lang]}</span>
      <button type="button" className="ls-pp" onClick={toggle} aria-label={PAUSE[lang][stopped ? 1 : 0]} aria-pressed={stopped}>
        {stopped ? <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg> : <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" /></svg>}
      </button>
    </div>
  );
}
