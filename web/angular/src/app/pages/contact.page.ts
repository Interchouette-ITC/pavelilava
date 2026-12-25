import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Artwork, pickI18n, primarySrc } from '../core/models';

@Component({
  selector: 'pi-contact-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().contact.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().contact.title }}</h1>
        <p class="lead">{{ i18n.t().contact.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container contact-layout">
        <div>
          <div class="info-card">
            <div class="eyebrow">{{ i18n.t().contact.intakeNoteTitle }}</div>
            <p>{{ i18n.t().contact.intakeNoteBody }}</p>
          </div>

          @if (selectedArtwork(); as w) {
            <div class="piece-card">
              <div class="piece-card__img">
                @if (w.media[0]) {
                  <img [src]="primary(w.media[0].storage_key, w.media[0].max_width)" [alt]="pick(w.title_i18n)" />
                }
              </div>
              <div class="piece-card__info">
                <div class="eyebrow">{{ i18n.t().contact.selectedPiece }}</div>
                <h3 class="serif">{{ pick(w.title_i18n) }}</h3>
                <div class="piece-ref tabular">{{ w.reference_code }}</div>
                <button type="button" class="link-btn" (click)="clearPiece()">{{ i18n.t().contact.removePiece }}</button>
              </div>
            </div>
          }
        </div>

        <div class="form-wrap">
          @if (submittedRef(); as ref) {
            <div class="success-box">
              <div class="eyebrow">{{ i18n.t().contact.referenceLabel }}</div>
              <h2 class="serif">{{ i18n.t().contact.successTitle }}</h2>
              <p>{{ i18n.t().contact.successBody }}</p>
              <div class="ref-code tabular">{{ ref }}</div>
              <button type="button" class="btn btn--outline" (click)="resetForm()">{{ i18n.t().contact.another }}</button>
            </div>
          } @else {
            <form (ngSubmit)="submit()" class="form" novalidate>
              <!-- Honeypot field -->
              <input type="text" name="website" [(ngModel)]="form.website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />

              <div class="row2">
                <label class="field">
                  <span>{{ i18n.t().contact.requestType }} *</span>
                  <select name="request_type" [(ngModel)]="form.request_type" required>
                    @for (k of requestTypeKeys; track k) {
                      <option [value]="k">{{ i18n.t().contact.requestTypes[k] }}</option>
                    }
                  </select>
                </label>
                <label class="field">
                  <span>{{ i18n.t().contact.clientType }}</span>
                  <select name="client_type" [(ngModel)]="form.client_type">
                    @for (k of clientTypeKeys; track k) {
                      <option [value]="k">{{ i18n.t().contact.clientTypes[k] }}</option>
                    }
                  </select>
                </label>
              </div>

              <div class="row2">
                <label class="field">
                  <span>{{ i18n.t().contact.name }} *</span>
                  <input type="text" name="name" [(ngModel)]="form.name" required />
                </label>
                <label class="field">
                  <span>{{ i18n.t().contact.company }}</span>
                  <input type="text" name="company" [(ngModel)]="form.company" />
                </label>
              </div>

              <div class="row2">
                <label class="field">
                  <span>{{ i18n.t().contact.email }} *</span>
                  <input type="email" name="email" [(ngModel)]="form.email" required />
                </label>
                <label class="field">
                  <span>{{ i18n.t().contact.phone }}</span>
                  <input type="tel" name="phone" [(ngModel)]="form.phone" />
                </label>
              </div>

              <div class="row2">
                <label class="field">
                  <span>{{ i18n.t().contact.country }} *</span>
                  <select name="country" [(ngModel)]="form.country" required>
                    <option value="NL">{{ i18n.t().contact.countryNL }}</option>
                    <option value="FR">{{ i18n.t().contact.countryFR }}</option>
                    <option value="OTHER">{{ i18n.t().contact.countryOther }}</option>
                  </select>
                </label>
                <label class="field">
                  <span>{{ i18n.t().contact.city }} *</span>
                  <input type="text" name="city" [(ngModel)]="form.city" required />
                </label>
              </div>

              @if (form.country === 'OTHER') {
                <div class="other-note">{{ i18n.t().contact.countryOtherNote }}</div>
              }

              @if (form.request_type !== 'artwork_purchase') {
                <div class="dims-block">
                  <div class="eyebrow" style="margin-bottom:0.65rem;">{{ i18n.t().contact.dimensionsLabel }}</div>
                  <div class="row3">
                    <label class="field">
                      <span>{{ i18n.t().contact.widthM }}</span>
                      <input type="number" step="0.1" min="0" name="width_m" [(ngModel)]="form.width_m" />
                    </label>
                    <label class="field">
                      <span>{{ i18n.t().contact.heightM }}</span>
                      <input type="number" step="0.1" min="0" name="height_m" [(ngModel)]="form.height_m" />
                    </label>
                    <label class="field">
                      <span>{{ i18n.t().contact.surface }}</span>
                      <select name="surface" [(ngModel)]="form.surface">
                        @for (k of surfaceKeys; track k) {
                          <option [value]="k">{{ i18n.t().contact.surfaces[k] }}</option>
                        }
                      </select>
                    </label>
                  </div>
                  @if (estimatedArea() > 0) {
                    <div class="area-pill tabular">
                      <strong>{{ i18n.t().contact.estimatedArea }}: {{ estimatedArea() | number:'1.1-1' }} m²</strong>
                      <span>— {{ i18n.t().contact.areaNote }}</span>
                    </div>
                  }
                </div>
              }

              <label class="field">
                <span>{{ i18n.t().contact.timeline }}</span>
                <select name="timeline" [(ngModel)]="form.timeline">
                  @for (k of timelineKeys; track k) {
                    <option [value]="k">{{ i18n.t().contact.timelines[k] }}</option>
                  }
                </select>
              </label>

              <label class="field">
                <span>{{ i18n.t().contact.message }} *</span>
                <textarea name="message" rows="5" [(ngModel)]="form.message" required></textarea>
              </label>

              <label class="field">
                <span>{{ i18n.t().contact.attachments }}</span>
                <input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" (change)="onFiles($event)" />
                <small class="hint">{{ i18n.t().contact.attachmentsHint }}</small>
              </label>

              <label class="consent">
                <input type="checkbox" name="consent_gdpr" [(ngModel)]="form.consent_gdpr" required />
                <span>{{ i18n.t().contact.consent }} (<a [routerLink]="i18n.link('legal')">{{ i18n.t().footer.legalLink }}</a>)</span>
              </label>

              @if (errorMsg()) {
                <div class="err-box">{{ errorMsg() }}</div>
              }

              <button type="submit" class="btn btn--primary" [disabled]="submitting()">
                {{ submitting() ? i18n.t().contact.submitting : i18n.t().contact.submit }}
              </button>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .contact-layout { display: grid; grid-template-columns: 0.85fr 1.15fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start; }
    .info-card { padding: 1.5rem; background: var(--paper); border: 1px solid var(--rule); border-left: 3px solid var(--slate); margin-bottom: 1.5rem; }
    .info-card p { margin: 0.45rem 0 0; font-size: 0.92rem; color: var(--muted); }
    .piece-card { display: grid; grid-template-columns: 110px 1fr; gap: 1rem; padding: 1rem; background: var(--paper); border: 1px solid var(--rule); align-items: center; }
    .piece-card__img img { width: 100%; aspect-ratio: 4/5; object-fit: cover; border: 1px solid var(--rule); }
    .piece-card h3 { font-size: 1.35rem; margin: 0.25rem 0; }
    .piece-ref { font-size: 0.78rem; color: var(--muted); margin-bottom: 0.4rem; }
    .link-btn { background: none; border: none; padding: 0; color: var(--terracotta); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; cursor: pointer; text-decoration: underline; }

    .form { display: grid; gap: 1.25rem; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .row3 { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.8rem; font-weight: 500; letter-spacing: 0.04em; color: var(--ink); }
    .field input, .field select, .field textarea {
      background: var(--paper); border: 1px solid var(--rule); padding: 0.72rem 0.85rem;
      font-size: 0.94rem; color: var(--ink); border-radius: var(--radius); outline: none; transition: border-color 0.2s;
    }
    .field input:focus, .field select:focus, .field textarea:focus { border-color: var(--ink); }
    .dims-block { padding: 1.15rem; background: var(--paper); border: 1px solid var(--rule); }
    .area-pill { margin-top: 0.75rem; font-size: 0.84rem; color: var(--slate); display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .other-note { padding: 0.85rem 1rem; background: #f2eef6; border: 1px solid #d2c8df; font-size: 0.88rem; color: #3a3147; }
    .hint { font-weight: 400; color: var(--muted); font-size: 0.76rem; }
    .consent { display: flex; gap: 0.65rem; align-items: flex-start; font-size: 0.85rem; color: var(--muted); line-height: 1.5; }
    .consent input { margin-top: 0.25rem; }
    .consent a { text-decoration: underline; color: var(--ink); }
    .hp { position: absolute; left: -9999px; opacity: 0; height: 0; width: 0; }
    .err-box { padding: 0.85rem 1rem; background: #f7e9e7; border: 1px solid #e0b7b1; color: #7e251b; font-size: 0.9rem; }
    .success-box { padding: 2.5rem; background: var(--paper); border: 1px solid var(--rule); border-left: 3px solid var(--sage); }
    .success-box h2 { font-size: 2.2rem; margin: 0.4rem 0 0.75rem; }
    .success-box p { color: var(--muted); margin: 0 0 1.25rem; }
    .ref-code { font-size: 1.3rem; font-weight: 600; letter-spacing: 0.08em; color: var(--ink); padding: 0.65rem 1rem; background: var(--chalk); border: 1px solid var(--rule); display: inline-block; margin-bottom: 1.5rem; }
    @media (max-width: 860px) { .contact-layout, .row2, .row3 { grid-template-columns: 1fr; } }
  `],
})
export class ContactPage implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly requestTypeKeys = ['trowel_wall', 'painted_mural', 'corporate_series', 'artwork_purchase', 'original_commission', 'press_other'];
  readonly clientTypeKeys = ['company', 'architecture_studio', 'hospitality', 'public_institution', 'private'];
  readonly surfaceKeys = ['drywall', 'plaster', 'brick_concrete', 'wood_panel', 'unknown'];
  readonly timelineKeys = ['urgent', '1_3_months', '3_6_months', 'flexible'];

  readonly selectedArtwork = signal<Artwork | null>(null);
  readonly submitting = signal(false);
  readonly submittedRef = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);
  private files: File[] = [];
  private startedMs = Date.now();

  form = {
    request_type: 'trowel_wall',
    client_type: 'company',
    artwork_slug: '',
    name: '',
    company: '',
    email: '',
    phone: '',
    city: '',
    country: 'NL',
    width_m: null as number | null,
    height_m: null as number | null,
    surface: 'plaster',
    timeline: '1_3_months',
    message: '',
    consent_gdpr: false,
    website: '',
  };

  readonly estimatedArea = computed(() => {
    const w = Number(this.form.width_m ?? 0);
    const h = Number(this.form.height_m ?? 0);
    return w > 0 && h > 0 ? w * h : 0;
  });

  ngOnInit(): void {
    this.startedMs = Date.now();
    this.route.queryParamMap.subscribe((qp) => {
      const t = qp.get('type');
      if (t && this.requestTypeKeys.includes(t)) this.form.request_type = t;
      const slug = qp.get('artwork');
      if (slug) {
        this.form.artwork_slug = slug;
        if (!t) this.form.request_type = 'artwork_purchase';
        this.api.getArtwork(slug).subscribe({
          next: (w) => {
            this.selectedArtwork.set(w);
            if (!this.form.message) {
              this.form.message = `Enquiry regarding "${pickI18n(w.title_i18n, this.i18n.locale())}" (${w.reference_code}).`;
            }
          },
        });
      }
    });
  }

  onFiles(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.files = input.files ? Array.from(input.files).slice(0, 5) : [];
  }

  clearPiece(): void {
    this.selectedArtwork.set(null);
    this.form.artwork_slug = '';
  }

  resetForm(): void {
    this.submittedRef.set(null);
    this.errorMsg.set(null);
    this.files = [];
    this.startedMs = Date.now();
    this.form.message = '';
    this.form.consent_gdpr = false;
  }

  submit(): void {
    this.errorMsg.set(null);
    if (!this.form.name.trim() || !this.form.email.trim() || !this.form.city.trim() || this.form.message.trim().length < 10) {
      this.errorMsg.set(this.i18n.t().contact.errRequired);
      return;
    }
    if (!['NL', 'FR', 'OTHER'].includes(this.form.country)) {
      this.errorMsg.set(this.i18n.t().contact.errCountry);
      return;
    }
    if (!this.form.consent_gdpr) {
      this.errorMsg.set(this.i18n.t().contact.errConsent);
      return;
    }

    this.submitting.set(true);
    const req$ = this.files.length > 0 ? this.sendMultipart() : this.sendJson();
    req$.subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.submittedRef.set(res.referenceCode);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = err?.error?.violations?.[0]?.message || err?.error?.message || this.i18n.t().contact.errGeneric;
        this.errorMsg.set(msg);
      },
    });
  }

  private sendJson() {
    return this.api.submitInquiryJson({
      ...this.form,
      artwork_slug: this.form.artwork_slug || null,
      width_m: this.form.width_m ? Number(this.form.width_m) : null,
      height_m: this.form.height_m ? Number(this.form.height_m) : null,
      locale: this.i18n.locale(),
      form_started_ms: this.startedMs,
    });
  }

  private sendMultipart() {
    const fd = new FormData();
    Object.entries(this.form).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') fd.append(k, String(v));
    });
    fd.append('locale', this.i18n.locale());
    fd.append('form_started_ms', String(this.startedMs));
    this.files.forEach((f) => fd.append('files', f, f.name));
    return this.api.submitInquiryMultipart(fd);
  }

  pick(t: Parameters<typeof pickI18n>[0]): string { return pickI18n(t, this.i18n.locale()); }
  primary(k: string, mw: number): string { return primarySrc(k, mw); }
}
