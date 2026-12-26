import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

type Lang = 'en' | 'fr' | 'nl' | 'ru';
type I18n = Record<Lang, string>;
const LANGS: Lang[] = ['en', 'fr', 'nl', 'ru'];
const emptyI18n = (): I18n => ({ en: '', fr: '', nl: '', ru: '' });
const copyI18n = (t?: Partial<I18n> | null): I18n => ({ en: t?.en ?? '', fr: t?.fr ?? '', nl: t?.nl ?? '', ru: t?.ru ?? '' });

interface ArtworkRow {
  id: string; slug: string; reference_code: string; collection_slug: string | null;
  title_i18n: I18n; story_i18n: I18n; medium_i18n: I18n; surface: string | null;
  year: number | null; for_sale: boolean;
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
  id: string; image_key: string; image_max_width: number; artwork_slug: string | null;
  headline_i18n: I18n; subtitle_i18n: I18n; caption_i18n: I18n; cta_route: string; sort_order: number; active: boolean;
}

interface CollectionRow { id: string; slug: string; title_i18n: I18n; }

interface ArtworkForm {
  id: string | null; slug: string; reference_code: string; collection_slug: string;
  title: I18n; story: I18n; medium: I18n; year: number | null; surface: string;
  for_sale: boolean; availability: string; price_label: string; published: boolean;
}

