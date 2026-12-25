import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'pi-about-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().about.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().about.title }}</h1>
        <p class="lead">{{ i18n.t().about.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container about-grid">
        <figure class="portrait">
          <img
            src="/media/works/artist-portrait-1080.webp"
            srcset="/media/works/artist-portrait-480.webp 480w, /media/works/artist-portrait-1080.webp 1080w"
            sizes="(max-width: 900px) 100vw, 42vw"
            alt="Pavel Ilava official portrait"
          />
          <figcaption class="eyebrow">{{ i18n.t().about.portraitCaption }}</figcaption>
        </figure>
        <div class="bio">
          <h2 class="serif">{{ i18n.t().about.statementTitle }}</h2>
          <p>{{ i18n.t().about.statementP1 }}</p>
          <p>{{ i18n.t().about.statementP2 }}</p>
          <p>{{ i18n.t().about.statementP3 }}</p>
          <div class="cities-card">
            <div class="eyebrow">{{ i18n.t().about.citiesTitle }}</div>
            <p class="cities-list serif">{{ i18n.t().citiesStrip }}</p>
            <p class="cities-note">{{ i18n.t().about.citiesNote }}</p>
          </div>
          <div style="margin-top:2rem;">
            <a [routerLink]="i18n.link('contact')" class="btn btn--primary">{{ i18n.t().hero.requestQuote }}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().about.atelierEyebrow }}</div>
        <h2 class="serif sec-h">{{ i18n.t().about.atelierTitle }}</h2>
        <p class="sec-lead">{{ i18n.t().about.atelierLead }}</p>
        <div class="atelier-grid">
          <figure><img src="/media/works/atelier-table-sunlight-1080.webp" alt="Solid wood studio table" loading="lazy" /></figure>
          <figure><img src="/media/works/atelier-joinery-detail-1080.webp" alt="Mortise and tenon joinery detail" loading="lazy" /></figure>
          <figure><img src="/media/works/atelier-table-window-1080.webp" alt="Workshop table under window light" loading="lazy" /></figure>
          <figure class="small-frame"><img src="/media/works/atelier-easel-480.webp" alt="Custom timber easel" loading="lazy" /></figure>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .about-grid { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
    .portrait { margin: 0; }
    .portrait img { width: 100%; border: 1px solid var(--rule); background: var(--stone); }
    .portrait figcaption { margin-top: 0.75rem; }
    .bio h2 { font-size: clamp(2rem, 3.5vw, 2.8rem); margin-bottom: 1.25rem; }
    .bio p { font-size: 1.02rem; color: var(--muted); line-height: 1.78; margin: 0 0 1.2rem; }
    .cities-card { margin-top: 2rem; padding: 1.5rem; background: var(--paper); border: 1px solid var(--rule); }
    .cities-list { font-size: 1.35rem; color: var(--ink) !important; margin: 0.5rem 0 0.4rem !important; letter-spacing: 0.04em; }
    .cities-note { font-size: 0.85rem !important; margin: 0 !important; color: var(--slate) !important; }
    .sec-h { font-size: clamp(2rem, 3.5vw, 2.8rem); margin: 0.5rem 0 0.75rem; }
    .sec-lead { color: var(--muted); max-width: 62ch; margin: 0 0 2.25rem; }
    .atelier-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
    .atelier-grid figure { margin: 0; border: 1px solid var(--rule); overflow: hidden; aspect-ratio: 4/3; background: var(--stone); }
    .atelier-grid img { width: 100%; height: 100%; object-fit: cover; }
    @media (max-width: 900px) {
      .about-grid { grid-template-columns: 1fr; }
      .atelier-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `],
})
export class AboutPage {
  readonly i18n = inject(I18nService);
}
