import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { ApiService } from './api.service';
import { Artwork, LOCALES, Locale, pickI18n, primarySrc } from './models';

type PageKey = 'home' | 'works' | 'showroom' | 'commissions' | 'process' | 'about' | 'contact' | 'legal';

interface PageSeo {
  title: string;
  description: string;
}

const SITE = 'Pavel Ilava';
const DEFAULT_IMAGE = '/media/works/cavalry-horizon.jpg';
const OG_LOCALES: Record<Locale, string> = { en: 'en_US', fr: 'fr_FR', nl: 'nl_NL', ru: 'ru_RU' };

const KEYWORDS: Record<Locale, string> = {
  en: 'Pavel Ilava, muralist, fresco, fresco painter, mural artist, painter, architectural murals, wall painting, mineral plaster art, figurative painting, art commissions, mural commissions, buy paintings, Amsterdam, Paris, Moscow',
  fr: 'Pavel Ilava, muraliste, fresque, fresquiste, peintre, peintre muraliste, fresques architecturales, peinture murale, art sur enduit minéral, peinture figurative, commande de fresque, commande artistique, achat de tableaux, Amsterdam, Paris, Moscou',
  nl: 'Pavel Ilava, muralist, fresco, frescoschilder, muurschilder, kunstschilder, architecturale muurschilderingen, wandschildering, minerale pleisterkunst, figuratieve schilderkunst, kunstopdrachten, muurschildering op opdracht, schilderijen kopen, Amsterdam, Parijs, Moskou',
  ru: 'Павел Илава, Pavel Ilava, муралист, фреска, художник-монументалист, художник, роспись стен, архитектурные фрески, настенная живопись, минеральная штукатурка, фигуративная живопись, заказ фрески, заказ росписи, купить картину, Амстердам, Париж, Москва',
};

