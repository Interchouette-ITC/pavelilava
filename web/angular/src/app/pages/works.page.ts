import { Component, OnDestroy, OnInit, computed, effect, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, Collection, pickI18n, primarySrc, responsiveSrcSet } from '../core/models';

@Component({
  selector: 'pi-works-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().works.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().works.title }}</h1>
        <p class="lead">{{ i18n.t().works.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="toolbar">
          <div class="pill-tabs" role="tablist">
            <button type="button" class="pill-tab" [class.active]="!selectedCollection()" (click)="filterCollection(null)">{{ i18n.t().works.all }}</button>
            @for (c of collections(); track c.id) {
              <button type="button" class="pill-tab" [class.active]="selectedCollection() === c.slug" (click)="filterCollection(c.slug)">{{ pick(c.title_i18n) }}</button>
            }
          </div>
          <div class="view-toggle">
            <button type="button" [class.active]="view() === 'masonry'" (click)="view.set('masonry')">{{ i18n.t().works.viewMasonry }}</button>
            <button type="button" [class.active]="view() === 'filmstrip'" (click)="view.set('filmstrip')">{{ i18n.t().works.viewFilmstrip }}</button>
          </div>
        </div>

        @if (view() === 'masonry') {
          <div class="masonry">
            @for (w of filtered(); track w.id; let i = $index) {
              <figure class="masonry__item">
                <a class="card-link" [href]="i18n.link('works/' + w.slug)" (click)="onCardClick($event, i)">
                @if (w.media[0]) {
                  <img
                    [src]="primary(w.media[0].storage_key, w.media[0].max_width)"
                    [srcset]="srcset(w.media[0].storage_key, w.media[0].max_width)"
                    sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    [alt]="pick(w.title_i18n)"
                    loading="lazy"
                  />
                }
                <figcaption>
                  <div class="cap-title serif">{{ pick(w.title_i18n) }}</div>
                  <div class="cap-meta">{{ pick(w.medium_i18n) }}@if (w.year) { · {{ w.year }}}</div>
                </figcaption>
                </a>
              </figure>
            }
          </div>
        } @else {
          <div class="filmstrip" role="region" aria-label="Editorial filmstrip">
            @for (w of filtered(); track w.id; let i = $index) {
              <figure class="film-frame">
                <a class="card-link" [href]="i18n.link('works/' + w.slug)" (click)="onCardClick($event, i)">
                @if (w.media[0]) {
                  <img [src]="primary(w.media[0].storage_key, w.media[0].max_width)" [alt]="pick(w.title_i18n)" loading="lazy" />
                }
                <figcaption>
                  <span class="eyebrow tabular">{{ (i + 1).toString().padStart(2, '0') }}</span>
                  <div class="cap-title serif">{{ pick(w.title_i18n) }}</div>
                  <div class="cap-meta">{{ pick(w.medium_i18n) }}@if (w.year) { · {{ w.year }}}</div>
                </figcaption>
                </a>
              </figure>
            }
          </div>
        }
      </div>
    </section>

    @if (lightboxWork(); as w) {
      <div class="lb" role="dialog" aria-modal="true" (click)="closeLightbox()" (touchstart)="onTouchStart($event)" (touchend)="onTouchEnd($event)">
        <div class="lb__inner" (click)="$event.stopPropagation()">
          <button type="button" class="lb__close" (click)="closeLightbox()" [attr.aria-label]="i18n.t().works.close">×</button>
          <div class="lb__stage" [class.zoomed]="zoomed()" (click)="zoomed.set(!zoomed())">
            @if (w.media[0]) {
              <img [src]="primary(w.media[0].storage_key, w.media[0].max_width)" [alt]="pick(w.title_i18n)" />
            }
          </div>
          <aside class="lb__side">
            <div class="eyebrow eyebrow--light tabular">{{ w.reference_code }} · {{ (lightboxIndex()! + 1) }}/{{ filtered().length }}</div>
            <h2 class="serif">{{ pick(w.title_i18n) }}</h2>
            <p class="lb__story">{{ pick(w.story_i18n) }}</p>
            <dl class="lb__specs">
              <div><dt>{{ i18n.t().detail.medium }}</dt><dd>{{ pick(w.medium_i18n) }}</dd></div>
              @if (w.year) { <div><dt>{{ i18n.t().detail.year }}</dt><dd class="tabular">{{ w.year }}</dd></div> }
              @if (w.surface) { <div><dt>{{ i18n.t().detail.surface }}</dt><dd>{{ w.surface }}</dd></div> }
              @if (w.width_cm && w.height_cm) { <div><dt>{{ i18n.t().detail.dimensions }}</dt><dd class="tabular">{{ w.height_cm }} × {{ w.width_cm }} cm</dd></div> }
            </dl>
            <div class="lb__actions">
              <button type="button" class="btn btn--outline-light btn--sm" (click)="zoomed.set(!zoomed())">{{ zoomed() ? i18n.t().works.zoomOut : i18n.t().works.zoomIn }}</button>
              <button type="button" class="btn btn--outline-light btn--sm" (click)="copyDeepLink(w.slug)">{{ copied() ? i18n.t().works.linkCopied : i18n.t().works.copyLink }}</button>
              <a [routerLink]="i18n.link('works/' + w.slug)" class="btn btn--outline-light btn--sm">{{ i18n.t().works.openDetail }}</a>
              @if (w.for_sale && w.availability !== 'sold') {
                <a [routerLink]="i18n.link('contact')" [queryParams]="{ artwork: w.slug, type: 'artwork_purchase' }" class="btn btn--primary btn--sm">{{ i18n.t().detail.enquirePiece }}</a>
              }
            </div>
            <div class="lb__nav">
              <button type="button" (click)="lbPrev()">← {{ i18n.t().hero.prev }}</button>
              <button type="button" (click)="lbNext()">{{ i18n.t().hero.next }} →</button>
            </div>
          </aside>
        </div>
      </div>
    }
  `,
  styles: [`
    .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 2.5rem; flex-wrap: wrap; }
    .view-toggle { display: inline-flex; border: 1px solid var(--rule); border-radius: var(--radius); overflow: hidden; }
    .view-toggle button { background: transparent; border: none; padding: 0.45rem 0.9rem; font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; color: var(--muted); }
    .view-toggle button.active { background: var(--ink); color: var(--chalk); }

    .masonry { columns: 3 280px; column-gap: 1.75rem; }
    .card-link { display: block; color: inherit; text-decoration: none; }
    .masonry__item { break-inside: avoid; margin: 0 0 2rem; cursor: pointer; }
    .masonry__item img { width: 100%; height: auto; border: 1px solid var(--rule); background: var(--stone); transition: opacity 0.3s, transform 0.45s var(--ease); }
    .masonry__item:hover img { opacity: 0.92; transform: translateY(-2px); }
    figcaption { padding: 0.7rem 0 0; }
    .cap-title { font-size: 1.32rem; }
    .cap-meta { font-size: 0.8rem; color: var(--muted); margin-top: 0.15rem; }

    .filmstrip { display: flex; gap: 2rem; overflow-x: auto; padding-bottom: 1.5rem; scroll-snap-type: x mandatory; }
    .film-frame { flex: 0 0 auto; width: clamp(280px, 38vw, 460px); margin: 0; scroll-snap-align: start; cursor: pointer; }
    .film-frame img { height: 62vh; max-height: 520px; width: 100%; object-fit: contain; background: var(--charcoal); padding: 1.25rem; }

    .lb { position: fixed; inset: 0; z-index: 100; background: rgba(16, 15, 13, 0.96); color: var(--chalk); display: flex; align-items: center; justify-content: center; padding: 1.5rem; overscroll-behavior: contain; touch-action: pan-y; }
    .lb__inner { position: relative; width: 100%; max-width: 1320px; height: 90vh; display: grid; grid-template-columns: 1fr 340px; gap: 2rem; align-items: center; }
    .lb__close { position: absolute; top: -0.25rem; right: 0; background: none; border: none; color: #fff; font-size: 2.2rem; cursor: pointer; line-height: 1; z-index: 5; }
    .lb__stage { height: 84vh; display: flex; align-items: center; justify-content: center; overflow: auto; cursor: zoom-in; }
    .lb__stage.zoomed { cursor: zoom-out; }
    .lb__stage img { max-height: 100%; max-width: 100%; object-fit: contain; transition: transform 0.35s var(--ease); }
    .lb__stage.zoomed img { transform: scale(1.65); }
    .lb__side { display: flex; flex-direction: column; gap: 1rem; padding-right: 1rem; }
    .lb__side h2 { font-size: 2.1rem; color: #fff; }
    .lb__story { font-size: 0.9rem; color: rgba(245,241,234,0.78); margin: 0; line-height: 1.65; }
    .lb__specs { display: grid; gap: 0.5rem; margin: 0; border-top: 1px solid var(--rule-light); padding-top: 0.9rem; font-size: 0.84rem; }
    .lb__specs div { display: flex; justify-content: space-between; gap: 0.75rem; }
    .lb__specs dt { color: rgba(245,241,234,0.55); }
    .lb__specs dd { margin: 0; text-align: right; }
    .lb__actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .lb__nav { display: flex; justify-content: space-between; margin-top: 0.75rem; border-top: 1px solid var(--rule-light); padding-top: 0.9rem; }
    .lb__nav button { background: none; border: none; color: var(--chalk); cursor: pointer; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; }
    .lb__nav button:hover { color: var(--terracotta); }

    @media (max-width: 900px) {
      .lb__inner { grid-template-columns: 1fr; height: auto; max-height: 94vh; overflow-y: auto; }
      .lb__stage { height: 48vh; }
    }
  `],
})
export class WorksPage implements OnInit, OnDestroy {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly collections = signal<Collection[]>([]);
  readonly artworks = signal<Artwork[]>([]);
  readonly selectedCollection = signal<string | null>(null);
  readonly view = signal<'masonry' | 'filmstrip'>('masonry');
  readonly lightboxIndex = signal<number | null>(null);
  readonly zoomed = signal(false);
  readonly copied = signal(false);

  readonly filtered = computed(() => {
    const col = this.selectedCollection();
    return col ? this.artworks().filter((w) => w.collection_slug === col) : this.artworks();
  });

  readonly lightboxWork = computed(() => {
    const idx = this.lightboxIndex();
    return idx === null ? null : (this.filtered()[idx] ?? null);
  });

  private wheelAccum = 0;
  private wheelLocked = false;
  private wheelIdleTimer?: ReturnType<typeof setTimeout>;
  private touchStartX = 0;
  private touchStartY = 0;
  private previousBodyOverflow: string | null = null;

  /** Non-passive so the page behind the viewer never scrolls. */
  private readonly onWheel = (ev: WheelEvent): void => {
    if (this.lightboxIndex() === null) return;
    ev.preventDefault();
    let delta = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
    if (ev.deltaMode === 1) delta *= 16;
    else if (ev.deltaMode === 2) delta *= 400;
    // A pause in the wheel stream marks the end of the previous gesture (including trackpad inertia).
    if (this.wheelIdleTimer) clearTimeout(this.wheelIdleTimer);
    this.wheelIdleTimer = setTimeout(() => {
      this.wheelLocked = false;
      this.wheelAccum = 0;
    }, 160);
    if (this.wheelLocked) return;
    if (this.wheelAccum !== 0 && Math.sign(delta) !== Math.sign(this.wheelAccum)) this.wheelAccum = 0;
    this.wheelAccum += delta;
    if (Math.abs(this.wheelAccum) < 30) return;
    const forward = this.wheelAccum > 0;
    this.wheelAccum = 0;
    this.wheelLocked = true;
    if (forward) this.lbNext();
    else this.lbPrev();
  };

  constructor() {
    effect(() => {
      const open = this.lightboxIndex() !== null;
      if (typeof document === 'undefined') return;
      if (open && this.previousBodyOverflow === null) {
        this.previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      } else if (!open && this.previousBodyOverflow !== null) {
        document.body.style.overflow = this.previousBodyOverflow;
        this.previousBodyOverflow = null;
      }
    });
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') window.removeEventListener('wheel', this.onWheel);
    if (this.wheelIdleTimer) clearTimeout(this.wheelIdleTimer);
    if (this.previousBodyOverflow !== null && typeof document !== 'undefined') {
      document.body.style.overflow = this.previousBodyOverflow;
      this.previousBodyOverflow = null;
    }
  }

  onTouchStart(ev: TouchEvent): void {
    this.touchStartX = ev.changedTouches[0]?.clientX ?? 0;
    this.touchStartY = ev.changedTouches[0]?.clientY ?? 0;
  }

  onTouchEnd(ev: TouchEvent): void {
    if (this.lightboxIndex() === null) return;
    const dx = (ev.changedTouches[0]?.clientX ?? 0) - this.touchStartX;
    const dy = (ev.changedTouches[0]?.clientY ?? 0) - this.touchStartY;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) this.lbNext();
    else this.lbPrev();
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') window.addEventListener('wheel', this.onWheel, { passive: false });
    this.api.getCollections().subscribe({ next: (c) => this.collections.set(c) });
    this.api.getArtworks().subscribe({
      next: (list) => {
        this.artworks.set(list);
        const deep = this.route.snapshot.queryParamMap.get('work');
        if (deep) {
          const i = this.filtered().findIndex((w) => w.slug === deep);
          if (i >= 0) this.lightboxIndex.set(i);
        }
      },
    });
    this.route.queryParamMap.subscribe((qp) => {
      this.selectedCollection.set(qp.get('collection'));
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKey(ev: KeyboardEvent): void {
    if (this.lightboxIndex() === null) return;
    if (ev.key === 'Escape') this.closeLightbox();
    if (ev.key === 'ArrowRight') this.lbNext();
    if (ev.key === 'ArrowLeft') this.lbPrev();
  }

  filterCollection(slug: string | null): void {
    this.selectedCollection.set(slug);
    void this.router.navigate([], { queryParams: { collection: slug ?? undefined }, queryParamsHandling: 'merge' });
  }

  /** Plain click opens the lightbox; modified clicks follow the crawlable link to the work page. */
  onCardClick(ev: MouseEvent, i: number): void {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    this.openLightbox(i);
  }

  openLightbox(i: number): void {
    this.zoomed.set(false);
    this.lightboxIndex.set(i);
    const w = this.filtered()[i];
    if (w) void this.router.navigate([], { queryParams: { work: w.slug }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  closeLightbox(): void {
    this.lightboxIndex.set(null);
    this.zoomed.set(false);
    void this.router.navigate([], { queryParams: { work: undefined }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  lbNext(): void {
    const n = this.filtered().length;
    if (!n || this.lightboxIndex() === null) return;
    this.zoomed.set(false);
    this.lightboxIndex.set((this.lightboxIndex()! + 1) % n);
  }

  lbPrev(): void {
    const n = this.filtered().length;
    if (!n || this.lightboxIndex() === null) return;
    this.zoomed.set(false);
    this.lightboxIndex.set((this.lightboxIndex()! - 1 + n) % n);
  }

  copyDeepLink(slug: string): void {
    const url = `${window.location.origin}${this.i18n.link('works/' + slug)}`;
    void navigator.clipboard?.writeText(url);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1800);
  }

  pick(t: Parameters<typeof pickI18n>[0]): string { return pickI18n(t, this.i18n.locale()); }
  primary(k: string, mw: number): string { return primarySrc(k, mw); }
  srcset(k: string, mw: number): string { return responsiveSrcSet(k, mw); }
}
