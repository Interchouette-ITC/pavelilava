import { Component, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { I18nService } from '../core/i18n.service';
import { LOCALES, Locale } from '../core/models';

@Component({
  selector: 'pi-locale-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="hdr" [class.hdr--solid]="scrolled() || !isHome() || menuOpen()">
      <div class="hdr__inner container">
        <a [routerLink]="i18n.link()" class="brand" (click)="menuOpen.set(false)">
          <span class="brand__mark">PAVEL ILAVA</span>
        </a>

        <nav class="nav" [class.nav--open]="menuOpen()" aria-label="Primary">
          <a [routerLink]="i18n.link('works')" routerLinkActive="active" (click)="menuOpen.set(false)">{{ i18n.t().nav.works }}</a>
          <a [routerLink]="i18n.link('showroom')" routerLinkActive="active" (click)="menuOpen.set(false)">{{ i18n.t().nav.showroom }}</a>
          <a [routerLink]="i18n.link('commissions')" routerLinkActive="active" (click)="menuOpen.set(false)">{{ i18n.t().nav.commissions }}</a>
          <a [routerLink]="i18n.link('process')" routerLinkActive="active" (click)="menuOpen.set(false)">{{ i18n.t().nav.process }}</a>
          <a [routerLink]="i18n.link('about')" routerLinkActive="active" (click)="menuOpen.set(false)">{{ i18n.t().nav.about }}</a>
          <a href="/wall/" (click)="menuOpen.set(false)">{{ i18n.t().nav.wall }}</a>
          <a [routerLink]="i18n.link('contact')" routerLinkActive="active" class="nav__cta" (click)="menuOpen.set(false)">{{ i18n.t().nav.contact }}</a>
          <div class="locales locales--mobile">
            @for (loc of locales; track loc) {
              <button type="button" [class.active]="i18n.locale() === loc" (click)="switchLocale(loc)">{{ loc.toUpperCase() }}</button>
            }
          </div>
        </nav>

        <div class="hdr__right">
          <div class="locales" role="group" aria-label="Language">
            @for (loc of locales; track loc) {
              <button type="button" [class.active]="i18n.locale() === loc" (click)="switchLocale(loc)">{{ loc.toUpperCase() }}</button>
            }
          </div>
          <button type="button" class="burger" [attr.aria-expanded]="menuOpen()" aria-label="Toggle menu" (click)="menuOpen.set(!menuOpen())">
            <span></span><span></span>
          </button>
        </div>
      </div>
    </header>

    <main>
      <router-outlet />
    </main>

    <footer class="ftr">
      <div class="container ftr__grid">
        <div class="ftr__brand">
          <div class="ftr__mark serif">PAVEL ILAVA</div>
          <p>{{ i18n.t().footer.tagline }}</p>
          <p class="eyebrow eyebrow--light ftr__cities">{{ i18n.t().citiesStrip }}</p>
        </div>
        <div>
          <div class="eyebrow eyebrow--light ftr__h">{{ i18n.t().footer.explore }}</div>
          <ul class="ftr__list">
            <li><a [routerLink]="i18n.link('works')">{{ i18n.t().nav.works }}</a></li>
            <li><a [routerLink]="i18n.link('showroom')">{{ i18n.t().nav.showroom }}</a></li>
            <li><a [routerLink]="i18n.link('about')">{{ i18n.t().nav.about }}</a></li>
            <li><a href="/wall/">{{ i18n.t().nav.wall }}</a></li>
          </ul>
        </div>
        <div>
          <div class="eyebrow eyebrow--light ftr__h">{{ i18n.t().footer.commission }}</div>
          <ul class="ftr__list">
            <li><a [routerLink]="i18n.link('commissions')">{{ i18n.t().nav.commissions }}</a></li>
            <li><a [routerLink]="i18n.link('process')">{{ i18n.t().nav.process }}</a></li>
            <li><a [routerLink]="i18n.link('contact')">{{ i18n.t().nav.contact }}</a></li>
            <li><a [routerLink]="i18n.link('legal')">{{ i18n.t().footer.legalLink }}</a></li>
          </ul>
        </div>
      </div>
      <div class="ftr__bottom">
        <div class="container ftr__bottom-inner">
          <span>{{ copyright() }} <a href="https://interchouette.net/" target="_blank" rel="noopener" class="ftr__itc-link">Interchouette</a></span>
          <a [routerLink]="i18n.link('legal')" class="ftr__itc">{{ i18n.t().footer.handledBy }}</a>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .hdr {
      position: fixed; inset: 0 0 auto 0; z-index: 40;
      color: var(--chalk); background: linear-gradient(to bottom, rgba(22,21,19,0.72), rgba(22,21,19,0));
      transition: background 0.35s var(--ease), color 0.35s var(--ease), border-color 0.35s var(--ease);
      border-bottom: 1px solid transparent;
    }
    .hdr--solid {
      background: rgba(250, 248, 244, 0.96); backdrop-filter: blur(12px);
      color: var(--ink); border-bottom-color: var(--rule);
    }
    .hdr__inner { display: flex; align-items: center; justify-content: space-between; height: 72px; gap: 1.5rem; }
    .brand__mark { font-family: var(--serif); font-size: 1.25rem; font-weight: 500; letter-spacing: 0.2em; white-space: nowrap; }
    .nav { display: flex; align-items: center; gap: 1.75rem; font-size: 0.76rem; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; }
    .nav a { opacity: 0.84; transition: opacity 0.2s, color 0.2s; padding: 0.25rem 0; border-bottom: 1px solid transparent; }
    .nav a:hover, .nav a.active { opacity: 1; border-bottom-color: currentColor; }
    .nav__cta { padding: 0.45rem 0.95rem !important; border: 1px solid currentColor !important; border-radius: var(--radius); }
    .hdr__right { display: flex; align-items: center; gap: 1rem; }
    .locales { display: flex; align-items: center; gap: 0.25rem; }
    .locales button {
      background: none; border: none; color: inherit; opacity: 0.58; cursor: pointer;
      font-size: 0.72rem; font-weight: 500; letter-spacing: 0.1em; padding: 0.3rem 0.38rem;
      border-bottom: 1px solid transparent; transition: opacity 0.2s;
    }
    .locales button:hover, .locales button.active { opacity: 1; border-bottom-color: var(--terracotta); }
    .locales--mobile { display: none; }
    .burger { display: none; background: none; border: 1px solid currentColor; width: 38px; height: 34px; cursor: pointer; flex-direction: column; align-items: center; justify-content: center; gap: 5px; color: inherit; }
    .burger span { display: block; width: 16px; height: 1px; background: currentColor; }

    .ftr { background: var(--charcoal); color: var(--chalk); margin-top: 0; }
    .ftr__grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 3rem; padding: 4.5rem clamp(1.25rem, 4vw, 3rem) 3.5rem; }
    .ftr__mark { font-size: 1.5rem; letter-spacing: 0.22em; margin-bottom: 1rem; }
    .ftr__brand p { color: rgba(245, 241, 234, 0.72); max-width: 44ch; font-size: 0.92rem; margin: 0 0 1rem; }
    .ftr__cities { font-size: 0.65rem; letter-spacing: 0.18em; }
    .ftr__h { margin-bottom: 1.1rem; }
    .ftr__list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; font-size: 0.9rem; color: rgba(245, 241, 234, 0.8); }
    .ftr__list a:hover { color: #fff; text-decoration: underline; text-underline-offset: 4px; }
    .ftr__bottom { border-top: 1px solid var(--rule-light); padding: 1.35rem 0; font-size: 0.76rem; color: rgba(245, 241, 234, 0.6); }
    .ftr__bottom-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
    .ftr__itc:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
    .ftr__itc-link { color: inherit; text-decoration: underline; text-decoration-color: rgba(245, 241, 234, 0.35); text-underline-offset: 3px; }
    .ftr__itc-link:hover { color: #fff; text-decoration-color: #fff; }

    @media (max-width: 980px) {
      .nav {
        position: fixed; inset: 72px 0 auto 0; background: var(--paper); color: var(--ink);
        flex-direction: column; align-items: flex-start; padding: 1.75rem clamp(1.25rem, 4vw, 3rem) 2.25rem;
        border-bottom: 1px solid var(--rule); gap: 1.1rem; display: none;
      }
      .nav--open { display: flex; }
      .locales { display: none; }
      .locales--mobile { display: flex; padding-top: 0.75rem; border-top: 1px solid var(--rule); width: 100%; gap: 0.8rem; }
      .burger { display: flex; }
      .ftr__grid { grid-template-columns: 1fr; gap: 2rem; }
    }
  `],
})
export class LocaleShellComponent implements OnInit {
  /** Footer copyright with the current year, so it never goes stale. */
  copyright(): string {
    return this.i18n.t().footer.copyright.replace(/\b20\d{2}\b/, String(new Date().getFullYear()));
  }

  readonly i18n = inject(I18nService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly locales = LOCALES;
  readonly scrolled = signal(false);
  readonly isHome = signal(true);
  readonly menuOpen = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 48);
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((pm) => {
      const raw = pm.get('lang') ?? 'en';
      if (!(LOCALES as readonly string[]).includes(raw)) {
        void this.router.navigate(['/en'], { replaceUrl: true });
        return;
      }
      this.i18n.setLocale(raw as Locale);
    });
    this.checkHome();
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.checkHome();
      this.i18n.updateHreflang();
      this.menuOpen.set(false);
    });
  }

  private checkHome(): void {
    const parts = this.router.url.split('?')[0].split('/').filter(Boolean);
    this.isHome.set(parts.length <= 1);
  }

  switchLocale(next: Locale): void {
    const [pathPart, qs] = this.router.url.split('?');
    const parts = pathPart.split('/').filter(Boolean);
    const rest = (LOCALES as readonly string[]).includes(parts[0] ?? '') ? parts.slice(1) : parts;
    this.i18n.setLocale(next);
    const target = ['/', next, ...rest].join('/').replace(/\/+/g, '/');
    void this.router.navigateByUrl(qs ? `${target}?${qs}` : target);
    this.menuOpen.set(false);
  }
}