const PAGES: Record<Locale, Record<PageKey, PageSeo>> = {
  en: {
    home: { title: 'Pavel Ilava — Muralist, Fresco Painter & Painter', description: 'Pavel Ilava, muralist and painter: architectural murals, frescoes, mineral plaster walls, figurative canvases and painted objects. Commissions and works for sale.' },
    works: { title: 'Selected Works — Pavel Ilava', description: 'Portfolio of Pavel Ilava: architectural murals, plaster reliefs, figurative canvases, painted objects and works on paper.' },
    showroom: { title: 'Showroom — Works for Sale by Pavel Ilava', description: 'Finished paintings and artworks by Pavel Ilava available for acquisition. Prices on request; enquire about a piece directly.' },
    commissions: { title: 'Architectural Mural & Fresco Commissions — Pavel Ilava', description: 'Commission a mural, fresco or mineral plaster wall by Pavel Ilava for homes, hotels, offices and public spaces in the Netherlands and France.' },
    process: { title: 'Commission Process — Pavel Ilava', description: 'How a mural or fresco commission with Pavel Ilava works: brief, concept, written quotation, on-site execution, sealing and handover.' },
    about: { title: 'About the Artist — Pavel Ilava, Muralist & Painter', description: 'Pavel Ilava is a Russian painter and muralist working between Amsterdam, Paris, Berlin, New York and Moscow.' },
    contact: { title: 'Contact & Enquiries — Pavel Ilava', description: 'Contact Pavel Ilava and Interchouette about mural commissions, artwork purchases and studio enquiries.' },
    legal: { title: 'Legal Notice & Privacy — Pavel Ilava', description: 'Legal notice, publisher information and privacy policy of the Pavel Ilava website, published by Interchouette.' },
  },
  fr: {
    home: { title: 'Pavel Ilava — Muraliste, fresquiste et peintre', description: 'Pavel Ilava, muraliste et peintre : fresques architecturales, murs en enduit minéral, toiles figuratives et objets peints. Commandes et œuvres à vendre.' },
    works: { title: 'Œuvres choisies — Pavel Ilava', description: 'Portfolio de Pavel Ilava : fresques architecturales, reliefs en enduit, toiles figuratives, objets peints et œuvres sur papier.' },
    showroom: { title: 'Showroom — Œuvres à vendre de Pavel Ilava', description: 'Peintures et œuvres achevées de Pavel Ilava disponibles à l’acquisition. Prix sur demande ; renseignez-vous directement sur une pièce.' },
    commissions: { title: 'Commandes de fresques et peintures murales — Pavel Ilava', description: 'Commandez une fresque, une peinture murale ou un mur en enduit minéral à Pavel Ilava pour maisons, hôtels, bureaux et espaces publics aux Pays-Bas et en France.' },
    process: { title: 'Déroulement d’une commande — Pavel Ilava', description: 'Comment se déroule une commande de fresque avec Pavel Ilava : brief, concept, devis écrit, réalisation sur site, protection et remise.' },
    about: { title: 'À propos de l’artiste — Pavel Ilava, muraliste et peintre', description: 'Pavel Ilava est un peintre et muraliste russe travaillant entre Amsterdam, Paris, Berlin, New York et Moscou.' },
    contact: { title: 'Contact & demandes — Pavel Ilava', description: 'Contactez Pavel Ilava et Interchouette pour une commande de fresque, l’achat d’une œuvre ou une demande au studio.' },
    legal: { title: 'Mentions légales & confidentialité — Pavel Ilava', description: 'Mentions légales, informations sur l’éditeur et politique de confidentialité du site de Pavel Ilava, édité par Interchouette.' },
  },
  nl: {
    home: { title: 'Pavel Ilava — Muralist, frescoschilder & kunstschilder', description: 'Pavel Ilava, muralist en kunstschilder: architecturale muurschilderingen, fresco’s, minerale pleisterwanden, figuratieve doeken en beschilderde objecten. Opdrachten en werken te koop.' },
    works: { title: 'Geselecteerde werken — Pavel Ilava', description: 'Portfolio van Pavel Ilava: architecturale muurschilderingen, pleisterreliëfs, figuratieve doeken, beschilderde objecten en werken op papier.' },
    showroom: { title: 'Showroom — Werken te koop van Pavel Ilava', description: 'Voltooide schilderijen en kunstwerken van Pavel Ilava beschikbaar voor aankoop. Prijs op aanvraag; vraag direct naar een stuk.' },
    commissions: { title: 'Opdrachten voor muurschilderingen en fresco’s — Pavel Ilava', description: 'Geef Pavel Ilava opdracht voor een muurschildering, fresco of minerale pleisterwand voor woningen, hotels, kantoren en openbare ruimtes in Nederland en Frankrijk.' },
    process: { title: 'Werkwijze bij opdrachten — Pavel Ilava', description: 'Zo verloopt een opdracht voor een muurschildering bij Pavel Ilava: briefing, concept, schriftelijke offerte, uitvoering ter plaatse, bescherming en oplevering.' },
    about: { title: 'Over de kunstenaar — Pavel Ilava, muralist & schilder', description: 'Pavel Ilava is een Russische kunstschilder en muralist die werkt tussen Amsterdam, Parijs, Berlijn, New York en Moskou.' },
    contact: { title: 'Contact & aanvragen — Pavel Ilava', description: 'Neem contact op met Pavel Ilava en Interchouette over opdrachten voor muurschilderingen, aankoop van kunstwerken en vragen aan het atelier.' },
    legal: { title: 'Juridische informatie & privacy — Pavel Ilava', description: 'Juridische informatie, gegevens van de uitgever en privacybeleid van de website van Pavel Ilava, uitgegeven door Interchouette.' },
  },
  ru: {
    home: { title: 'Павел Илава — муралист, художник-монументалист и живописец', description: 'Павел Илава, муралист и живописец: архитектурные фрески, росписи стен, минеральная штукатурка, фигуративные полотна и расписные объекты. Заказы и работы на продажу.' },
    works: { title: 'Избранные работы — Павел Илава', description: 'Портфолио Павла Илавы: архитектурные фрески, рельефы из штукатурки, фигуративные полотна, расписные объекты и работы на бумаге.' },
    showroom: { title: 'Шоурум — работы Павла Илавы на продажу', description: 'Завершённые картины и работы Павла Илавы, доступные для приобретения. Цена по запросу; свяжитесь с нами по поводу конкретной работы.' },
    commissions: { title: 'Заказ фресок и росписи стен — Павел Илава', description: 'Закажите фреску, роспись стены или стену из минеральной штукатурки у Павла Илавы для домов, отелей, офисов и общественных пространств в Нидерландах и Франции.' },
    process: { title: 'Как проходит заказ — Павел Илава', description: 'Как проходит заказ фрески у Павла Илавы: бриф, концепция, письменное предложение, выполнение на месте, защитное покрытие и сдача работы.' },
    about: { title: 'О художнике — Павел Илава, муралист и живописец', description: 'Павел Илава — российский живописец и муралист, работающий между Амстердамом, Парижем, Берлином, Нью-Йорком и Москвой.' },
    contact: { title: 'Контакты и запросы — Павел Илава', description: 'Свяжитесь с Павлом Илавой и Interchouette по поводу заказа росписи, покупки работы или вопросов к студии.' },
    legal: { title: 'Правовая информация и конфиденциальность — Павел Илава', description: 'Правовая информация, сведения об издателе и политика конфиденциальности сайта Павла Илавы, издаваемого Interchouette.' },
  },
};

const PUBLISHER = {
  '@type': 'Organization',
  '@id': 'https://interchouette.net/#organization',
  name: 'Interchouette',
  alternateName: 'Interchouette ITC',
  url: 'https://interchouette.net/',
  email: 'contact@interchouette.net',
  identifier: { '@type': 'PropertyValue', propertyID: 'KvK', value: '88373479' },
  address: { '@type': 'PostalAddress', addressLocality: 'Hilversum', addressCountry: 'NL' },
};

