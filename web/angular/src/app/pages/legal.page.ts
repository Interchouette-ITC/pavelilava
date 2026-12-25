import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { PublisherSettings } from '../core/models';

@Component({
  selector: 'pi-legal-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-hero">
      <div class="container">
        <div class="eyebrow">{{ i18n.t().legal.eyebrow }}</div>
        <h1 class="serif">{{ i18n.t().legal.title }}</h1>
        <p class="lead">{{ i18n.t().legal.lead }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container legal-wrap">
        <article class="block">
          <h2 class="serif">{{ i18n.t().legal.publisherTitle }}</h2>
          <p>{{ i18n.t().legal.publisherIntro }}</p>
          <p class="highlight">{{ i18n.t().legal.roleClarification }}</p>
          <dl class="imprint">
            <div><dt>Entity</dt><dd>{{ pub()?.name || 'Interchouette' }}</dd></div>
            @if (pub()?.kvk) { <div><dt>{{ i18n.t().legal.kvkLabel }}</dt><dd class="tabular">{{ pub()?.kvk }}</dd></div> }
            @if (pub()?.vatId) { <div><dt>{{ i18n.t().legal.vatLabel }}</dt><dd class="tabular">{{ pub()?.vatId }}</dd></div> }
            <div><dt>{{ i18n.t().legal.locationLabel }}</dt><dd>{{ pub()?.locality || 'Hilversum, Netherlands' }}</dd></div>
            <div><dt>{{ i18n.t().legal.serviceAreaLabel }}</dt><dd>{{ i18n.t().legal.serviceAreaValue }}</dd></div>
            <div><dt>{{ i18n.t().legal.websiteLabel }}</dt><dd><a [href]="pub()?.url || 'https://interchouette.net/'" target="_blank" rel="noopener">{{ pub()?.url || 'https://interchouette.net/' }}</a></dd></div>
          </dl>
        </article>

        <article class="block">
          <h2 class="serif">{{ i18n.t().legal.privacyTitle }}</h2>
          <p>{{ i18n.t().legal.privacyBody1 }}</p>
          <p>{{ i18n.t().legal.privacyBody2 }}</p>
          <p>{{ i18n.t().legal.privacyBody3 }}</p>
        </article>

        <article class="block">
          <h2 class="serif">{{ i18n.t().legal.termsTitle }}</h2>
          <p>{{ i18n.t().legal.termsBody }}</p>
        </article>
      </div>
    </section>
  `,
  styles: [`
    .legal-wrap { max-width: 820px; display: grid; gap: 3rem; }
    .block h2 { font-size: 2.1rem; margin-bottom: 1rem; }
    .block p { color: var(--muted); font-size: 0.98rem; line-height: 1.75; margin: 0 0 1rem; }
    .highlight { color: var(--ink) !important; background: var(--paper); border: 1px solid var(--rule); border-left: 3px solid var(--slate); padding: 1.1rem 1.25rem; }
    .imprint { margin: 1.25rem 0 0; border-top: 1px solid var(--rule); }
    .imprint div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid var(--rule); font-size: 0.92rem; }
    .imprint dt { color: var(--muted); }
    .imprint dd { margin: 0; font-weight: 500; }
    .imprint a { color: var(--slate); text-decoration: underline; text-underline-offset: 3px; }
  `],
})
export class LegalPage implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  readonly pub = signal<PublisherSettings | null>(null);

  ngOnInit(): void {
    this.api.getPublicSettings().subscribe({ next: (s) => this.pub.set(s.publisher ?? null) });
  }
}
