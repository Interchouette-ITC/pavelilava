import { Component, OnDestroy, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, Collection, Slide, pickI18n, primarySrc, responsiveSrcSet } from '../core/models';

@Component({
  selector: 'pi-home-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero" (touchstart)="onTouchStart($event)" (touchend)="onTouchEnd($event)">
      @for (slide of slides(); track slide.id; let idx = $index) {
        <div class="hero__slide" [class.active]="idx === activeSlide()">
          <img
            [src]="primary(slide.image_key, slide.image_max_width)"
            [srcset]="srcset(slide.image_key, slide.image_max_width)"
            sizes="100vw"
            [alt]="pick(slide.headline_i18n)"
            class="hero__img"
            [class.zoom]="idx === activeSlide() && !paused()"
          />
          <div class="hero__scrim"></div>
          <div class="container hero__content">
            <div class="eyebrow eyebrow--light">{{ i18n.t().intakeStrip }}</div>
            <h1 class="hero__title serif">{{ pick(slide.headline_i18n) }}</h1>
            <p class="hero__sub">{{ pick(slide.subtitle_i18n) }}</p>
            <div class="hero__actions">
              <a [routerLink]="i18n.link(slide.cta_route)" class="btn btn--primary">{{ i18n.t().hero.viewProject }}</a>
              <a [routerLink]="i18n.link('contact')" class="btn btn--outline-light">{{ i18n.t().hero.requestQuote }}</a>
            </div>
            <div class="hero__caption">{{ pick(slide.caption_i18n) }}</div>
          </div>
        </div>
      }

      @if (slides().length > 1) {
        <div class="hero__controls container">
          <div class="hero__counter tabular">
            {{ (activeSlide() + 1).toString().padStart(2, '0') }} / {{ slides().length.toString().padStart(2, '0') }}
          </div>
          <div class="hero__dots">
            @for (slide of slides(); track slide.id; let idx = $index) {
              <button type="button" [class.active]="idx === activeSlide()" [attr.aria-label]="'Slide ' + (idx + 1)" (click)="go(idx)"></button>
            }
          </div>
          <div class="hero__btns">
            <button type="button" (click)="prev()" [attr.aria-label]="i18n.t().hero.prev">←</button>
            <button type="button" (click)="togglePause()">{{ paused() ? i18n.t().hero.play : i18n.t().hero.pause }}</button>
            <button type="button" (click)="next()" [attr.aria-label]="i18n.t().hero.next">→</button>
          </div>
        </div>
      }
    </section>

    <div class="city-strip">
      <div class="container city-strip__inner">
        <span class="eyebrow">{{ i18n.t().citiesStrip }}</span>
        <span class="city-strip__sep">·</span>
        <span class="city-strip__intake">{{ i18n.t().intakeStrip }}</span>
      </div>
    </div>

    <section class="section">
      <div class="container manifesto">
        <div>
          <div class="eyebrow">{{ i18n.t().home.manifestoEyebrow }}</div>
          <h2 class="serif manifesto__h">{{ i18n.t().home.manifestoTitle }}</h2>
        </div>
        <div class="manifesto__copy">
          <p>{{ i18n.t().home.manifestoBody }}</p>
          <p>{{ i18n.t().home.manifestoBody2 }}</p>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head">
          <div>
            <div class="eyebrow">{{ i18n.t().home.collectionsEyebrow }}</div>
            <h2 class="serif sec-title">{{ i18n.t().home.collectionsTitle }}</h2>
          </div>
          <a [routerLink]="i18n.link('works')" class="text-link">{{ i18n.t().home.viewAllWorks }} →</a>
        </div>
        <div class="col-grid">
          @for (c of collections(); track c.id; let i = $index) {
            <a [routerLink]="i18n.link('works')" [queryParams]="{ collection: c.slug }" class="col-card" [style.--span]="collectionSpan(i)">
              <div class="col-card__media">
                <img [src]="collectionCover(c.slug)" [alt]="pick(c.title_i18n)" loading="lazy" />
              </div>
              <div class="col-card__body">
                <div class="col-card__top">
                  <h3 class="serif">{{ pick(c.title_i18n) }}</h3>
                  <span class="eyebrow tabular">{{ c.artwork_count }}</span>
                </div>
                <p>{{ pick(c.description_i18n) }}</p>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    @if (showroomSample().length > 0) {
      <section class="section">
        <div class="container">
          <div class="sec-head">
            <div>
              <div class="eyebrow">{{ i18n.t().home.showroomEyebrow }}</div>
              <h2 class="serif sec-title">{{ i18n.t().home.showroomTitle }}</h2>
              <p class="sec-lead">{{ i18n.t().home.showroomLead }}</p>
            </div>
            <a [routerLink]="i18n.link('showroom')" class="btn btn--outline btn--sm">{{ i18n.t().home.browseShowroom }}</a>
          </div>
          <div class="sr-grid">
            @for (w of showroomSample(); track w.id) {
              <article class="sr-card">
                <a [routerLink]="i18n.link('works/' + w.slug)" class="sr-card__img-wrap">
                  @if (w.media[0]) {
                    <img [src]="primary(w.media[0].storage_key, w.media[0].max_width)" [alt]="pick(w.title_i18n)" loading="lazy" />
                  }
                </a>
                <div class="sr-card__meta">
                  <span class="badge" [ngClass]="'badge--' + w.availability">{{ availabilityLabel(w.availability) }}</span>
                  <h3 class="serif">{{ pick(w.title_i18n) }}</h3>
                  <p class="sr-card__sub">{{ pick(w.medium_i18n) }}@if (w.year) { · {{ w.year }}}</p>
                  <div class="sr-card__foot">
                    <span class="sr-card__price">{{ i18n.t().showroom.priceOnRequest }}</span>
                    <a [routerLink]="i18n.link('contact')" [queryParams]="{ artwork: w.slug, type: 'artwork_purchase' }" class="text-link">{{ i18n.t().showroom.enquire }} →</a>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>
      </section>
    }

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head">
          <div>
            <div class="eyebrow">{{ i18n.t().home.processEyebrow }}</div>
            <h2 class="serif sec-title">{{ i18n.t().home.processTitle }}</h2>
          </div>
          <a [routerLink]="i18n.link('process')" class="text-link">{{ i18n.t().home.learnProcess }} →</a>
        </div>
        <div class="steps-row">
          @for (st of i18n.t().process.steps; track st.num) {
            <div class="step-item">
              <div class="step-num serif tabular">{{ st.num }}</div>
              <h3>{{ st.title }}</h3>
              <p>{{ st.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="section section--dark cta-band">
      <div class="container cta-band__inner">
        <div>
          <h2 class="serif cta-band__h">{{ i18n.t().home.ctaTitle }}</h2>
          <p>{{ i18n.t().home.ctaBody }}</p>
        </div>
        <a [routerLink]="i18n.link('contact')" class="btn btn--primary">{{ i18n.t().home.ctaButton }}</a>
      </div>
    </section>
  `,
  styles: [`
    .hero { position: relative; height: min(92vh, 880px); min-height: 560px; background: var(--charcoal); overflow: hidden; color: var(--chalk); }
    .hero__slide { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 0.9s var(--ease); }
    .hero__slide.active { opacity: 1; pointer-events: auto; }
    .hero__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.0); transition: transform 8s ease-out; }
    .hero__img.zoom { transform: scale(1.06); }
    .hero__scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(22,21,19,0.82) 0%, rgba(22,21,19,0.34) 48%, rgba(22,21,19,0.45) 100%); }
    .hero__content { position: relative; z-index: 2; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: clamp(5.5rem, 10vh, 7.5rem); gap: 1rem; }
    .hero__title { font-size: clamp(2.8rem, 6.2vw, 5.4rem); max-width: 15ch; line-height: 1.02; color: #fff; }
    .hero__sub { font-size: clamp(1rem, 1.45vw, 1.2rem); max-width: 52ch; color: rgba(245,241,234,0.86); margin: 0; font-weight: 300; }
    .hero__actions { display: flex; flex-wrap: wrap; gap: 0.9rem; margin-top: 0.5rem; }
    .hero__caption { font-size: 0.78rem; letter-spacing: 0.08em; color: rgba(245,241,234,0.68); margin-top: 0.5rem; }
    .hero__controls { position: absolute; left: 0; right: 0; bottom: 1.8rem; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .hero__counter { font-size: 0.75rem; letter-spacing: 0.16em; color: rgba(245,241,234,0.85); }
    .hero__dots { display: flex; gap: 0.5rem; align-items: center; }
    .hero__dots button { width: 28px; height: 2px; background: rgba(245,241,234,0.32); border: none; padding: 0; cursor: pointer; transition: background 0.3s, width 0.3s; }
    .hero__dots button.active { background: #fff; width: 48px; }
    .hero__btns { display: flex; gap: 0.5rem; }
    .hero__btns button { background: rgba(22,21,19,0.45); border: 1px solid rgba(245,241,234,0.32); color: #fff; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; padding: 0.35rem 0.7rem; cursor: pointer; backdrop-filter: blur(6px); }
    .hero__btns button:hover { background: rgba(245,241,234,0.18); }

    .city-strip { border-bottom: 1px solid var(--rule); background: var(--paper); padding: 1.05rem 0; }
    .city-strip__inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.85rem; text-align: center; }
    .city-strip__sep { color: var(--terracotta); }
    .city-strip__intake { font-size: 0.78rem; color: var(--slate); font-weight: 500; letter-spacing: 0.04em; }

    .manifesto { display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
    .manifesto__h { font-size: clamp(2.1rem, 4vw, 3.3rem); margin-top: 0.75rem; }
    .manifesto__copy p { color: var(--muted); font-size: 1.02rem; line-height: 1.75; margin: 0 0 1.1rem; }

    .sec-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 2rem; margin-bottom: 2.5rem; flex-wrap: wrap; }
    .sec-title { font-size: clamp(2rem, 3.6vw, 3rem); margin-top: 0.5rem; }
    .sec-lead { color: var(--muted); max-width: 58ch; margin: 0.6rem 0 0; }
    .text-link { font-size: 0.78rem; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; border-bottom: 1px solid currentColor; padding-bottom: 2px; transition: color 0.2s; }
    .text-link:hover { color: var(--terracotta); }

    /* 12-column grid: each row is filled evenly (5 cards -> 3 + 2), see collectionSpan(). */
    .col-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1.75rem; }
    .col-grid .col-card { grid-column: span var(--span, 4); }
    .col-card { display: flex; flex-direction: column; background: var(--chalk); border: 1px solid var(--rule); transition: transform 0.35s var(--ease); }
    .col-card:hover { transform: translateY(-3px); }
    /* Fixed height so wider cards on a shorter row keep the same image height. */
    .col-card__media { height: clamp(190px, 17vw, 250px); overflow: hidden; background: var(--stone); }
    .col-card__media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s var(--ease); }
    .col-card:hover .col-card__media img { transform: scale(1.04); }
    .col-card__body { padding: 1.25rem; }
    .col-card__top { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; margin-bottom: 0.4rem; }
    .col-card h3 { font-size: 1.45rem; }
    .col-card p { margin: 0; font-size: 0.88rem; color: var(--muted); line-height: 1.55; }

    .sr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.75rem; }
    .sr-card { display: flex; flex-direction: column; }
    .sr-card__img-wrap { aspect-ratio: 4/5; overflow: hidden; background: var(--stone); border: 1px solid var(--rule); }
    .sr-card__img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.55s var(--ease); }
    .sr-card:hover .sr-card__img-wrap img { transform: scale(1.03); }
    .sr-card__meta { padding-top: 1rem; display: flex; flex-direction: column; gap: 0.45rem; }
    .sr-card__meta h3 { font-size: 1.5rem; }
    .sr-card__sub { margin: 0; font-size: 0.85rem; color: var(--muted); }
    .sr-card__foot { display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; border-top: 1px solid var(--rule); margin-top: 0.25rem; gap: 0.5rem; flex-wrap: wrap; }
    .sr-card__price { font-size: 0.78rem; color: var(--muted); font-style: italic; }

    .steps-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.5rem; }
    .step-item { border-top: 1px solid var(--ink); padding-top: 1.2rem; }
    .step-num { font-size: 2rem; color: var(--terracotta); margin-bottom: 0.5rem; }
    .step-item h3 { font-family: var(--sans); font-size: 0.9rem; font-weight: 600; margin: 0 0 0.4rem; }
    .step-item p { font-size: 0.85rem; color: var(--muted); margin: 0; line-height: 1.55; }

    .cta-band__inner { display: flex; justify-content: space-between; align-items: center; gap: 2rem; flex-wrap: wrap; }
    .cta-band__h { font-size: clamp(2rem, 3.8vw, 3rem); color: #fff; margin-bottom: 0.65rem; max-width: 24ch; }
    .cta-band p { margin: 0; color: rgba(245,241,234,0.76); max-width: 56ch; }

    @media (max-width: 1024px) {
      .steps-row { grid-template-columns: repeat(2, 1fr); }
      .col-grid { grid-template-columns: repeat(2, 1fr); }
      .col-grid .col-card { grid-column: span 1; }
      /* An odd last card fills the row instead of sitting alone. */
      .col-grid .col-card:last-child:nth-child(odd) { grid-column: span 2; }
      .col-card__media { height: auto; aspect-ratio: 4/3; }
      .sr-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 760px) {
      .manifesto { grid-template-columns: 1fr; }
      .steps-row { grid-template-columns: 1fr; }
      .col-grid { grid-template-columns: 1fr; }
      .col-grid .col-card,
      .col-grid .col-card:last-child:nth-child(odd) { grid-column: span 1; }
      .sr-grid { grid-template-columns: 1fr; }
      .hero__controls { flex-wrap: wrap; }
    }
  `],
})
export class HomePage implements OnInit, OnDestroy {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  readonly slides = signal<Slide[]>([]);
  readonly collections = signal<Collection[]>([]);
  readonly showroomSample = signal<Artwork[]>([]);
  readonly activeSlide = signal(0);
  readonly paused = signal(false);
  private timer?: ReturnType<typeof setInterval>;
  private touchStartX = 0;

  ngOnInit(): void {
    this.api.getSlides().subscribe({ next: (s) => this.slides.set(s) });
    this.api.getCollections().subscribe({ next: (c) => this.collections.set(c) });
    this.api.getArtworks({ forSale: true }).subscribe({
      next: (list) => this.showroomSample.set(list.filter((w) => w.availability !== 'sold').slice(0, 4)),
    });
    this.timer = setInterval(() => {
      if (!this.paused() && this.slides().length > 1) this.next();
    }, 6500);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(ev: KeyboardEvent): void {
    if (this.slides().length <= 1) return;
    if (ev.key === 'ArrowRight') this.next();
    if (ev.key === 'ArrowLeft') this.prev();
  }

  onTouchStart(ev: TouchEvent): void { this.touchStartX = ev.changedTouches[0]?.clientX ?? 0; }
  onTouchEnd(ev: TouchEvent): void {
    const dx = (ev.changedTouches[0]?.clientX ?? 0) - this.touchStartX;
    if (Math.abs(dx) > 45) { dx < 0 ? this.next() : this.prev(); }
  }

  go(i: number): void { this.activeSlide.set(i); }
  next(): void { const n = this.slides().length; if (n) this.activeSlide.set((this.activeSlide() + 1) % n); }
  prev(): void { const n = this.slides().length; if (n) this.activeSlide.set((this.activeSlide() - 1 + n) % n); }
  togglePause(): void { this.paused.set(!this.paused()); }

  pick(t: Parameters<typeof pickI18n>[0]): string { return pickI18n(t, this.i18n.locale()); }
  primary(k: string, mw: number): string { return primarySrc(k, mw); }
  srcset(k: string, mw: number): string { return responsiveSrcSet(k, mw); }

  /**
   * Desktop span on a 12-column grid so every row is filled.
   * Rows hold at most 4 cards, and cards are spread evenly across rows:
   * 5 -> 3 + 2, 6 -> 3 + 3, 7 -> 4 + 3, 8 -> 4 + 4.
   */
  collectionSpan(index: number): number {
    const n = this.collections().length;
    if (n <= 0) return 12;
    const rows = Math.ceil(n / 4);
    const base = Math.floor(n / rows);
    const extra = n % rows;
    let start = 0;
    for (let r = 0; r < rows; r++) {
      const size = base + (r < extra ? 1 : 0);
      if (index < start + size) return Math.max(1, Math.floor(12 / size));
      start += size;
    }
    return 4;
  }

  collectionCover(slug: string): string {
    const map: Record<string, string> = {
      'murals-frescoes': '/media/works/fresco-madonna-ochre-1080.webp',
      'canvases-panels': '/media/works/floral-crown-portrait-1080.webp',
      'painted-objects': '/media/works/box-two-figures-1080.webp',
      'works-on-paper': '/media/works/study-silver-portrait-1080.webp',
      'atelier-craft': '/media/works/atelier-table-sunlight-1080.webp',
    };
    return map[slug] ?? '/media/works/cavalry-horizon-1080.webp';
  }

  availabilityLabel(av: string): string {
    if (av === 'available') return this.i18n.t().showroom.available;
    if (av === 'on_request') return this.i18n.t().showroom.onRequest;
    return this.i18n.t().showroom.sold;
  }
}