interface SlideForm {
  source: 'upload' | 'artwork'; artwork_id: string; cta_route: string;
  headline: I18n; subtitle: I18n; caption: I18n;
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
            <strong class="brand">
              <a href="/" target="_blank" rel="noopener" class="brand__link" title="Open the public site in a new tab">Pavel Ilava</a>
              <span aria-hidden="true"> — </span>
              <a href="./" class="brand__link" title="Back to the Studio Manager home" (click)="goHome($event)">Studio Manager</a>
            </strong>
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
            <div class="toolbar">
              <button type="button" class="btn" (click)="openCreate(false)">+ New artwork</button>
              <button type="button" class="btn btn--ghost" (click)="openCreate(true)">+ New showroom piece</button>
              <span class="muted">Use Edit on a row to change titles, captions, year, collection, medium and image. The Showroom column controls whether a piece appears in the public showroom.</span>
            </div>
            @if (artworkForm(); as f) {
              <form class="panel" (ngSubmit)="saveArtwork()">
                <h2>{{ f.id ? 'Edit artwork' : (f.for_sale ? 'New showroom piece' : 'New artwork') }} <span class="muted" *ngIf="f.id">{{ f.slug }}</span></h2>
                <div class="grid3">
                  <label>Reference <input name="ref" [(ngModel)]="f.reference_code" [placeholder]="f.id ? '' : 'auto'" /></label>
                  <label>Collection
                    <select name="collection" [(ngModel)]="f.collection_slug">
                      <option value="">— none —</option>
                      @for (c of collections(); track c.id) { <option [value]="c.slug">{{ c.title_i18n.en }}</option> }
                    </select>
                  </label>
                  <label>Year <input type="number" name="year" [(ngModel)]="f.year" /></label>
                </div>
                <fieldset>
                  <legend>Title</legend>
                  <div class="grid4">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <input [name]="'title_' + l" [(ngModel)]="f.title[l]" [required]="l === 'en'" /></label> }
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Caption</legend>
                  <div class="grid2">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <textarea rows="3" [name]="'story_' + l" [(ngModel)]="f.story[l]"></textarea></label> }
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Medium</legend>
                  <div class="grid4">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <input [name]="'medium_' + l" [(ngModel)]="f.medium[l]" /></label> }
                  </div>
                </fieldset>
                <div class="grid4">
                  <label>Surface <input name="surface" [(ngModel)]="f.surface" /></label>
                  <label>Price label <input name="price" [(ngModel)]="f.price_label" placeholder="Price on request" /></label>
                  <label>Availability
                    <select name="availability" [(ngModel)]="f.availability">
                      <option value="available">Available</option>
                      <option value="on_request">On request</option>
                      <option value="sold">Sold</option>
                      <option value="not_for_sale">Not for sale</option>
                    </select>
                  </label>
                  <div class="checks">
                    <label><input type="checkbox" name="for_sale" [(ngModel)]="f.for_sale" /> In showroom</label>
                    <label><input type="checkbox" name="published" [(ngModel)]="f.published" /> Published</label>
                  </div>
                </div>
                <div class="grid2">
                  <label>{{ f.id ? 'Replace image' : 'Image' }} (JPEG, PNG or WebP)
                    <input type="file" accept="image/jpeg,image/png,image/webp" (change)="pickArtworkFile($event)" />
                  </label>
                  @if (editingArtwork(); as w) {
                    @if (w.media[0]) { <img [src]="w.media[0].storage_key + '-480.webp'" class="preview" alt="" /> }
                  }
                </div>
                @if (formError()) { <div class="err">{{ formError() }}</div> }
                <div class="actions">
                  <button type="submit" class="btn" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save' }}</button>
                  <button type="button" class="btn btn--ghost" (click)="closeArtworkForm()">Cancel</button>
                </div>
              </form>
            }
            <table class="tbl">
              <thead>
                <tr>
                  <th>Preview</th><th>Ref</th><th>Title</th><th>Collection</th><th>Year</th>
                  <th>Showroom</th><th>Availability</th><th>Published</th><th>Hero</th><th>Edit</th>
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
                    <td><button type="button" class="btn btn--ghost btn--sm" (click)="openEdit(w)">Edit</button></td>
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
                      <span class="actions">
                        <button type="button" class="btn btn--ghost" (click)="retryEmail(q.id)">Retry email</button>
                        <button type="button" class="btn btn--danger" (click)="deleteInquiry(q)">Delete</button>
                      </span>
                    </div>
                  </article>
                }
              </div>
            }
          }

          @if (tab() === 'slides') {
            <div class="toolbar">
              <button type="button" class="btn" (click)="openSlideForm()">+ Add hero slide</button>
            </div>
            @if (slideForm(); as sf) {
              <form class="panel" (ngSubmit)="saveSlide()">
                <h2>New hero slide</h2>
                <div class="grid3">
                  <label>Image source
                    <select name="source" [(ngModel)]="sf.source">
                      <option value="upload">Upload an image</option>
                      <option value="artwork">Use an artwork image</option>
                    </select>
                  </label>
                  @if (sf.source === 'upload') {
                    <label>Image (JPEG, PNG or WebP) <input type="file" accept="image/jpeg,image/png,image/webp" (change)="pickSlideFile($event)" /></label>
                  } @else {
                    <label>Artwork
                      <select name="artwork" [(ngModel)]="sf.artwork_id">
                        <option value="">— choose —</option>
                        @for (w of artworks(); track w.id) { <option [value]="w.id">{{ w.reference_code }} · {{ w.title_i18n.en }}</option> }
                      </select>
                    </label>
                  }
                  <label>Link (site path) <input name="cta" [(ngModel)]="sf.cta_route" placeholder="/works" /></label>
                </div>
                <fieldset>
                  <legend>Headline</legend>
                  <div class="grid4">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <input [name]="'headline_' + l" [(ngModel)]="sf.headline[l]" [required]="l === 'en'" /></label> }
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Subtitle</legend>
                  <div class="grid2">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <input [name]="'subtitle_' + l" [(ngModel)]="sf.subtitle[l]" /></label> }
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Caption</legend>
                  <div class="grid2">
                    @for (l of langs; track l) { <label>{{ l.toUpperCase() }} <input [name]="'caption_' + l" [(ngModel)]="sf.caption[l]" /></label> }
                  </div>
                </fieldset>
                @if (formError()) { <div class="err">{{ formError() }}</div> }
                <div class="actions">
                  <button type="submit" class="btn" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Add slide' }}</button>
                  <button type="button" class="btn btn--ghost" (click)="slideForm.set(null)">Cancel</button>
                </div>
              </form>
            }
            <table class="tbl">
              <thead><tr><th>Image</th><th>Headline</th><th>Route</th><th>Order</th><th>Active</th><th>Actions</th></tr></thead>
              <tbody>
                @for (s of slides(); track s.id) {
                  <tr>
                    <td><img [src]="s.image_key + '-480.webp'" class="thumb" alt="" /></td>
                    <td>{{ s.headline_i18n.en }}</td>
                    <td class="mono">{{ s.cta_route }}</td>
                    <td><input type="number" class="num" [ngModel]="s.sort_order" (blur)="patchSlide(s.id, { sort_order: +$any($event.target).value })" /></td>
                    <td><input type="checkbox" [checked]="s.active" (change)="patchSlide(s.id, { active: $any($event.target).checked })" /></td>
                    <td class="actions">
                      <button type="button" class="btn btn--ghost btn--sm" (click)="moveSlide(s, -1)" [disabled]="$first" title="Move up">↑</button>
                      <button type="button" class="btn btn--ghost btn--sm" (click)="moveSlide(s, 1)" [disabled]="$last" title="Move down">↓</button>
                      <button type="button" class="btn btn--danger btn--sm" (click)="deleteSlide(s)">Delete</button>
                    </td>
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
    .brand__link { color: inherit; text-decoration: none; }
    .brand__link:hover, .brand__link:focus { text-decoration: underline; }
    .toolbar { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .panel { background: var(--surface); border: 1px solid var(--rule); padding: 1.2rem; margin-bottom: 1.2rem; display: grid; gap: 0.9rem; }
    .panel h2 { margin: 0; font-size: 1.2rem; font-weight: 500; }
    .panel label { display: grid; gap: 0.3rem; font-size: 12px; font-weight: 500; }
    .panel input, .panel select, .panel textarea { padding: 0.45rem; border: 1px solid var(--rule); font: inherit; font-size: 13px; }
    .panel fieldset { border: 1px solid var(--rule); padding: 0.6rem 0.8rem 0.8rem; margin: 0; }
    .panel legend { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); padding: 0 0.3rem; }
    .grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.8rem; }
    .grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.8rem; }
    .grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.8rem; }
    .checks { display: flex; gap: 1rem; align-items: center; font-size: 13px; }
    .checks label { display: flex; gap: 0.35rem; align-items: center; }
    .actions { display: flex; gap: 0.5rem; align-items: center; }
    .preview { max-width: 160px; max-height: 160px; object-fit: contain; border: 1px solid var(--rule); }
    .btn--sm { padding: 0.25rem 0.5rem; font-size: 12px; }
    .btn--danger { color: #8c2318; border-color: #d9a9a3; }
    @media (max-width: 860px) { .grid2, .grid3, .grid4 { grid-template-columns: 1fr; } }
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
  readonly collections = signal<CollectionRow[]>([]);
  readonly artworkForm = signal<ArtworkForm | null>(null);
  readonly editingArtwork = signal<ArtworkRow | null>(null);
  readonly slideForm = signal<SlideForm | null>(null);
  readonly formError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly langs = LANGS;
  private artworkFile: File | null = null;
  private slideFile: File | null = null;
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
    if (this.collections().length === 0) {
      this.http.get<CollectionRow[]>('/api/collections').subscribe({ next: (c) => this.collections.set(c) });
    }
  }

  goHome(ev: Event): void {
    ev.preventDefault();
    this.artworkForm.set(null);
    this.slideForm.set(null);
    this.tab.set('artworks');
    this.loadAll();
    window.scrollTo({ top: 0 });
  }

  openCreate(showroom: boolean): void {
    this.formError.set(null);
    this.artworkFile = null;
    this.editingArtwork.set(null);
    this.artworkForm.set({
      id: null, slug: '', reference_code: '', collection_slug: '',
      title: emptyI18n(), story: emptyI18n(), medium: emptyI18n(), year: null, surface: '',
      for_sale: showroom, availability: showroom ? 'on_request' : 'not_for_sale', price_label: '', published: true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openEdit(w: ArtworkRow): void {
    this.formError.set(null);
    this.artworkFile = null;
    this.editingArtwork.set(w);
    this.artworkForm.set({
      id: w.id, slug: w.slug, reference_code: w.reference_code, collection_slug: w.collection_slug ?? '',
      title: copyI18n(w.title_i18n), story: copyI18n(w.story_i18n), medium: copyI18n(w.medium_i18n),
      year: w.year || null, surface: w.surface ?? '', for_sale: w.for_sale, availability: w.availability,
      price_label: w.price_label ?? '', published: w.published,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeArtworkForm(): void {
    this.artworkForm.set(null);
    this.editingArtwork.set(null);
    this.artworkFile = null;
  }

  pickArtworkFile(ev: Event): void {
    this.artworkFile = (ev.target as HTMLInputElement).files?.[0] ?? null;
  }

  saveArtwork(): void {
    const f = this.artworkForm();
    if (!f) return;
    if (!f.title.en.trim()) { this.formError.set('English title is required.'); return; }
    if (!f.id && !this.artworkFile) { this.formError.set('Choose an image for the new artwork.'); return; }
    const yearNum = f.year === null || f.year === undefined || (f.year as unknown) === '' ? null : Number(f.year);
    const body = {
      reference_code: f.reference_code.trim() || undefined,
      collection_slug: f.collection_slug,
      title_i18n: f.title, story_i18n: f.story, medium_i18n: f.medium,
      year: yearNum, surface: f.surface, for_sale: f.for_sale, availability: f.availability,
      price_label: f.price_label, published: f.published,
    };
    this.saving.set(true);
    const done = (msg: string) => { this.saving.set(false); this.closeArtworkForm(); this.flash(msg); this.loadAll(); };
    const fail = (e: { error?: { message?: string } }) => { this.saving.set(false); this.formError.set(e?.error?.message || 'Save failed'); };
    const uploadThen = (id: string, msg: string) => {
      if (!this.artworkFile) { done(msg); return; }
      const fd = new FormData();
      fd.append('file', this.artworkFile);
      this.http.post('/api/admin/artworks/' + id + '/image', fd, { headers: this.headers() }).subscribe({
        next: () => done(msg),
        error: (e) => { this.saving.set(false); this.formError.set(e?.error?.message || 'Saved, but the image upload failed'); this.loadAll(); },
      });
    };
    if (f.id) {
      const id = f.id;
      this.http.put('/api/admin/artworks/' + id + '/details', body, { headers: this.headers() }).subscribe({
        next: () => uploadThen(id, 'Artwork updated'),
        error: fail,
      });
    } else {
      this.http.post<{ id: string }>('/api/admin/artworks', body, { headers: this.headers() }).subscribe({
        next: (res) => uploadThen(res.id, 'Artwork created'),
        error: fail,
      });
    }
  }

  deleteInquiry(q: InquiryRow): void {
    const extra = q.attachments.length ? ' and its ' + q.attachments.length + ' attachment(s)' : '';
    if (!window.confirm('Delete inquiry ' + q.reference_code + extra + '? This cannot be undone.')) return;
    this.http.delete('/api/admin/inquiries/' + q.id, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Inquiry deleted'); this.loadAll(); },
      error: () => this.flash('Delete failed'),
    });
  }

  openSlideForm(): void {
    this.formError.set(null);
    this.slideFile = null;
    this.slideForm.set({ source: 'upload', artwork_id: '', cta_route: '/works', headline: emptyI18n(), subtitle: emptyI18n(), caption: emptyI18n() });
  }

  pickSlideFile(ev: Event): void {
    this.slideFile = (ev.target as HTMLInputElement).files?.[0] ?? null;
  }

  saveSlide(): void {
    const sf = this.slideForm();
    if (!sf) return;
    if (!sf.headline.en.trim()) { this.formError.set('English headline is required.'); return; }
    if (sf.source === 'upload' && !this.slideFile) { this.formError.set('Choose an image to upload.'); return; }
    if (sf.source === 'artwork' && !sf.artwork_id) { this.formError.set('Choose an artwork.'); return; }
    const fd = new FormData();
    if (sf.source === 'upload' && this.slideFile) fd.append('file', this.slideFile);
    if (sf.source === 'artwork') fd.append('artwork_id', sf.artwork_id);
    fd.append('cta_route', sf.cta_route.trim() || '/works');
    for (const l of LANGS) {
      fd.append('headline_' + l, sf.headline[l]);
      fd.append('subtitle_' + l, sf.subtitle[l]);
      fd.append('caption_' + l, sf.caption[l]);
    }
    this.saving.set(true);
    this.http.post('/api/admin/slides', fd, { headers: this.headers() }).subscribe({
      next: () => { this.saving.set(false); this.slideForm.set(null); this.slideFile = null; this.flash('Slide added'); this.loadAll(); },
      error: (e) => { this.saving.set(false); this.formError.set(e?.error?.message || 'Could not add slide'); },
    });
  }

  moveSlide(s: SlideRow, dir: -1 | 1): void {
    const list = [...this.slides()].sort((a, b) => a.sort_order - b.sort_order);
    const i = list.findIndex((x) => x.id === s.id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    const updates = list.map((x, idx) => ({ id: x.id, order: idx + 1 })).filter((u, idx) => list[idx].sort_order !== u.order);
    let pending = updates.length;
    if (pending === 0) return;
    for (const u of updates) {
      this.http.patch('/api/admin/slides/' + u.id, { sort_order: u.order }, { headers: this.headers() }).subscribe({
        next: () => { if (--pending === 0) { this.flash('Slide order updated'); this.loadAll(); } },
        error: () => { if (--pending === 0) this.loadAll(); },
      });
    }
  }

  deleteSlide(s: SlideRow): void {
    if (!window.confirm('Delete hero slide "' + s.headline_i18n.en + '"?')) return;
    this.http.delete('/api/admin/slides/' + s.id, { headers: this.headers() }).subscribe({
      next: () => { this.flash('Slide deleted'); this.loadAll(); },
      error: () => this.flash('Delete failed'),
    });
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
