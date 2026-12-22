'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_THEME, THEME_COLOR } from '@/config/site';

export type Theme = 'dark' | 'light';

function readTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' || attr === 'dark' ? attr : DEFAULT_THEME;
}

/** The static export bakes in the default theme's colour; this follows the live theme. */
function syncThemeColor(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readTheme();
    setTheme(initial);
    syncThemeColor(initial);
    setMounted(true);
  }, []);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      syncThemeColor(next);
      try {
        localStorage.setItem('theme', next);
      } catch {
        /* storage unavailable - the attribute still applies for this session */
      }
      return next;
    });
  }, []);

  return { theme, toggle, mounted };
}
