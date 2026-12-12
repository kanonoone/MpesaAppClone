import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { en, TKey } from './en';
import { sw } from './sw';
import type { Lang } from '@/data/types';

const DICTS: Record<Lang, Record<TKey, string>> = { en, sw };

export type TFn = (key: TKey, vars?: Record<string, string | number>) => string;

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>): string {
  let s = DICTS[lang][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{{${k}}}`).join(String(v));
  return s;
}

/** Accepts an arbitrary string key (e.g. one coming from a DomainError) and falls back safely. */
export function isTKey(key: string): key is TKey {
  return key in en;
}

const Ctx = createContext<{ lang: Lang; t: TFn }>({ lang: 'en', t: (k, v) => translate('en', k, v) });

export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = useCallback<TFn>((k, v) => translate(lang, k, v), [lang]);
  const value = useMemo(() => ({ lang, t }), [lang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
export type { TKey };
