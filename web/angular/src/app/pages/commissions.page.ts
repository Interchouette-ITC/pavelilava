import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'pi-commissions-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().commissions.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().commissions.title }}</h1>
        <p class="lead">{{ i18n.t().commissions.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="area-banner">
          <div class="eyebrow">{{ i18n.t().commissions.serviceAreaTitle }}</div>
          <p>{{ i18n.t().commissions.serviceAreaBody }}</p>
        </div>

        <div class="visual-pair">
          <figure>
            <img src="/media/works/fresco-madonna-ochre-1080.webp" alt="Fresco study on plaster" />
          </figure>
          <figure>
            <img src="/media/works/icon-mural-scaffold-1080.webp" alt="In-situ mural execution from scaffold" />
          </figure>
        </div>

        <div style="margin-top:4rem;">
          <div class="eyebrow">{{ i18n.t().commissions.packagesEyebrow }}</div>
          <h2 class="serif sec-h">{{ i18n.t().commissions.packagesTitle }}</h2>
          <div class="pkg-grid">
            @for (p of i18n.t().commissions.packages; track p.name) {
              <article class="pkg-card">
                <div class="eyebrow">{{ p.audience }}</div>
                <h3 class="serif">{{ p.name }}</h3>
                <div class="pkg-price tabular">{{ p.price }}</div>
                <div class="pkg-scope">{{ p.scope }}</div>
                <p>{{ p.desc }}</p>
                <a [routerLink]="i18n.link('contact')" [queryParams]="{ type: 'trowel_wall' }" class="btn btn--outline btn--sm">{{ i18n.t().commissions.ctaBtn }}</a>
              </article>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <h2 class="serif sec-h">{{ i18n.t().commissions.reassurancesTitle }}</h2>
        <div class="re-grid">
          @for (r of i18n.t().commissions.reassurances; track r.title) {
            <div class="re-card">
              <h3>{{ r.title }}</h3>
              <p>{{ r.desc }}</p>
            </div>
          }
        </div>
        <div class="cta-row">
          <h3 class="serif">{{ i18n.t().commissions.ctaTitle }}</h3>
          <a [routerLink]="i18n.link('contact')" class="btn btn--primary">{{ i18n.t().commissions.ctaBtn }}</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .area-banner { border-left: 3px solid var(--terracotta); background: var(--paper); border-top: 1px solid var(--rule); border-right: 1px solid var(--rule); border-bottom: 1px solid var(--rule); padding: 1.5rem 1.75rem; margin-bottom: 3rem; max-width: 78ch; }
    .area-banner p { margin: 0.45rem 0 0; color: var(--muted); font-size: 0.95rem; }
    .visual-pair { display: grid; grid-template-columns: 1.6fr 1fr; gap: 1.5rem; }
    .visual-pair figure { margin: 0; border: 1px solid var(--rule); overflow: hidden; background: var(--stone); aspect-ratio: 16/10; }
    .visual-pair img { width: 100%; height: 100%; object-fit: cover; }
    .sec-h { font-size: clamp(2rem, 3.6vw, 2.9rem); margin: 0.5rem 0 2rem; }
    .pkg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
    .pkg-card { background: var(--paper); border: 1px solid var(--rule); padding: 1.85rem; display: flex; flex-direction: column; gap: 0.7rem; }
    .pkg-card h3 { font-size: 1.75rem; }
    .pkg-price { font-size: 1.05rem; font-weight: 600; color: var(--terracotta); }
    .pkg-scope { font-size: 0.82rem; font-weight: 500; color: var(--slate); }
    .pkg-card p { font-size: 0.9rem; color: var(--muted); margin: 0 0 0.75rem; flex: 1; }
    .re-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
    .re-card { border-top: 1px solid var(--ink); padding-top: 1.2rem; }
    .re-card h3 { font-size: 1rem; margin: 0 0 0.5rem; }
    .re-card p { font-size: 0.9rem; color: var(--muted); margin: 0; }
    .cta-row { margin-top: 3.5rem; padding-top: 2rem; border-top: 1px solid var(--rule); display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
    .cta-row h3 { font-size: 1.9rem; margin: 0; }
    @media (max-width: 820px) { .visual-pair, .re-grid { grid-template-columns: 1fr; } }
  `],
})
export class CommissionsPage {
  readonly i18n = inject(I18nService);
}
