import { useState, useEffect } from 'react';

function isSamsungOrPreview(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /SamsungBrowser/i.test(navigator.userAgent) ||
    /[?&]dark=1\b/.test(window.location.search)
  );
}

export function useSystemTheme(): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const forcePreview = /[?&]dark=1\b/.test(window.location.search);
    const isSamsung = /SamsungBrowser/i.test(navigator.userAgent);

    if (!isSamsung && !forcePreview) {
      document.documentElement.classList.remove('dark');
      setTheme('light');
      return;
    }

    const applyDark = (isDark: boolean) => {
      setTheme(isDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', isDark);
      const metaTheme = document.getElementById('meta-theme-color');
      if (metaTheme) {
        metaTheme.setAttribute('content', isDark ? '#1b0a0e' : '#faf2f2');
      }
    };

    if (forcePreview) {
      applyDark(true);
      return;
    }

    // Osserva anche se lo script iniziale in index.html attiva 'dark' tramite test Canvas asincrono
    const observer = new MutationObserver(() => {
      const hasDark = document.documentElement.classList.contains('dark');
      setTheme(hasDark ? 'dark' : 'light');
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (mediaQuery.matches) {
      applyDark(true);
    }

    const listener = (e: MediaQueryListEvent) => {
      if (isSamsungOrPreview()) {
        applyDark(e.matches);
      }
    };
    mediaQuery.addEventListener('change', listener);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', listener);
    };
  }, []);

  return theme;
}
