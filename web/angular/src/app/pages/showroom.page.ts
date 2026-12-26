import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, Collection, pickI18n, primarySrc, responsiveSrcSet } from '../core/models';

type SortKey = 'default' | 'year_desc' | 'year_asc' | 'title' | 'collection' | 'availability' | 'price_asc' | 'price_desc';
const SORT_KEYS: SortKey[] = ['default', 'year_desc', 'year_asc', 'title', 'collection', 'availability', 'price_asc', 'price_desc'];
const AVAILABILITY_RANK: Record<string, number> = { available: 0, on_request: 1, sold: 2 };

/** Numeric amount from a price label such as "€ 1.200" or "1,200 EUR"; null when there is none. */
function priceAmount(label: string | null | undefined): number | null {
  if (!label) return null;
  const m = label.replace(/[\s\u00a0]/g, '').match(/\d[\d.,]*/);
  if (!m) return null;
  let raw = m[0].replace(/[.,]$/, '');
  // Treat a separator followed by exactly three digits as a thousands separator.
  raw = raw.replace(/[.,](\d{3})(?=\D|$)/g, '$1').replace(',', '.');
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

@Component({
  selector: 'pi-showroom-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().showroom.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().showroom.title }}</h1>
        <p class="lead">{{ i18n.t().showroom.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="sr-toolbar">
        <div class="pill-tabs">
          <button type="button" class="pill-tab" [class.active]="filter() === 'all'" (click)="filter.set('all')">{{ i18n.t().showroom.all }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'available'" (click)="filter.set('available')">{{ i18n.t().showroom.available }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'on_request'" (click)="filter.set('on_request')">{{ i18n.t().showroom.onRequest }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'sold'" (click)="filter.set('sold')">{{ i18n.t().showroom.sold }}</button>
        </div>
          <div class="sr-sort">
            <label for="sr-sort">{{ i18n.t().showroom.sortLabel }}</label>
            <select id="sr-sort" [value]="sort()" (change)="setSort($any($event.target).value)">
              <option value="default">{{ i18n.t().showroom.sort.default }}</option>
              <option value="year_desc">{{ i18n.t().showroom.sort.yearDesc }}</option>
              <option value="year_asc">{{ i18n.t().showroom.sort.yearAsc }}</option>
              <option value="title">{{ i18n.t().showroom.sort.title }}</option>
              <option value="collection">{{ i18n.t().showroom.sort.collection }}</option>
              <option value="availability">{{ i18n.t().showroom.sort.availability }}</option>
              @if (hasPrices()) {
                <option value="price_asc">{{ i18n.t().showroom.sort.priceAsc }}</option>
                <option value="price_desc">{{ i18n.t().showroom.sort.priceDesc }}</option>
              }
            </select>
          </div>
        </div>

        @if (filtered().length === 0) {
          <p class="muted">{{ i18n.t().showroom.empty }}</p>
        } @else {
          <div class="sr-grid">
            @for (w of filtered(); track w.id) {
              <article class="card" [class.is-sold]="w.availability === 'sold'">
                <a [routerLink]="i18n.link('works/' + w.slug)" class="card__media">
                  @if (w.media[0]) {
                    <img
                      [src]="primary(w.media[0].storage_key, w.media[0].max_width)"
                      [srcset]="srcset(w.media[0].storage_key, w.media[0].max_width)"
                      sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
                      [alt]="pick(w.title_i18n)"
                      loading="lazy"
                    />
                  }
                </a>
                <div class="card__body">
                  <div class="card__top">
                    <span class="badge" [ngClass]="'badge--' + w.availability">{{ availLabel(w.availability) }}</span>
                    <span class="eyebrow tabular">{{ w.reference_code }}</span>
                  </div>
                  <h2 class="serif"><a [routerLink]="i18n.link('works/' + w.slug)">{{ pick(w.title_i18n) }}</a></h2>
                  <p class="card__meta">{{ pick(w.medium_i18n) }}@if (w.year) { · {{ w.year }}}</p>
                  @if (w.width_cm && w.height_cm) {
                    <p class="card__dims tabular">{{ w.height_cm }} × {{ w.width_cm }} cm</p>
                  }
                  <div class="card__foot">
                    <span class="card__price">{{ w.price_label || i18n.t().showroom.priceOnRequest }}</span>
                    @if (w.availability !== 'sold') {
                      <a [routerLink]="i18n.link('contact')" [queryParams]="{ artwork: w.slug, type: 'artwork_purchase' }" class="btn btn--primary btn--sm">{{ i18n.t().showroom.enquire }}</a>
                    }
                  </div>
                </div>
              </article>
            }
          </div>
        }

        <div class="note-box">
          <h3 class="serif">{{ i18n.t().showroom.noteTitle }}</h3>
          <p>{{ i18n.t().showroom.noteBody }}</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .sr-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem 1.5rem; margin-bottom: 2.25rem; }
    .sr-sort { display: flex; align-items: center; gap: 0.6rem; }
    .sr-sort label { font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
    .sr-sort select { font: inherit; font-size: 0.85rem; color: var(--ink); background: var(--paper); border: 1px solid var(--rule); padding: 0.45rem 2rem 0.45rem 0.7rem; max-width: 100%; }
    .sr-sort select:focus-visible { outline: 2px solid var(--slate); outline-offset: 2px; }
    .sr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 2rem; }
    .card { background: var(--paper); border: 1px solid var(--rule); display: flex; flex-direction: column; transition: transform 0.3s var(--ease); }
    .card:hover { transform: translateY(-2px); }
    .card.is-sold .card__media img { opacity: 0.72; filter: saturate(0.75); }
    .card__media { aspect-ratio: 4/4; overflow: hidden; background: #efeae1; border-bottom: 1px solid var(--rule); padding: 0.9rem; display: flex; align-items: center; justify-content: center; }
    .card__media img { width: 100%; height: 100%; object-fit: contain; transition: transform 0.5s var(--ease); }
    .card:hover .card__media img { transform: scale(1.03); }
    .card__body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
    .card__top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
    .card h2 { font-size: 1.55rem; margin-top: 0.15rem; }
    .card__meta, .card__dims { margin: 0; font-size: 0.85rem; color: var(--muted); }
    .card__foot { margin-top: auto; padding-top: 0.85rem; border-top: 1px solid var(--rule); display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .card__price { font-size: 0.8rem; color: var(--muted); font-style: italic; }
    .note-box { margin-top: 4rem; padding: 2rem; background: var(--paper); border: 1px solid var(--rule); border-left: 3px solid var(--slate); max-width: 74ch; }
    .note-box h3 { font-size: 1.55rem; margin-bottom: 0.5rem; }
    .note-box p { margin: 0; color: var(--muted); font-size: 0.94rem; }
    .muted { color: var(--muted); }
  `],
})
export class ShowroomPage implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly items = signal<Artwork[]>([]);
  readonly filter = signal<'all' | 'available' | 'on_request' | 'sold'>('all');
  readonly sort = signal<SortKey>('default');
  readonly collections = signal<Collection[]>([]);

  readonly hasPrices = computed(() => this.items().some((w) => priceAmount(w.price_label) !== null));

  readonly filtered = computed(() => {
    const f = this.filter();
    const list = f === 'all' ? this.items() : this.items().filter((w) => w.availability === f);
    return this.sorted(list);
  });

  private sorted(list: Artwork[]): Artwork[] {
    const key = this.sort();
    if (key === 'default') return list;
    const locale = this.i18n.locale();
    const collator = new Intl.Collator(locale, { sensitivity: 'base' });
    const title = (w: Artwork) => pickI18n(w.title_i18n, locale);
    const collection = (w: Artwork) => {
      const c = this.collections().find((c) => c.slug === w.collection_slug);
      return c ? pickI18n(c.title_i18n, locale) : (w.collection_slug ?? '');
    };
    // Stable sort: ties keep the catalogue order. Missing years and prices go last.
    const byYear = (dir: 1 | -1) => (a: Artwork, b: Artwork) => {
      if (!a.year && !b.year) return 0;
      if (!a.year) return 1;
      if (!b.year) return -1;
      return dir * (a.year - b.year);
    };
    const byPrice = (dir: 1 | -1) => (a: Artwork, b: Artwork) => {
      const pa = priceAmount(a.price_label);
      const pb = priceAmount(b.price_label);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return dir * (pa - pb);
    };
    const cmp: Record<Exclude<SortKey, 'default'>, (a: Artwork, b: Artwork) => number> = {
      year_desc: byYear(-1),
      year_asc: byYear(1),
      title: (a, b) => collator.compare(title(a), title(b)),
      collection: (a, b) => collator.compare(collection(a), collection(b)) || collator.compare(title(a), title(b)),
      availability: (a, b) => (AVAILABILITY_RANK[a.availability] ?? 9) - (AVAILABILITY_RANK[b.availability] ?? 9),
      price_asc: byPrice(1),
      price_desc: byPrice(-1),
    };
    return [...list].sort(cmp[key]);
  }

  setSort(value: string): void {
    const key = (SORT_KEYS as string[]).includes(value) ? (value as SortKey) : 'default';
    this.sort.set(key);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { sort: key === 'default' ? null : key },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((qp) => {
      const s = qp.get('sort') ?? 'default';
      this.sort.set((SORT_KEYS as string[]).includes(s) ? (s as SortKey) : 'default');
    });
    this.api.getCollections().subscribe({ next: (c) => this.collections.set(c) });
    this.api.getArtworks({ forSale: true }).subscribe({ next: (list) => this.items.set(list) });
  }

  availLabel(av: string): string {
    if (av === 'available') return this.i18n.t().showroom.available;
    if (av === 'on_request') return this.i18n.t().showroom.onRequest;
    return this.i18n.t().showroom.sold;
  }

  pick(t: Parameters<typeof pickI18n>[0]): string { return pickI18n(t, this.i18n.locale()); }
  primary(k: string, mw: number): string { return primarySrc(k, mw); }
  srcset(k: string, mw: number): string { return responsiveSrcSet(k, mw); }
}
