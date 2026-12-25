import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, pickI18n, primarySrc, responsiveSrcSet } from '../core/models';

@Component({
  selector: 'pi-work-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (artwork(); as w) {
      <section class="detail-top">
        <div class="container">
          <a [routerLink]="i18n.link('works')" class="back-link">← {{ i18n.t().detail.backToWorks }}</a>
          <div class="detail-grid">
            <div class="detail-media">
              @if (w.media[0]) {
                <img
                  [src]="primary(w.media[0].storage_key, w.media[0].max_width)"
                  [srcset]="srcset(w.media[0].storage_key, w.media[0].max_width)"
                  sizes="(max-width: 900px) 100vw, 60vw"
                  [alt]="pick(w.title_i18n)"
                />
              }
            </div>
            <div class="detail-info">
              <div class="detail-badges">
                <span class="eyebrow tabular">{{ w.reference_code }}</span>
                @if (w.for_sale) {
                  <span class="badge" [ngClass]="'badge--' + w.availability">{{ availLabel(w.availability) }}</span>
                }
              </div>
              <h1 class="serif">{{ pick(w.title_i18n) }}</h1>
              <p class="detail-story">{{ pick(w.story_i18n) }}</p>

              <dl class="specs">
                <div><dt>{{ i18n.t().detail.reference }}</dt><dd class="tabular">{{ w.reference_code }}</dd></div>
                @if (w.year) { <div><dt>{{ i18n.t().detail.year }}</dt><dd class="tabular">{{ w.year }}</dd></div> }
                <div><dt>{{ i18n.t().detail.medium }}</dt><dd>{{ pick(w.medium_i18n) }}</dd></div>
                @if (w.surface) { <div><dt>{{ i18n.t().detail.surface }}</dt><dd>{{ w.surface }}</dd></div> }
                @if (w.width_cm && w.height_cm) { <div><dt>{{ i18n.t().detail.dimensions }}</dt><dd class="tabular">{{ w.height_cm }} × {{ w.width_cm }} cm</dd></div> }
                @if (w.for_sale) { <div><dt>{{ i18n.t().detail.price }}</dt><dd><em>{{ w.price_label || i18n.t().detail.priceOnRequest }}</em></dd></div> }
              </dl>

              <div class="detail-actions">
                @if (w.for_sale && w.availability !== 'sold') {
                  <a [routerLink]="i18n.link('contact')" [queryParams]="{ artwork: w.slug, type: 'artwork_purchase' }" class="btn btn--primary">{{ i18n.t().detail.enquirePiece }}</a>
                } @else {
                  <a [routerLink]="i18n.link('contact')" [queryParams]="{ artwork: w.slug, type: 'original_commission' }" class="btn btn--dark">{{ i18n.t().detail.commissionSimilar }}</a>
                }
              </div>

              <div class="share-box">
                <div class="eyebrow">{{ i18n.t().detail.shareTitle }}</div>
                <div class="share-links">
                  <button type="button" (click)="copyLink()">{{ copied() ? i18n.t().works.linkCopied : i18n.t().works.copyLink }}</button>
                  <a [href]="whatsappUrl(w)" target="_blank" rel="noopener">WhatsApp</a>
                  <a [href]="mailUrl(w)">Email</a>
                  <a [href]="linkedInUrl()" target="_blank" rel="noopener">LinkedIn</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      @if (related().length > 0) {
        <section class="section section--alt">
          <div class="container">
            <h2 class="serif rel-h">{{ i18n.t().detail.relatedTitle }}</h2>
            <div class="rel-grid">
              @for (r of related(); track r.id) {
                <a [routerLink]="i18n.link('works/' + r.slug)" class="rel-card">
                  @if (r.media[0]) {
                    <img [src]="primary(r.media[0].storage_key, r.media[0].max_width)" [alt]="pick(r.title_i18n)" loading="lazy" />
                  }
                  <div class="serif rel-title">{{ pick(r.title_i18n) }}</div>
                </a>
              }
            </div>
          </div>
        </section>
      }
    }
  `,
  styles: [`
    .detail-top { padding: 6.5rem 0 4.5rem; }
    .back-link { display: inline-block; font-size: 0.78rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); margin-bottom: 2rem; }
    .back-link:hover { color: var(--ink); }
    .detail-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
    .detail-media { background: var(--stone); border: 1px solid var(--rule); padding: clamp(0.75rem, 2vw, 1.5rem); }
    .detail-media img { width: 100%; max-height: 78vh; object-fit: contain; margin: 0 auto; }
    .detail-badges { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
    .detail-info h1 { font-size: clamp(2.3rem, 4.2vw, 3.6rem); margin-bottom: 1.1rem; }
    .detail-story { font-size: 1.02rem; color: var(--muted); line-height: 1.7; margin: 0 0 1.75rem; }
    .specs { margin: 0 0 2rem; border-top: 1px solid var(--rule); }
    .specs div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--rule); font-size: 0.9rem; }
    .specs dt { color: var(--muted); }
    .specs dd { margin: 0; text-align: right; }
    .detail-actions { margin-bottom: 2rem; }
    .share-box { border-top: 1px solid var(--rule); padding-top: 1.25rem; }
    .share-links { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 0.6rem; }
    .share-links a, .share-links button { background: none; border: none; padding: 0; cursor: pointer; font-size: 0.8rem; color: var(--slate); text-decoration: underline; text-underline-offset: 4px; }
    .rel-h { font-size: 2rem; margin-bottom: 1.75rem; }
    .rel-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
    .rel-card img { width: 100%; aspect-ratio: 4/5; object-fit: cover; border: 1px solid var(--rule); }
    .rel-title { font-size: 1.25rem; margin-top: 0.5rem; }
    @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }
  `],
})
export class WorkDetailPage implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly artwork = signal<Artwork | null>(null);
  readonly related = signal<Artwork[]>([]);
  readonly copied = signal(false);

  ngOnInit(): void {
    this.route.paramMap.subscribe((pm) => {
      const slug = pm.get('slug') ?? '';
      if (!slug) return;
      this.api.getArtwork(slug).subscribe({
        next: (w) => {
          this.artwork.set(w);
          if (w.collection_slug) {
            this.api.getArtworks({ collection: w.collection_slug }).subscribe({
              next: (list) => this.related.set(list.filter((x) => x.slug !== w.slug).slice(0, 4)),
            });
          }
        },
      });
    });
  }

  availLabel(av: string): string {
    if (av === 'available') return this.i18n.t().showroom.available;
    if (av === 'on_request') return this.i18n.t().showroom.onRequest;
    return this.i18n.t().showroom.sold;
  }

  copyLink(): void {
    void navigator.clipboard?.writeText(window.location.href);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1800);
  }
  whatsappUrl(w: Artwork): string {
    return `https://wa.me/?text=${encodeURIComponent(this.pick(w.title_i18n) + ' — ' + window.location.href)}`;
  }
  mailUrl(w: Artwork): string {
    return `mailto:?subject=${encodeURIComponent(this.pick(w.title_i18n))}&body=${encodeURIComponent(window.location.href)}`;
  }
  linkedInUrl(): string {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;
  }

  pick(t: Parameters<typeof pickI18n>[0]): string { return pickI18n(t, this.i18n.locale()); }
  primary(k: string, mw: number): string { return primarySrc(k, mw); }
  srcset(k: string, mw: number): string { return responsiveSrcSet(k, mw); }
}
