import { Injectable, computed, signal } from '@angular/core';
import { DICT, SiteDict } from './i18n';
import { LOCALES, Locale } from './models';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly locale = signal<Locale>('en');
  readonly t = computed<SiteDict>(() => DICT[this.locale()]);

  setLocale(next: string | Locale): void {
    const valid = (LOCALES as readonly string[]).includes(next) ? (next as Locale) : 'en';
    this.locale.set(valid);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = valid;
      this.updateHreflang();
    }
    try {
      localStorage.setItem('pi_locale', valid);
    } catch { /* ignore storage errors */ }
  }

  detectInitial(): Locale {
    try {
      const saved = localStorage.getItem('pi_locale');
      if (saved && (LOCALES as readonly string[]).includes(saved)) return saved as Locale;
    } catch { /* ignore */ }
    if (typeof navigator !== 'undefined') {
      const lang = (navigator.language || 'en').slice(0, 2).toLowerCase();
      if ((LOCALES as readonly string[]).includes(lang)) return lang as Locale;
    }
    return 'en';
  }

  link(subpath = ''): string {
    const clean = subpath.replace(/^\/+/, '');
    return clean ? `/${this.locale()}/${clean}` : `/${this.locale()}`;
  }

  updateHreflang(): void {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('link[data-pi-hreflang]').forEach((el) => el.remove());
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const rest = (LOCALES as readonly string[]).includes(pathParts[0] ?? '') ? pathParts.slice(1).join('/') : pathParts.join('/');
    const origin = window.location.origin;
    for (const loc of LOCALES) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = loc;
      link.href = `${origin}/${loc}${rest ? '/' + rest : ''}`;
      link.setAttribute('data-pi-hreflang', '1');
      document.head.appendChild(link);
    }
    const xdef = document.createElement('link');
    xdef.rel = 'alternate';
    xdef.hreflang = 'x-default';
    xdef.href = `${origin}/en${rest ? '/' + rest : ''}`;
    xdef.setAttribute('data-pi-hreflang', '1');
    document.head.appendChild(xdef);
  }
}
