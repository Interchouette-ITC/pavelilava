import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, pickI18n, primarySrc, responsiveSrcSet } from '../core/models';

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
        <div class="pill-tabs" style="margin-bottom:2.25rem;">
          <button type="button" class="pill-tab" [class.active]="filter() === 'all'" (click)="filter.set('all')">{{ i18n.t().showroom.all }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'available'" (click)="filter.set('available')">{{ i18n.t().showroom.available }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'on_request'" (click)="filter.set('on_request')">{{ i18n.t().showroom.onRequest }}</button>
          <button type="button" class="pill-tab" [class.active]="filter() === 'sold'" (click)="filter.set('sold')">{{ i18n.t().showroom.sold }}</button>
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
  readonly items = signal<Artwork[]>([]);
  readonly filter = signal<'all' | 'available' | 'on_request' | 'sold'>('all');

  readonly filtered = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.items() : this.items().filter((w) => w.availability === f);
  });

  ngOnInit(): void {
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
