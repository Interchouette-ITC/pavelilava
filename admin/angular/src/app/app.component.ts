import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface ArtworkRow {
  id: string; slug: string; reference_code: string; collection_slug: string | null;
  title_i18n: { en: string }; year: number | null; for_sale: boolean;
  availability: 'available' | 'sold' | 'on_request' | 'not_for_sale';
  published: boolean; featured_hero: boolean; price_label: string | null;
  media: Array<{ storage_key: string }>;
}

interface InquiryRow {
  id: string; reference_code: string; artwork_slug: string | null;
  request_type: string; client_type: string; name: string; company: string | null;
  email: string; phone: string | null; city: string; country: string;
  width_m: number | null; height_m: number | null; message: string;
  locale: string; status: string; email_sent_at: string | null; email_error: string | null;
  attachments: Array<{ id: string; original_name: string; byte_size: number }>;
  created_at: string;
}

interface SlideRow {
  id: string; image_key: string; headline_i18n: { en: string }; cta_route: string; sort_order: number; active: boolean;
}

@Component({
  selector: 'pia-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (!user()) {
      <div class="login-wrap">
        <form class="login-card" (ngSubmit)="login()">
          <h1>Studio Manager</h1>
          <p class="sub">Pavel Ilava · Back-office</p>
          <label>Email <input type="email" name="email" [(ngModel)]="email" required /></label>
          <label>Password <input type="password" name="password" [(ngModel)]="password" required /></label>
          @if (authError()) { <div class="err">{{ authError() }}</div> }
          <button type="submit" class="btn">Sign in</button>
        </form>
      </div>
    } @else {
      <div class="shell">
        <header class="topbar">
          <div class="topbar__left">
            <strong>Pavel Ilava — Studio Manager</strong>
            <nav class="tabs">
              <button type="button" [class.active]="tab() === 'artworks'" (click)="tab.set('artworks')">Artworks &amp; Showroom ({{ artworks().length }})</button>
              <button type="button" [class.active]="tab() === 'inquiries'" (click)="tab.set('inquiries')">Inquiries ({{ inquiries().length }})</button>
              <button type="button" [class.active]="tab() === 'slides'" (click)="tab.set('slides')">Hero Slides ({{ slides().length }})</button>
            </nav>
          </div>
          <div class="topbar__right">
            <span class="muted">{{ user() }}</span>
            <button type="button" class="btn btn--ghost" (click)="logout()">Log out</button>
          </div>
        </header>

        @if (notice()) { <div class="notice">{{ notice() }}</div> }

        <main class="content">
          @if (tab() === 'artworks') {
            <table class="tbl">
              <thead>
                <tr>
                  <th>Preview</th><th>Ref</th><th>Title</th><th>Collection</th><th>Year</th>
                  <th>Showroom</th><th>Availability</th><th>Published</th><th>Hero</th>
                </tr>
              </thead>
              <tbody>
                @for (w of artworks(); track w.id) {
                  <tr>
                    <td>@if (w.media[0]) { <img [src]="w.media[0].storage_key + '-480.webp'" class="thumb" alt="" /> }</td>
                    <td class="mono">{{ w.reference_code }}</td>
                    <td><strong>{{ w.title_i18n.en }}</strong><div class="muted">{{ w.slug }}</div></td>
                    <td>{{ w.collection_slug || '—' }}</td>
                    <td>{{ w.year || '—' }}</td>
                    <td><input type="checkbox" [checked]="w.for_sale" (change)="patchArtwork(w.id, { for_sale: $any($event.target).checked })" /></td>
                    <td>
                      <select [ngModel]="w.availability" (ngModelChange)="patchArtwork(w.id, { availability: $event })">
                        <option value="available">Available</option>
                        <option value="on_request">On request</option>
                        <option value="sold">Sold</option>
                        <option value="not_for_sale">Not for sale</option>
                      </select>
                    </td>
                    <td><input type="checkbox" [checked]="w.published" (change)="patchArtwork(w.id, { published: $any($event.target).checked })" /></td>
                    <td><input type="checkbox" [checked]="w.featured_hero" (change)="patchArtwork(w.id, { featured_hero: $any($event.target).checked })" /></td>
                  </tr>
                }
              </tbody>
            </table>
          }

          @if (tab() === 'inquiries') {
            @if (inquiries().length === 0) {
              <p class="muted">No inquiries recorded yet.</p>
            } @else {
              <div class="inq-list">
                @for (q of inquiries(); track q.id) {
                  <article class="inq-card">
                    <div class="inq-head">
                      <div>
                        <span class="mono">{{ q.reference_code }}</span>
                        <span class="tag">{{ q.request_type }}</span>
                        @if (q.artwork_slug) { <span class="tag tag--blue">Piece: {{ q.artwork_slug }}</span> }
                        <span class="muted">{{ q.created_at | date:'short' }}</span>
                      </div>
                      <select [ngModel]="q.status" (ngModelChange)="patchInquiry(q.id, $event)">
                        <option value="new">New</option>
                        <option value="replied">Replied</option>
                        <option value="quoted">Quoted</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div class="inq-meta">
                      <strong>{{ q.name }}</strong> @if (q.company) { ({{ q.company }}) } · {{ q.email }} @if (q.phone) { · {{ q.phone }} } · {{ q.city }}, {{ q.country }} · Locale: {{ q.locale.toUpperCase() }}
                    </div>
                    @if (q.width_m && q.height_m) {
                      <div class="muted">Wall: {{ q.width_m }}m × {{ q.height_m }}m</div>
                    }
                    <p class="inq-msg">{{ q.message }}</p>
                    @if (q.attachments.length > 0) {
                      <div class="atts">
                        @for (a of q.attachments; track a.id) {
                          <a [href]="'/api/admin/inquiries/' + q.id + '/attachments/' + a.id" target="_blank" rel="noopener">{{ a.original_name }} ({{ (a.byte_size / 1024) | number:'1.0-0' }} KB)</a>
                        }
                      </div>
                    }
                    <div class="inq-foot">
                      <span class="muted">
                        @if (q.email_sent_at) { Mail sent {{ q.email_sent_at | date:'short' }} }
                        @else if (q.email_error) { Mail error: {{ q.email_error }} }
                        @else { Mail not sent (stored in DB) }
                      </span>
                      <button type="button" class="btn btn--ghost" (click)="retryEmail(q.id)">Retry email</button>
                    </div>
                  </article>
                }
              </div>
            }
          }

          @if (tab() === 'slides') {
            <table class="tbl">
              <thead><tr><th>Image</th><th>Headline</th><th>Route</th><th>Order</th><th>Active</th></tr></thead>
              <tbody>
                @for (s of slides(); track s.id) {
                  <tr>
                    <td><img [src]="s.image_key + '-480.webp'" class="thumb" alt="" /></td>
                    <td>{{ s.headline_i18n.en }}</td>
                    <td class="mono">{{ s.cta_route }}</td>
                    <td><input type="number" class="num" [ngModel]="s.sort_order" (blur)="patchSlide(s.id, { sort_order: +$any($event.target).value })" /></td>
                    <td><input type="checkbox" [checked]="s.active" (change)="patchSlide(s.id, { active: $any($event.target).checked })" /></td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </main>
      </div>
    }
  `,
  styles: [`
    .login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .login-card { width: 100%; max-width: 380px; background: var(--surface); border: 1px solid var(--rule); padding: 2.2rem; display: grid; gap: 1rem; }
    .login-card h1 { margin: 0; font-size: 1.6rem; font-weight: 500; }
    .sub { margin: -0.6rem 0 0.5rem; color: var(--muted); }
    .login-card label { display: grid; gap: 0.35rem; font-size: 12px; font-weight: 500; }
    .login-card input { padding: 0.65rem; border: 1px solid var(--rule); font-size: 14px; }
    .err { color: #8c2318; background: #f8e9e7; padding: 0.6rem; font-size: 13px; }
    .topbar { background: var(--surface); border-bottom: 1px solid var(--rule); padding: 0.85rem 1.5rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .topbar__left, .topbar__right { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; }
    .tabs { display: flex; gap: 0.5rem; }
    .tabs button { background: none; border: 1px solid transparent; padding: 0.45rem 0.8rem; cursor: pointer; font-size: 13px; color: var(--muted); }
    .tabs button.active { border-color: var(--ink); color: var(--ink); font-weight: 600; }
    .notice { background: #eaf3ec; color: #214a2f; padding: 0.6rem 1.5rem; border-bottom: 1px solid #c3dcc8; font-size: 13px; }
    .content { padding: 1.5rem; max-width: 1400px; margin: 0 auto; overflow-x: auto; }
    .tbl { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--rule); }
    .tbl th, .tbl td { padding: 0.65rem 0.85rem; border-bottom: 1px solid var(--rule); text-align: left; vertical-align: middle; }
    .tbl th { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); background: #faf8f4; }
    .thumb { width: 52px; height: 52px; object-fit: cover; border: 1px solid var(--rule); }
    .mono { font-family: ui-monospace, monospace; font-size: 12px; }
    .muted { color: var(--muted); font-size: 12px; }
    .num { width: 64px; padding: 0.3rem; border: 1px solid var(--rule); }
    .inq-list { display: grid; gap: 1rem; }
    .inq-card { background: var(--surface); border: 1px solid var(--rule); padding: 1.2rem; display: grid; gap: 0.6rem; }
    .inq-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .inq-head > div { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
    .tag { font-size: 11px; background: #eee8de; padding: 0.18rem 0.5rem; border-radius: 99px; }
    .tag--blue { background: #e6eef4; color: #223e54; }
    .inq-msg { margin: 0.25rem 0; white-space: pre-wrap; line-height: 1.5; }
    .atts { display: flex; gap: 0.75rem; flex-wrap: wrap; font-size: 12px; }
    .atts a { color: var(--slate); text-decoration: underline; }
    .inq-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--rule); padding-top: 0.65rem; }
  `],
})
export class AppComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly user = signal<string | null>(null);
  private csrf = '';
  readonly tab = signal<'artworks' | 'inquiries' | 'slides'>('artworks');
  readonly artworks = signal<ArtworkRow[]>([]);
  readonly inquiries = signal<InquiryRow[]>([]);
  readonly slides = signal<SlideRow[]>([]);
  readonly authError = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  email = '';
  password = '';

  ngOnInit(): void {
    this.http.get<{ email: string; csrfToken: string }>('/api/admin/me').subscribe({
      next: (res) => { this.user.set(res.email); this.csrf = res.csrfToken; this.loadAll(); },
      error: () => { this.user.set(null); },
    });
  }

  login(): void {
    this.authError.set(null);
    this.http.post<{ email: string; csrfToken: string }>('/api/admin/login', { email: this.email, password: this.password }).subscribe({
      next: (res) => { this.user.set(res.email); this.csrf = res.csrfToken; this.password = ''; this.loadAll(); },
      error: (err) => this.authError.set(err?.error?.message || 'Sign in failed'),
    });
  }

  logout(): void {
    this.http.post('/api/admin/logout', {}).subscribe({ complete: () => { this.user.set(null); this.csrf = ''; } });
  }

  private headers(): HttpHeaders { return new HttpHeaders({ 'x-csrf-token': this.csrf }); }

  private flash(msg: string): void {
    this.notice.set(msg);
    setTimeout(() => this.notice.set(null), 2600);
  }

  loadAll(): void {
    this.http.get<ArtworkRow[]>('/api/admin/artworks').subscribe({ next: (a) => this.artworks.set(a) });
    this.http.get<InquiryRow[]>('/api/admin/inquiries').subscribe({ next: (i) => this.inquiries.set(i) });
    this.http.get<SlideRow[]>('/api/admin/slides').subscribe({ next: (s) => this.slides.set(s) });
  }

  patchArtwork(id: string, body: Record<string, unknown>): void {
    this.http.patch('/api/admin/artworks/' + id, body, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Artwork updated'); this.loadAll(); },
      error: () => this.flash('Update failed'),
    });
  }

  patchInquiry(id: string, status: string): void {
    this.http.patch('/api/admin/inquiries/' + id, { status }, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Inquiry status updated'); this.loadAll(); },
    });
  }

  retryEmail(id: string): void {
    this.http.post('/api/admin/inquiries/' + id + '/retry-email', {}, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Email dispatched'); this.loadAll(); },
      error: (e) => this.flash(e?.error?.message || 'Mail dispatch unavailable'),
    });
  }

  patchSlide(id: string, body: Record<string, unknown>): void {
    this.http.patch('/api/admin/slides/' + id, body, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Slide updated'); this.loadAll(); },
    });
  }
}