const ARTIST_ID_PATH = '/en/about#artist';

/** Sets translated titles, descriptions, canonical, social tags and JSON-LD on each navigation. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly api = inject(ApiService);
  private currentKey = '';

  start(): void {
    this.apply();
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.apply());
  }

  private apply(): void {
    if (typeof document === 'undefined') return;
    const path = this.router.url.split('?')[0].split('#')[0];
    const parts = path.split('/').filter(Boolean);
    const lang: Locale = (LOCALES as readonly string[]).includes(parts[0] ?? '') ? (parts[0] as Locale) : 'en';
    const rest = (LOCALES as readonly string[]).includes(parts[0] ?? '') ? parts.slice(1) : parts;
    const key = `${lang}/${rest.join('/')}`;
    this.currentKey = key;

    if (rest[0] === 'works' && rest[1]) {
      const slug = decodeURIComponent(rest[1]);
      const fallback = PAGES[lang].works;
      this.setPage(lang, fallback.title, fallback.description, path, DEFAULT_IMAGE, 'website');
      this.api.getArtwork(slug).subscribe({
        next: (w) => {
          if (this.currentKey === key) this.setArtwork(lang, w, path);
        },
        error: () => undefined,
      });
      return;
    }

    const page = (rest[0] ?? 'home') as PageKey;
    const seo = PAGES[lang][page] ?? PAGES[lang].home;
    this.setPage(lang, seo.title, seo.description, path, DEFAULT_IMAGE, 'website');
    this.setJsonLd(rest.length === 0 ? this.homeJsonLd(lang) : null);
  }

  private setArtwork(lang: Locale, w: Artwork, path: string): void {
    const name = pickI18n(w.title_i18n, lang);
    const story = pickI18n(w.story_i18n, lang);
    const medium = pickI18n(w.medium_i18n, lang);
    const title = `${name} — ${SITE}`;
    const description = (story || [name, medium, w.year ? String(w.year) : ''].filter(Boolean).join(', ')).slice(0, 300);
    const m = w.media[0];
    const image = m ? `${m.storage_key}.jpg` : DEFAULT_IMAGE;
    this.setPage(lang, title, description, path, image, 'article');

    const origin = window.location.origin;
    const artwork: Record<string, unknown> = {
      '@type': 'VisualArtwork',
      '@id': `${origin}${path}#artwork`,
      name,
      url: `${origin}${path}`,
      image: this.absolute(m ? primarySrc(m.storage_key, m.max_width) : DEFAULT_IMAGE),
      creator: { '@id': `${origin}${ARTIST_ID_PATH}` },
      publisher: { '@id': PUBLISHER['@id'] },
      inLanguage: lang,
    };
    if (story) artwork['description'] = story;
    if (medium) artwork['artMedium'] = medium;
    if (w.year) artwork['dateCreated'] = String(w.year);
    if (w.width_cm && w.height_cm) {
      artwork['width'] = { '@type': 'QuantitativeValue', value: w.width_cm, unitCode: 'CMT' };
      artwork['height'] = { '@type': 'QuantitativeValue', value: w.height_cm, unitCode: 'CMT' };
    }
    this.setJsonLd({ '@context': 'https://schema.org', '@graph': [artwork, this.artist(origin), PUBLISHER] });
  }

  private artist(origin: string): Record<string, unknown> {
    return {
      '@type': 'Person',
      '@id': `${origin}${ARTIST_ID_PATH}`,
      name: SITE,
      alternateName: 'Павел Илава',
      url: `${origin}/en`,
      jobTitle: 'Muralist and painter',
      image: this.absolute('/media/works/artist-portrait.jpg'),
      description: PAGES.en.about.description,
    };
  }

  private homeJsonLd(lang: Locale): Record<string, unknown> {
    const origin = window.location.origin;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          name: SITE,
          url: `${origin}/${lang}`,
          inLanguage: lang,
          publisher: { '@id': PUBLISHER['@id'] },
        },
        this.artist(origin),
        PUBLISHER,
      ],
    };
  }

  private setPage(lang: Locale, title: string, description: string, path: string, image: string, ogType: string): void {
    const origin = window.location.origin;
    const url = `${origin}${path === '/' ? '/en' : path}`;
    const absImage = this.absolute(image);
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'keywords', content: KEYWORDS[lang] });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:locale', content: OG_LOCALES[lang] });
    this.meta.updateTag({ property: 'og:image', content: absImage });
    this.meta.updateTag({ property: 'og:site_name', content: SITE });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: absImage });
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }

  private setJsonLd(data: Record<string, unknown> | null): void {
    document.head.querySelectorAll('script[data-pi-jsonld]').forEach((el) => el.remove());
    if (!data) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-pi-jsonld', '1');
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  private absolute(src: string): string {
    if (/^https?:\/\//.test(src)) return src;
    return `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;
  }
}
