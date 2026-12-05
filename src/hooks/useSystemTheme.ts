import { useState, useEffect } from 'react';

function shouldUseSamsungDark(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const uaBrands: Array<{ brand: string }> =
    (navigator as any).userAgentData?.brands || [];
  const isSamsung =
    /SamsungBrowser/i.test(ua) ||
    uaBrands.some((b) => /Samsung/i.test(b.brand));
  const forcePreview = /[?&]dark=1\b/.test(window.location.search);
  return isSamsung || forcePreview;
}

export function useSystemTheme(): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    shouldUseSamsungDark() ? 'dark' : 'light',
  );

  useEffect(() => {
    const active = shouldUseSamsungDark();
    setTheme(active ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', active);

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', active ? '#1b0a0e' : '#faf2f2');
    }
    const metaScheme = document.getElementById('meta-color-scheme');
    if (metaScheme) {
      metaScheme.setAttribute('content', active ? 'dark' : 'only light');
    }
  }, []);

  return theme;
}
