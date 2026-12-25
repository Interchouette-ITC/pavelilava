import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'pi-process-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().process.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().process.title }}</h1>
        <p class="lead">{{ i18n.t().process.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container proc-layout">
        <div class="steps">
          @for (st of i18n.t().process.steps; track st.num) {
            <article class="step">
              <div class="step__num serif tabular">{{ st.num }}</div>
              <div>
                <h2 class="serif">{{ st.title }}</h2>
                <p>{{ st.desc }}</p>
              </div>
            </article>
          }
        </div>
        <figure class="proc-img">
          <img src="/media/works/artist-at-wall-1080.webp" alt="Artist painting high on a plaster wall" />
        </figure>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container faq-wrap">
        <h2 class="serif faq-h">{{ i18n.t().process.faqTitle }}</h2>
        @for (item of i18n.t().process.faqs; track item.q; let idx = $index) {
          <div class="faq-item">
            <button type="button" class="faq-q" (click)="openIdx.set(openIdx() === idx ? null : idx)" [attr.aria-expanded]="openIdx() === idx">
              <span>{{ item.q }}</span>
              <span class="faq-plus">{{ openIdx() === idx ? '−' : '+' }}</span>
            </button>
            @if (openIdx() === idx) {
              <p class="faq-a">{{ item.a }}</p>
            }
          </div>
        }
        <div style="margin-top:2.5rem;">
          <a [routerLink]="i18n.link('contact')" class="btn btn--primary">{{ i18n.t().hero.requestQuote }}</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .proc-layout { display: grid; grid-template-columns: 1.3fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
    .steps { display: grid; gap: 0; }
    .step { display: grid; grid-template-columns: 68px 1fr; gap: 1.5rem; padding: 1.8rem 0; border-bottom: 1px solid var(--rule); align-items: start; }
    .step:first-child { border-top: 1px solid var(--rule); }
    .step__num { font-size: 2.3rem; color: var(--terracotta); line-height: 1; }
    .step h2 { font-size: 1.65rem; margin-bottom: 0.45rem; }
    .step p { margin: 0; color: var(--muted); font-size: 0.95rem; line-height: 1.65; }
    .proc-img { margin: 0; border: 1px solid var(--rule); background: var(--stone); }
    .proc-img img { width: 100%; height: auto; }
    .faq-wrap { max-width: 820px; }
    .faq-h { font-size: 2.4rem; margin-bottom: 1.75rem; }
    .faq-item { border-bottom: 1px solid var(--rule); }
    .faq-q { width: 100%; background: none; border: none; padding: 1.25rem 0; display: flex; justify-content: space-between; align-items: center; text-align: left; font-size: 1.02rem; font-weight: 500; color: var(--ink); cursor: pointer; gap: 1rem; }
    .faq-plus { font-size: 1.3rem; color: var(--terracotta); }
    .faq-a { margin: 0 0 1.25rem; color: var(--muted); font-size: 0.95rem; line-height: 1.65; }
    @media (max-width: 860px) { .proc-layout { grid-template-columns: 1fr; } }
  `],
})
export class ProcessPage {
  readonly i18n = inject(I18nService);
  readonly openIdx = signal<number | null>(0);
}
