import { Locale } from './models';

export interface SiteDict {
  nav: { works: string; showroom: string; commissions: string; process: string; about: string; wall: string; contact: string };
  citiesStrip: string;
  intakeStrip: string;
  hero: { viewProject: string; requestQuote: string; pause: string; play: string; prev: string; next: string };
  home: {
    manifestoEyebrow: string; manifestoTitle: string; manifestoBody: string; manifestoBody2: string;
    collectionsEyebrow: string; collectionsTitle: string; viewAllWorks: string; worksCount: string;
    showroomEyebrow: string; showroomTitle: string; showroomLead: string; browseShowroom: string;
    processEyebrow: string; processTitle: string; learnProcess: string;
    ctaTitle: string; ctaBody: string; ctaButton: string;
  };
  works: {
    eyebrow: string; title: string; lead: string; all: string;
    viewMasonry: string; viewFilmstrip: string; openDetail: string; close: string; zoomIn: string; zoomOut: string; copyLink: string; linkCopied: string; share: string;
  };
  detail: {
    backToWorks: string; reference: string; year: string; medium: string; surface: string; dimensions: string; collection: string; availability: string; price: string;
    priceOnRequest: string; enquirePiece: string; commissionSimilar: string; relatedTitle: string; shareTitle: string;
  };
  showroom: {
    eyebrow: string; title: string; lead: string;
    all: string; available: string; onRequest: string; sold: string;
    priceOnRequest: string; enquire: string; empty: string;
    sortLabel: string;
    sort: { default: string; yearDesc: string; yearAsc: string; title: string; collection: string; availability: string; priceAsc: string; priceDesc: string };
    noteTitle: string; noteBody: string;
  };
  commissions: {
    eyebrow: string; title: string; lead: string;
    serviceAreaTitle: string; serviceAreaBody: string;
    packagesEyebrow: string; packagesTitle: string; fromPrefix: string; onQuote: string;
    packages: Array<{ name: string; audience: string; scope: string; price: string; desc: string }>;
    reassurancesTitle: string;
    reassurances: Array<{ title: string; desc: string }>;
    ctaTitle: string; ctaBtn: string;
  };
  process: {
    eyebrow: string; title: string; lead: string;
    steps: Array<{ num: string; title: string; desc: string }>;
    faqTitle: string;
    faqs: Array<{ q: string; a: string }>;
  };
  about: {
    eyebrow: string; title: string; lead: string;
    statementTitle: string; statementP1: string; statementP2: string; statementP3: string;
    citiesTitle: string; citiesNote: string;
    atelierEyebrow: string; atelierTitle: string; atelierLead: string;
    portraitCaption: string; portraitAlt: string;
  };
  contact: {
    eyebrow: string; title: string; lead: string;
    intakeNoteTitle: string; intakeNoteBody: string;
    selectedPiece: string; removePiece: string;
    requestType: string; clientType: string; name: string; company: string; email: string; phone: string;
    city: string; country: string; countryNL: string; countryFR: string; countryOther: string;
    countryOtherNote: string;
    dimensionsLabel: string; widthM: string; heightM: string; estimatedArea: string; areaNote: string;
    surface: string; timeline: string; message: string; attachments: string; attachmentsHint: string;
    consent: string; submit: string; submitting: string;
    successTitle: string; successBody: string; referenceLabel: string; another: string;
    errGeneric: string; errRequired: string; errCountry: string; errConsent: string;
    errName: string; errNameShort: string; errEmail: string; errEmailFormat: string; errCity: string; errCityShort: string; errMessage: string; errFixFields: string;
    requestTypes: Record<string, string>;
    clientTypes: Record<string, string>;
    surfaces: Record<string, string>;
    timelines: Record<string, string>;
  };
  legal: {
    eyebrow: string; title: string; lead: string;
    publisherTitle: string; publisherIntro: string;
    roleClarification: string;
    kvkLabel: string; locationLabel: string; websiteLabel: string; serviceAreaLabel: string; serviceAreaValue: string;
    privacyTitle: string; privacyBody1: string; privacyBody2: string; privacyBody3: string;
    termsTitle: string; termsBody: string;
  };
  footer: {
    tagline: string; explore: string; commission: string;
    handledBy: string; legalLink: string; copyright: string;
  };
}

export const DICT: Record<Locale, SiteDict> = {
  en: {
    nav: { works: 'Works', showroom: 'Showroom', commissions: 'Commissions', process: 'Process', about: 'About', wall: 'Wall', contact: 'Contact' },
    citiesStrip: 'AMSTERDAM · PARIS · BERLIN · NEW YORK · MOSCOW',
    intakeStrip: 'Commission intake open for the Netherlands & France',
    hero: { viewProject: 'View work', requestQuote: 'Request a quote', pause: 'Pause', play: 'Play', prev: 'Previous slide', next: 'Next slide' },
    home: {
      manifestoEyebrow: 'Architectural Monograph',
      manifestoTitle: 'Raw plaster, mineral pigments, and figurative stillness.',
      manifestoBody: 'Pavel Ilava works across architectural walls, lime frescoes, raw timber panels, painted sculptural objects, and intimate works on paper. Each surface carries the quiet weight of European and Russian painterly craft.',
      manifestoBody2: 'From hand-troweled mineral walls in workplaces and hospitality interiors to standalone studio works available in the showroom, projects balance material texture with enduring composition.',
      collectionsEyebrow: 'Selected Archive',
      collectionsTitle: 'Bodies of Work',
      viewAllWorks: 'Explore full archive',
      worksCount: 'works',
      showroomEyebrow: 'Available Originals',
      showroomTitle: 'Showroom',
      showroomLead: 'Canvases, timber panels, painted boxes, and works on paper available on request. No online checkout — enquire directly with the piece reference.',
      browseShowroom: 'View showroom',
      processEyebrow: 'Collaboration',
      processTitle: 'From wall photo to sealed finish',
      learnProcess: 'See full process & FAQ',
      ctaTitle: 'Planning a wall, hospitality space, or acquisition?',
      ctaBody: 'Share a wall photograph, approximate dimensions, or an artwork reference. Commission intake is currently open for the Netherlands and France.',
      ctaButton: 'Start an enquiry',
    },
    works: {
      eyebrow: 'Portfolio & Archive', title: 'Selected Works',
      lead: 'Murals, lime frescoes, figurative canvases, painted timber boxes, gouache studies on paper, and atelier woodwork.',
      all: 'All works', viewMasonry: 'Gallery grid', viewFilmstrip: 'Filmstrip', openDetail: 'Full dossier', close: 'Close',
      zoomIn: 'Zoom in', zoomOut: 'Reset zoom', copyLink: 'Copy link', linkCopied: 'Copied', share: 'Share',
    },
    detail: {
      backToWorks: 'Back to works', reference: 'Reference', year: 'Year', medium: 'Medium', surface: 'Surface',
      dimensions: 'Dimensions', collection: 'Collection', availability: 'Availability', price: 'Price',
      priceOnRequest: 'On request', enquirePiece: 'Enquire about this piece', commissionSimilar: 'Commission a similar work',
      relatedTitle: 'Related works', shareTitle: 'Share this work',
    },
    showroom: {
      eyebrow: 'Showroom / Works for Sale', title: 'Finished Pieces',
      lead: 'Original studio canvases, wood panels, sculptural painted boxes, and works on paper. Pricing is provided on request.',
      all: 'All', available: 'Available', onRequest: 'On request', sold: 'Sold',
      priceOnRequest: 'Price on request', enquire: 'Enquire about this piece',
      sortLabel: 'Sort by',
      sort: { default: 'Catalogue order', yearDesc: 'Newest first', yearAsc: 'Oldest first', title: 'Title (A–Z)', collection: 'Collection', availability: 'Availability', priceAsc: 'Price: low to high', priceDesc: 'Price: high to low' },
      empty: 'No works match this availability filter right now.',
      noteTitle: 'Direct acquisition via Interchouette',
      noteBody: 'All acquisitions are handled without online payment checkout. Select a piece to open the pre-filled enquiry form; Interchouette responds with availability, framing, shipping, and quotation details for the Netherlands and France.',
    },
    commissions: {
      eyebrow: 'Murals & Corporate Art', title: 'Architectural Commissions',
      lead: 'Hand-troweled mineral plaster walls, custom figurative murals, and curated original series for workplaces, cafeterias, hotels, studios, and private residences.',
      serviceAreaTitle: 'Active commission area: Netherlands & France',
      serviceAreaBody: 'Commission intake, contracts, and coordination are handled by Interchouette (Dutch ZZP intermediary) for projects in the Netherlands and France. Berlin, New York, and Moscow reflect cities where Pavel lives and works, not active service areas at this stage.',
      packagesEyebrow: 'Indicative Offer', packagesTitle: 'Commission Formats', fromPrefix: 'Indicative from', onQuote: 'On quote',
      packages: [
        { name: 'Atelier Canvas & Series', audience: 'Offices · Lobbies · Collectors', scope: 'Single statement piece or 2–4 piece series', price: 'From €1,800 (indicative)', desc: 'Original figurative canvases, raw timber panels, or painted objects tailored to interior light and wall proportions.' },
        { name: 'Trowel Plaster Accent Wall', audience: 'Meeting rooms · Cafeterias · Boutiques', scope: 'Hand-troweled mineral finish (~8–20 m²)', price: 'From €120–220 / m² (indicative)', desc: 'Layered lime plaster and natural pigments offering tactile warmth, subtle sheen, and calm acoustics in active rooms.' },
        { name: 'Signature Narrative Mural', audience: 'Corporate HQs · Hospitality · Culture', scope: 'Custom figurative or atmospheric mural (15–80+ m²)', price: 'From €150–260 / m² (indicative)', desc: 'Original site-specific composition developed from a wall photograph and mock-up, sealed for long-term interior wear.' },
        { name: 'Architectural Bespoke', audience: 'Architects · Interior Studios', scope: 'Multi-wall program, niches, painted boxes', price: 'On quote', desc: 'Integrated painting across plaster alcoves, custom timber elements, and architectural focal points.' },
      ],
      reassurancesTitle: 'Practical considerations',
      reassurances: [
        { title: 'Durable mineral sealers', desc: 'Interior walls can be finished with breathable, wipeable protective coats suitable for hospitality, lobbies, and cafeterias.' },
        { title: 'Quiet on-site scheduling', desc: 'Work can be sequenced outside peak business hours to minimize disruption to occupied offices and dining spaces.' },
        { title: 'Clear written quotation', desc: 'Every figure above is non-binding and indicative. Final pricing depends on surface prep, height, access, travel, and applicable VAT.' },
      ],
      ctaTitle: 'Request a tailored feasibility note',
      ctaBtn: 'Open commission form',
    },
    process: {
      eyebrow: 'How It Works', title: 'Commission Process',
      lead: 'A calm, structured five-step workflow designed for companies, architecture studios, and private collectors.',
      steps: [
        { num: '01', title: 'Brief & wall photograph', desc: 'Share a photo of the space, approximate dimensions, surface condition, city (NL or FR), and desired timeline.' },
        { num: '02', title: 'Concept & texture direction', desc: 'We agree on painterly mood, palette, and plaster relief — with physical material direction discussed before site work.' },
        { num: '03', title: 'Fixed quote & schedule', desc: 'Interchouette issues a transparent written proposal covering scope, preparation, protective coatings, timeline, travel, and VAT.' },
        { num: '04', title: 'On-site execution', desc: 'Clean, quiet execution directly on plaster, drywall, brick, or timber panels according to the agreed schedule.' },
        { num: '05', title: 'Sealing & handover', desc: 'Protective finish applied, simple care notes shared, and finished work documented cleanly.' },
      ],
      faqTitle: 'Frequently asked questions',
      faqs: [
        { q: 'Where are commissions currently accepted?', a: 'Commission intake and contracting are currently open for the Netherlands and France through Interchouette. Inquiries from elsewhere can still be sent for future consideration.' },
        { q: 'How are prices calculated?', a: 'All listed ranges are indicative starting points excluding travel, scaffolding, and applicable taxes. Exact quotes are prepared after reviewing the wall surface, size, and access.' },
        { q: 'Can you paint over existing painted drywall or plaster?', a: 'Yes, after basic inspection and priming appropriate to mineral pigments or lime plaster. Note the current surface type in the enquiry form.' },
        { q: 'Who handles contracts and invoicing?', a: 'Interchouette (registered Dutch sole proprietorship in Hilversum) acts as intermediary and site publisher for NL and FR commissions.' },
      ],
    },
    about: {
      eyebrow: 'The Artist', title: 'Pavel Ilava',
      lead: 'Painter, muralist, and maker of painted timber objects working across mineral plaster, raw wood, canvas, and paper.',
      statementTitle: 'Practice & Materiality',
      statementP1: 'Pavel Ilava’s work moves between architectural wall painting, classical figurative observation, and raw sculptural craft. Working with mineral pigments, oil, tempera, lime plaster, and unbleached paper, he favors surfaces that carry quiet weight and physical trace.',
      statementP2: 'Across fresco studies, intimate portraits, painted wooden boxes, and solid-timber atelier furniture, the hand remains visible: joints left legible, plaster grain preserved, brushwork disciplined yet unhurried.',
      statementP3: 'Living and working between Amsterdam, Paris, Berlin, New York, and Moscow, his commissions and studio acquisitions for the Netherlands and France are coordinated by Interchouette.',
      citiesTitle: 'Cities of Practice',
      citiesNote: 'Amsterdam · Paris · Berlin · New York · Moscow — Commission intake currently open for NL & FR via Interchouette.',
      atelierEyebrow: 'Craft & Structure', atelierTitle: 'Atelier & Timber Work',
      atelierLead: 'Alongside painting, the studio constructs solid-wood worktables, structural joinery, and custom easels supporting heavy panels and field work.',
      portraitCaption: 'Pavel Ilava, Painter, Muralist',
      portraitAlt: 'Pavel Ilava, Painter, Muralist',
    },
    contact: {
      eyebrow: 'Commission & Showroom Intake', title: 'Request a Quote or Enquire',
      lead: 'Tell us about your wall, interior space, or a piece from the showroom. Every enquiry is stored securely and reviewed directly.',
      intakeNoteTitle: 'Intake handled by Interchouette (NL & FR)',
      intakeNoteBody: 'Commission intake is currently active for the Netherlands and France. Berlin, New York, and Moscow are not open as service areas yet; if your project is outside NL/FR, choose “Other” below to leave a message.',
      selectedPiece: 'Selected showroom piece', removePiece: 'Clear',
      requestType: 'Request type', clientType: 'Client type', name: 'Full name', company: 'Company / Studio (optional)',
      email: 'Email address', phone: 'Phone / WhatsApp (optional)', city: 'City', country: 'Country',
      countryNL: 'Netherlands (NL)', countryFR: 'France (FR)', countryOther: 'Other — contact us',
      countryOtherNote: 'Intake is currently open for the Netherlands and France. You can still submit this message and Interchouette will follow up if availability opens.',
      dimensionsLabel: 'Approximate wall dimensions (optional)', widthM: 'Width (m)', heightM: 'Height (m)',
      estimatedArea: 'Estimated area', areaNote: 'Indicative only — final quote follows surface review.',
      surface: 'Surface condition', timeline: 'Desired timeline', message: 'Project details / message',
      attachments: 'Wall or reference photos (optional)', attachmentsHint: 'Up to 5 files · JPEG, PNG, WebP, or PDF · max 10 MB each. Stored privately.',
      consent: 'I consent to Interchouette storing and processing this enquiry solely to respond to my request in accordance with GDPR/AVG.',
      submit: 'Send enquiry', submitting: 'Sending…',
      successTitle: 'Enquiry recorded', successBody: 'Thank you. Your request has been safely recorded and assigned the reference below.',
      referenceLabel: 'Reference', another: 'Send another enquiry',
      errGeneric: 'Unable to submit right now. Please check the fields and try again.',
      errRequired: 'Please complete all required fields.',
      errCountry: 'Please select Netherlands, France, or Other.',
      errConsent: 'GDPR/AVG consent is required before submitting.',
      errName: 'Please enter your full name.',
      errNameShort: 'Your name must be at least 2 characters.',
      errEmail: 'Please enter your email address.',
      errEmailFormat: 'Please enter a valid email address.',
      errCity: 'Please enter your city.',
      errCityShort: 'The city must be at least 2 characters.',
      errMessage: 'Please describe your project or enquiry.',
      errFixFields: 'Please correct the highlighted fields.',
      requestTypes: {
        trowel_wall: 'Trowel / textured plaster wall',
        painted_mural: 'Painted mural / fresco',
        corporate_series: 'Corporate / hospitality series',
        artwork_purchase: 'Showroom piece acquisition',
        original_commission: 'Custom canvas / portrait commission',
        press_other: 'Press / exhibition / other',
      },
      clientTypes: {
        company: 'Company / Office',
        architecture_studio: 'Architecture / Interior studio',
        hospitality: 'Hospitality / Café / Restaurant',
        public_institution: 'Public / Cultural institution',
        private: 'Private collector / Residence',
      },
      surfaces: {
        drywall: 'Smooth drywall',
        plaster: 'Painted plaster',
        brick_concrete: 'Brick or concrete',
        wood_panel: 'Wood or panel',
        unknown: 'Not sure yet',
      },
      timelines: {
        urgent: 'Urgent (under 1 month)',
        '1_3_months': '1–3 months',
        '3_6_months': '3–6 months',
        flexible: 'Flexible',
      },
    },
    legal: {
      eyebrow: 'Legal Notice & Privacy', title: 'Imprint & GDPR / AVG',
      lead: 'Transparent publisher identity, intermediary commission role, and privacy commitments for visitors in the Netherlands, France, and the EU.',
      publisherTitle: 'Site Publisher & Imprint',
      publisherIntro: 'This website is published and operated by Interchouette, a Dutch sole proprietorship (ZZP) based in Hilversum, Netherlands.',
      roleClarification: 'Interchouette is the site publisher and commercial intermediary handling commission intake for the Netherlands and France — not the artist. All artworks and wall paintings presented belong to Pavel Ilava.',
      kvkLabel: 'KvK (Dutch Chamber of Commerce)', locationLabel: 'Registered locality', websiteLabel: 'Publisher website', serviceAreaLabel: 'Active commission area', serviceAreaValue: 'Netherlands & France',
      privacyTitle: 'Privacy & Data Protection (GDPR / AVG)',
      privacyBody1: 'When you submit the commission or showroom enquiry form, Interchouette stores your contact details, project message, and any uploaded photos strictly to evaluate and answer your request.',
      privacyBody2: 'Uploaded inquiry photos are stored in private access-controlled storage and are never published on the site. No third-party advertising trackers or external font CDNs are loaded; all fonts are self-hosted.',
      privacyBody3: 'Under the GDPR/AVG you may request access, correction, or deletion of your enquiry data at any time by contacting the publisher.',
      termsTitle: 'Indicative Pricing & Enquiries',
      termsBody: 'All commission ranges shown on this site are indicative starting points and non-binding. Showroom acquisitions and commissions are finalized exclusively by written agreement and invoice through Interchouette.',
    },
    footer: {
      tagline: 'Architectural murals, mineral plaster walls, paintings, and painted objects.',
      explore: 'Explore', commission: 'Commissions',
      handledBy: 'Commissions handled by Interchouette (NL & FR) · Publisher & Imprint',
      legalLink: 'Legal & Privacy', copyright: '© 2026 Pavel Ilava · Published by',
    },
  },
  fr: {
    nav: { works: 'Œuvres', showroom: 'Showroom', commissions: 'Commandes', process: 'Processus', about: 'À propos', wall: 'Mur', contact: 'Contact' },
    citiesStrip: 'AMSTERDAM · PARIS · BERLIN · NEW YORK · MOSCOU',
    intakeStrip: 'Prise de commandes ouverte pour les Pays-Bas et la France',
    hero: { viewProject: 'Voir l’œuvre', requestQuote: 'Demander un devis', pause: 'Pause', play: 'Lecture', prev: 'Diapositive précédente', next: 'Diapositive suivante' },
    home: {
      manifestoEyebrow: 'Monographie architecturale',
      manifestoTitle: 'Enduit brut, pigments minéraux et calme figuratif.',
      manifestoBody: 'Pavel Ilava travaille sur la peinture murale architecturale, la fresque à la chaux, les panneaux de bois brut, les objets sculptés peints et les œuvres sur papier. Chaque surface porte le poids discret des savoir-faire européens et russes.',
      manifestoBody2: 'Des murs minéraux travaillés à la truelle pour les bureaux et l’hôtellerie jusqu’aux œuvres originales du showroom, chaque projet conjugue matière et composition durable.',
      collectionsEyebrow: 'Archives choisies',
      collectionsTitle: 'Ensembles d’œuvres',
      viewAllWorks: 'Explorer les archives',
      worksCount: 'œuvres',
      showroomEyebrow: 'Originaux disponibles',
      showroomTitle: 'Showroom',
      showroomLead: 'Toiles, panneaux de bois, boîtes peintes et œuvres sur papier disponibles sur demande. Pas de paiement en ligne — contact direct avec la référence de la pièce.',
      browseShowroom: 'Voir le showroom',
      processEyebrow: 'Collaboration',
      processTitle: 'De la photo du mur à la finition',
      learnProcess: 'Voir le processus et la FAQ',
      ctaTitle: 'Un projet de mur, d’espace professionnel ou d’acquisition ?',
      ctaBody: 'Envoyez une photo du mur, des dimensions approximatives ou une référence d’œuvre. La prise de commandes est ouverte pour les Pays-Bas et la France.',
      ctaButton: 'Ouvrir une demande',
    },
    works: {
      eyebrow: 'Portfolio & Archives', title: 'Œuvres choisies',
      lead: 'Peintures murales, fresques à la chaux, toiles figuratives, boîtes en bois peintes, études à la gouache et menuiserie d’atelier.',
      all: 'Toutes', viewMasonry: 'Grille', viewFilmstrip: 'Pellicule', openDetail: 'Fiche complète', close: 'Fermer',
      zoomIn: 'Zoomer', zoomOut: 'Réinitialiser', copyLink: 'Copier le lien', linkCopied: 'Copié', share: 'Partager',
    },
    detail: {
      backToWorks: 'Retour aux œuvres', reference: 'Référence', year: 'Année', medium: 'Technique', surface: 'Support',
      dimensions: 'Dimensions', collection: 'Collection', availability: 'Disponibilité', price: 'Prix',
      priceOnRequest: 'Sur demande', enquirePiece: 'Se renseigner sur cette œuvre', commissionSimilar: 'Commander une œuvre similaire',
      relatedTitle: 'Œuvres proches', shareTitle: 'Partager cette œuvre',
    },
    showroom: {
      eyebrow: 'Showroom / Œuvres à vendre', title: 'Pièces disponibles',
      lead: 'Toiles d’atelier, panneaux de bois, boîtes narratives peintes et œuvres sur papier. Prix communiqué sur demande.',
      all: 'Toutes', available: 'Disponible', onRequest: 'Sur demande', sold: 'Vendue',
      priceOnRequest: 'Prix sur demande', enquire: 'Se renseigner sur cette œuvre',
      sortLabel: 'Trier par',
      sort: { default: 'Ordre du catalogue', yearDesc: 'Plus récentes d’abord', yearAsc: 'Plus anciennes d’abord', title: 'Titre (A–Z)', collection: 'Collection', availability: 'Disponibilité', priceAsc: 'Prix croissant', priceDesc: 'Prix décroissant' },
      empty: 'Aucune œuvre ne correspond à ce filtre pour le moment.',
      noteTitle: 'Acquisition directe via Interchouette',
      noteBody: 'Aucune vente directe en ligne pour cette version. Cliquez sur une pièce pour ouvrir le formulaire pré-rempli ; Interchouette vous répond avec les modalités de disponibilité, transport et devis pour les Pays-Bas et la France.',
    },
    commissions: {
      eyebrow: 'Fresques & Art en entreprise', title: 'Commandes architecturales',
      lead: 'Murs d’enduit minéral à la truelle, fresques figuratives sur mesure et séries originales pour bureaux, cafétérias, hôtels, studios et intérieurs privés.',
      serviceAreaTitle: 'Zone d’intervention active : Pays-Bas & France',
      serviceAreaBody: 'La prise de commandes, les contrats et la coordination sont assurés par Interchouette (intermédiaire ZZP néerlandais) pour les Pays-Bas et la France. Berlin, New York et Moscou sont mentionnées comme villes de vie et de travail de l’artiste, et non comme zones de service actives à ce stade.',
      packagesEyebrow: 'Offre indicative', packagesTitle: 'Formats de commande', fromPrefix: 'À partir de', onQuote: 'Sur devis',
      packages: [
        { name: 'Toile d’atelier & série', audience: 'Bureaux · Halls · Collectionneurs', scope: 'Pièce maîtresse unique ou série de 2 à 4 œuvres', price: 'Dès 1 800 € (indicatif)', desc: 'Toiles figuratives, panneaux de bois brut ou objets peints adaptés à la lumière et aux volumes.' },
        { name: 'Mur d’enduit à la truelle', audience: 'Salles de réunion · Cafétérias · Boutiques', scope: 'Finition minérale travaillée à la main (~8–20 m²)', price: 'Dès 120–220 € / m² (indicatif)', desc: 'Enduit à la chaux superposé et pigments naturels pour une chaleur tactile et une atmosphère apaisée.' },
        { name: 'Fresque narrative sur mesure', audience: 'Sièges · Hôtellerie · Culture', scope: 'Composition figurative ou atmosphérique (15–80+ m²)', price: 'Dès 150–260 € / m² (indicatif)', desc: 'Œuvre unique conçue à partir d’une photo du lieu et protégée par un vernis minéral durable.' },
        { name: 'Programme architectural', audience: 'Architectes · Studios d’intérieur', scope: 'Plusieurs murs, niches, coffrets peints', price: 'Sur devis', desc: 'Intervention globale intégrant alcôves en plâtre, éléments en bois et points focaux.' },
      ],
      reassurancesTitle: 'Garanties pratiques',
      reassurances: [
        { title: 'Protections minérales durables', desc: 'Les murs intérieurs peuvent recevoir une finition respirante et lessivable adaptée aux lieux de passage.' },
        { title: 'Intervention discrète', desc: 'Possibilité d’intervenir en dehors des heures d’ouverture pour les bureaux et espaces de restauration.' },
        { title: 'Devis écrit transparent', desc: 'Tous les montants sont indicatifs et non contractuels. Le prix final dépend du support, de la hauteur, du déplacement et de la TVA.' },
      ],
      ctaTitle: 'Obtenir une étude de faisabilité',
      ctaBtn: 'Accéder au formulaire',
    },
    process: {
      eyebrow: 'Méthode', title: 'Déroulement d’une commande',
      lead: 'Un parcours en cinq étapes pensé pour les entreprises, cabinets d’architecture et collectionneurs privés.',
      steps: [
        { num: '01', title: 'Brief & photo du mur', desc: 'Transmettez une photo de l’espace, les dimensions, la nature du support, la ville (NL ou FR) et vos délais.' },
        { num: '02', title: 'Direction artistique & matière', desc: 'Validation de l’ambiance, de la palette minérale et du travail d’enduit avant intervention.' },
        { num: '03', title: 'Devis ferme & calendrier', desc: 'Interchouette établit une proposition détaillée incluant préparation, protection, délais, déplacement et TVA.' },
        { num: '04', title: 'Réalisation sur site', desc: 'Exécution propre et silencieuse directement sur enduit, placo, brique ou panneau bois.' },
        { num: '05', title: 'Protection & remise', desc: 'Application de la couche de protection, conseils d’entretien et documentation finale.' },
      ],
      faqTitle: 'Questions fréquentes',
      faqs: [
        { q: 'Dans quels pays acceptez-vous les commandes ?', a: 'La prise de commandes est actuellement ouverte pour les Pays-Bas et la France via Interchouette. Les demandes d’autres pays restent les bienvenues pour un suivi ultérieur.' },
        { q: 'Comment sont établis les tarifs ?', a: 'Les fourchettes affichées sont des bases indicatives hors déplacement, échafaudage et taxes. Le devis final suit l’étude du mur et des accès.' },
        { q: 'Peut-on peindre sur un mur déjà peint ?', a: 'Oui, après vérification et impression adaptée aux pigments minéraux ou à l’enduit à la chaux.' },
        { q: 'Qui gère le contrat et la facturation ?', a: 'Interchouette (entreprise individuelle néerlandaise basée à Hilversum) agit en tant qu’éditeur du site et intermédiaire contractuel pour les Pays-Bas et la France.' },
      ],
    },
    about: {
      eyebrow: 'L’artiste', title: 'Pavel Ilava',
      lead: 'Peintre, muraliste et créateur d’objets en bois peints travaillant l’enduit minéral, le bois brut, la toile et le papier.',
      statementTitle: 'Pratique & Matière',
      statementP1: 'Le travail de Pavel Ilava relie peinture murale architecturale, tradition figurative et artisanat sculptural. Travaillant aux pigments minéraux, à l’huile, à la tempera et à l’enduit à la chaux, il privilégie les surfaces qui gardent la trace tangible de la main.',
      statementP2: 'Des études à fresque aux portraits intimistes, boîtes en bois peintes et tables massives d’atelier, chaque pièce associe rigueur et retenue.',
      statementP3: 'Partageant sa pratique entre Amsterdam, Paris, Berlin, New York et Moscou, ses commandes et acquisitions aux Pays-Bas et en France sont coordonnées par Interchouette.',
      citiesTitle: 'Villes de pratique',
      citiesNote: 'Amsterdam · Paris · Berlin · New York · Moscou — Commandes actuellement ouvertes pour NL & FR via Interchouette.',
      atelierEyebrow: 'Matière & Structure', atelierTitle: 'Atelier & Travail du bois',
      atelierLead: 'En parallèle de la peinture, l’atelier réalise tables en bois massif, assemblages tenon-mortaise et chevalets sur mesure.',
      portraitCaption: 'Pavel Ilava, peintre, muraliste',
      portraitAlt: 'Pavel Ilava, peintre, muraliste',
    },
    contact: {
      eyebrow: 'Commandes & Showroom', title: 'Demander un devis ou des renseignements',
      lead: 'Décrivez votre mur, votre espace ou une pièce du showroom. Chaque demande est enregistrée de façon sécurisée.',
      intakeNoteTitle: 'Demandes gérées par Interchouette (NL & FR)',
      intakeNoteBody: 'La prise de commandes est ouverte pour les Pays-Bas et la France. Berlin, New York et Moscou ne sont pas encore ouverts comme zones de service ; choisissez « Autre » ci-dessous pour laisser un message.',
      selectedPiece: 'Œuvre sélectionnée', removePiece: 'Retirer',
      requestType: 'Type de demande', clientType: 'Type de client', name: 'Nom complet', company: 'Société / Studio (optionnel)',
      email: 'Adresse e-mail', phone: 'Téléphone / WhatsApp (optionnel)', city: 'Ville', country: 'Pays',
      countryNL: 'Pays-Bas (NL)', countryFR: 'France (FR)', countryOther: 'Autre — nous contacter',
      countryOtherNote: 'La prise de commandes est actuellement ouverte pour les Pays-Bas et la France. Vous pouvez toutefois envoyer votre message pour être recontacté.',
      dimensionsLabel: 'Dimensions approximatives du mur (optionnel)', widthM: 'Largeur (m)', heightM: 'Hauteur (m)',
      estimatedArea: 'Surface estimée', areaNote: 'Indicatif — devis définitif après étude du support.',
      surface: 'État du support', timeline: 'Délai souhaité', message: 'Détails du projet / message',
      attachments: 'Photos du mur ou références (optionnel)', attachmentsHint: 'Max 5 fichiers · JPEG, PNG, WebP ou PDF · 10 Mo chacun. Stockage privé.',
      consent: 'J’accepte qu’Interchouette enregistre et traite cette demande uniquement pour y répondre, conformément au RGPD/AVG.',
      submit: 'Envoyer la demande', submitting: 'Envoi…',
      successTitle: 'Demande enregistrée', successBody: 'Merci. Votre demande a été enregistrée avec la référence ci-dessous.',
      referenceLabel: 'Référence', another: 'Envoyer une autre demande',
      errGeneric: 'Envoi impossible pour le moment. Vérifiez les champs et réessayez.',
      errRequired: 'Veuillez compléter les champs obligatoires.',
      errCountry: 'Veuillez sélectionner Pays-Bas, France ou Autre.',
      errConsent: 'Le consentement RGPD/AVG est obligatoire.',
      errName: 'Veuillez indiquer votre nom complet.',
      errNameShort: 'Votre nom doit comporter au moins 2 caractères.',
      errEmail: 'Veuillez indiquer votre adresse e-mail.',
      errEmailFormat: 'Veuillez indiquer une adresse e-mail valide.',
      errCity: 'Veuillez indiquer votre ville.',
      errCityShort: 'La ville doit comporter au moins 2 caractères.',
      errMessage: 'Veuillez décrire votre projet ou votre demande.',
      errFixFields: 'Veuillez corriger les champs signalés.',
      requestTypes: {
        trowel_wall: 'Mur d’enduit / truelle',
        painted_mural: 'Peinture murale / fresque',
        corporate_series: 'Série entreprise / hôtellerie',
        artwork_purchase: 'Acquisition d’une œuvre du showroom',
        original_commission: 'Commande de toile / portrait',
        press_other: 'Presse / exposition / autre',
      },
      clientTypes: {
        company: 'Entreprise / Bureau',
        architecture_studio: 'Cabinet d’architecture / Déco',
        hospitality: 'Hôtellerie / Café / Restaurant',
        public_institution: 'Institution publique / culturelle',
        private: 'Collectionneur privé',
      },
      surfaces: {
        drywall: 'Placo lisse',
        plaster: 'Plâtre / enduit peint',
        brick_concrete: 'Brique ou béton',
        wood_panel: 'Bois ou panneau',
        unknown: 'À définir',
      },
      timelines: {
        urgent: 'Urgent (< 1 mois)',
        '1_3_months': '1 à 3 mois',
        '3_6_months': '3 à 6 mois',
        flexible: 'Flexible',
      },
    },
    legal: {
      eyebrow: 'Mentions légales & Confidentialité', title: 'Éditeur & RGPD / AVG',
      lead: 'Identité de l’éditeur, rôle d’intermédiaire commercial et engagement de confidentialité.',
      publisherTitle: 'Éditeur du site (Imprint)',
      publisherIntro: 'Ce site est édité et exploité par Interchouette, entreprise individuelle néerlandaise (ZZP) établie à Hilversum, Pays-Bas.',
      roleClarification: 'Interchouette est l’éditeur du site et l’intermédiaire gérant les commandes pour les Pays-Bas et la France — et non l’artiste. Toutes les œuvres présentées appartiennent à Pavel Ilava.',
      kvkLabel: 'KvK (Chambre de commerce NL)', locationLabel: 'Ville d’établissement', websiteLabel: 'Site de l’éditeur', serviceAreaLabel: 'Zone de commande active', serviceAreaValue: 'Pays-Bas & France',
      privacyTitle: 'Confidentialité & RGPD / AVG',
      privacyBody1: 'Lorsque vous utilisez le formulaire, Interchouette conserve vos coordonnées, votre message et vos photos jointes uniquement pour étudier et traiter votre demande.',
      privacyBody2: 'Les photos jointes sont stockées dans un espace privé protégé par authentification et ne sont jamais publiées. Aucun traceur publicitaire ni police externe n’est chargé.',
      privacyBody3: 'Conformément au RGPD/AVG, vous pouvez demander l’accès, la rectification ou la suppression de vos données à tout moment auprès de l’éditeur.',
      termsTitle: 'Tarifs indicatifs & Commandes',
      termsBody: 'Les fourchettes tarifaires affichées sont indicatives et non contractuelles. Toute commande ou acquisition est formalisée par devis écrit et facture émise via Interchouette.',
    },
    footer: {
      tagline: 'Fresques murales, enduits minéraux, peintures et objets peints.',
      explore: 'Explorer', commission: 'Commandes',
      handledBy: 'Commandes gérées par Interchouette (NL & FR) · Éditeur & Mentions',
      legalLink: 'Mentions & RGPD', copyright: '© 2026 Pavel Ilava · Édité par',
    },
  },
  nl: {
    nav: { works: 'Werken', showroom: 'Showroom', commissions: 'Opdrachten', process: 'Werkwijze', about: 'Over', wall: 'Wall', contact: 'Contact' },
    citiesStrip: 'AMSTERDAM · PARIJS · BERLIJN · NEW YORK · MOSKOU',
    intakeStrip: 'Opdrachtaanvragen geopend voor Nederland en Frankrijk',
    hero: { viewProject: 'Bekijk werk', requestQuote: 'Offerte aanvragen', pause: 'Pauzeer', play: 'Afspelen', prev: 'Vorige dia', next: 'Volgende dia' },
    home: {
      manifestoEyebrow: 'Architecturale monografie',
      manifestoTitle: 'Ruw pleisterwerk, minerale pigmenten en verstilde figuratie.',
      manifestoBody: 'Pavel Ilava werkt aan architecturale muurschilderingen, kalkfresco’s, ruwe houtpanelen, beschilderde objecten en intieme werken op papier. Elk oppervlak draagt de rustige diepte van Europees en Russisch schilderambacht.',
      manifestoBody2: 'Van met de spaan aangebrachte minerale wanden in kantoren en horeca tot originele atelierwerken in de showroom: elk werk verbindt textuur met duurzame compositie.',
      collectionsEyebrow: 'Geselecteerd archief',
      collectionsTitle: 'Werkreeksen',
      viewAllWorks: 'Bekijk volledig archief',
      worksCount: 'werken',
      showroomEyebrow: 'Beschikbare originelen',
      showroomTitle: 'Showroom',
      showroomLead: 'Doeken, houtpanelen, beschilderde kisten en werken op papier op aanvraag beschikbaar. Geen online betaling — informeer direct met referentienummer.',
      browseShowroom: 'Naar de showroom',
      processEyebrow: 'Samenwerking',
      processTitle: 'Van muurfoto tot beschermende afwerking',
      learnProcess: 'Bekijk werkwijze & FAQ',
      ctaTitle: 'Plannen voor een wand, bedrijfsruimte of aankoop?',
      ctaBody: 'Stuur een foto van de muur, globale afmetingen of een werkreferentie. Opdrachtaanvragen zijn momenteel geopend voor Nederland en Frankrijk.',
      ctaButton: 'Start een aanvraag',
    },
    works: {
      eyebrow: 'Portfolio & Archief', title: 'Geselecteerde werken',
      lead: 'Muurschilderingen, kalkfresco’s, figuratieve doeken, beschilderde houten kisten, gouachestudies op papier en atelierhoutwerk.',
      all: 'Alle werken', viewMasonry: 'Galerijraster', viewFilmstrip: 'Filmstrook', openDetail: 'Volledig dossier', close: 'Sluiten',
      zoomIn: 'Inzoomen', zoomOut: 'Uitzoomen', copyLink: 'Kopieer link', linkCopied: 'Gekopieerd', share: 'Delen',
    },
    detail: {
      backToWorks: 'Terug naar werken', reference: 'Referentie', year: 'Jaar', medium: 'Techniek', surface: 'Ondergrond',
      dimensions: 'Afmetingen', collection: 'Collectie', availability: 'Beschikbaarheid', price: 'Prijs',
      priceOnRequest: 'Op aanvraag', enquirePiece: 'Informeer naar dit werk', commissionSimilar: 'Vergelijkbaar werk aanvragen',
      relatedTitle: 'Verwante werken', shareTitle: 'Deel dit werk',
    },
    showroom: {
      eyebrow: 'Showroom / Werken te koop', title: 'Beschikbare stukken',
      lead: 'Originele doeken, houtpanelen, sculpturale beschilderde kisten en werken op papier. Prijs op aanvraag.',
      all: 'Alle', available: 'Beschikbaar', onRequest: 'Op aanvraag', sold: 'Verkocht',
      priceOnRequest: 'Prijs op aanvraag', enquire: 'Informeer naar dit werk',
      sortLabel: 'Sorteren op',
      sort: { default: 'Catalogusvolgorde', yearDesc: 'Nieuwste eerst', yearAsc: 'Oudste eerst', title: 'Titel (A–Z)', collection: 'Collectie', availability: 'Beschikbaarheid', priceAsc: 'Prijs: laag naar hoog', priceDesc: 'Prijs: hoog naar laag' },
      empty: 'Geen werken gevonden voor dit filter.',
      noteTitle: 'Directe aankoop via Interchouette',
      noteBody: 'Geen online kassa in deze versie. Kies een werk om het vooraf ingevulde formulier te openen; Interchouette reageert met beschikbaarheid, verzending en offerte voor Nederland en Frankrijk.',
    },
    commissions: {
      eyebrow: 'Muurschilderingen & Zakelijke kunst', title: 'Architecturale opdrachten',
      lead: 'Handgepleisterde minerale wanden, figuratieve muurschilderingen en series voor kantoren, bedrijfsrestaurants, hotels, ontwerpstudio’s en woningen.',
      serviceAreaTitle: 'Actief werkgebied: Nederland & Frankrijk',
      serviceAreaBody: 'Intake, contractering en coördinatie worden verzorgd door Interchouette (Nederlandse ZZP-intermediair) voor projecten in Nederland en Frankrijk. Berlijn, New York en Moskou zijn steden waar Pavel leeft en werkt, nog geen actief servicegebied.',
      packagesEyebrow: 'Indicatieve aanpak', packagesTitle: 'Opdrachtvormen', fromPrefix: 'Indicatief vanaf', onQuote: 'Op offerte',
      packages: [
        { name: 'Atelierdoek & serie', audience: 'Kantoren · Lobby’s · Verzamelaars', scope: 'Enkel statementstuk of reeks van 2–4 werken', price: 'Vanaf €1.800 (indicatief)', desc: 'Originele doeken, ruwe houtpanelen of beschilderde objecten afgestemd op ruimte en daglicht.' },
        { name: 'Spaanpleister accentwand', audience: 'Vergaderzalen · Horeca · Winkels', scope: 'Handgepleisterde minerale afwerking (~8–20 m²)', price: 'Vanaf €120–220 / m² (indicatief)', desc: 'Gelaagd kalkpleister en natuurlijke pigmenten voor tastbare warmte en rustige akoestiek.' },
        { name: 'Figuratieve muurschildering', audience: 'Hoofdkantoren · Hospitality · Cultuur', scope: 'Op maat gemaakte schildering (15–80+ m²)', price: 'Vanaf €150–260 / m² (indicatief)', desc: 'Locatiespecifiek ontwerp op basis van een muurfoto, beschermd met duurzame afwerking.' },
        { name: 'Architecturaal maatwerk', audience: 'Architecten · Interieurstudio’s', scope: 'Meerdere wanden, nissen, beschilderde objecten', price: 'Op offerte', desc: 'Geïntegreerd schilderwerk over pleisternissen, houten elementen en blikvangers.' },
      ],
      reassurancesTitle: 'Praktische zekerheden',
      reassurances: [
        { title: 'Duurzame minerale sealers', desc: 'Binnenwanden kunnen ademend en afneembaar worden afgewerkt voor intensief gebruikte ruimtes.' },
        { title: 'Rustige uitvoering', desc: 'Uitvoering kan buiten kantoortijden plaatsvinden zodat de dagelijkse gang van zaken doorgaat.' },
        { title: 'Heldere schriftelijke offerte', desc: 'Alle genoemde bandbreedtes zijn indicatief. Definitieve prijzen hangen af van voorbereiding, hoogte, reiskosten en btw.' },
      ],
      ctaTitle: 'Vraag een vrijblijvende inschatting aan',
      ctaBtn: 'Naar het aanvraagformulier',
    },
    process: {
      eyebrow: 'Werkwijze', title: 'Van idee tot oplevering',
      lead: 'Een helder vijf-stappenplan voor bedrijven, architecten en particulieren.',
      steps: [
        { num: '01', title: 'Briefing & muurfoto', desc: 'Deel een foto van de ruimte, afmetingen, ondergrond, plaats (NL of FR) en planning.' },
        { num: '02', title: 'Concept & materiaalrichting', desc: 'We stemmen sfeer, kleurenpalet en pleisterstructuur af voordat de uitvoering start.' },
        { num: '03', title: 'Vaste offerte & planning', desc: 'Interchouette stuurt een transparante offerte met scope, voorbereiding, coatings, reiskosten en btw.' },
        { num: '04', title: 'Uitvoering ter plaatse', desc: 'Schone, rustige realisatie op pleisterwerk, gipsplaat, steen of houtpanelen.' },
        { num: '05', title: 'Bescherming & oplevering', desc: 'Afwerking met beschermende laag, onderhoudsadvies en nette documentatie.' },
      ],
      faqTitle: 'Veelgestelde vragen',
      faqs: [
        { q: 'Waar worden opdrachten momenteel aangenomen?', a: 'De intake en contractering lopen momenteel voor Nederland en Frankrijk via Interchouette. Aanvragen van elders mogen wel worden gestuurd.' },
        { q: 'Hoe worden prijzen berekend?', a: 'Alle genoemde prijzen zijn indicatieve vanaf-bedragen exclusief reiskosten, steigerwerk en btw. Een exacte offerte volgt na beoordeling van de wand.' },
        { q: 'Kan er over geschilderd gips worden gewerkt?', a: 'Ja, na inspectie en geschikte primer voor minerale pigmenten of kalkpleister.' },
        { q: 'Wie regelt contract en facturatie?', a: 'Interchouette (Nederlandse eenmanszaak in Hilversum) treedt op als uitgever en intermediair voor NL en FR.' },
      ],
    },
    about: {
      eyebrow: 'De kunstenaar', title: 'Pavel Ilava',
      lead: 'Schilder, muralist en maker van beschilderde houten objecten in mineraal pleister, ruw hout, doek en papier.',
      statementTitle: 'Praktijk & Materiaal',
      statementP1: 'Het werk van Pavel Ilava beweegt tussen architecturale muurschilderkunst, klassieke figuratie en tastbaar houtambacht. Met minerale pigmenten, olie, tempera en kalkpleister zoekt hij naar oppervlakken met stille zeggingskracht.',
      statementP2: 'Van fresco-studies tot portretten, beschilderde houten kisten en massief houten ateliermeubilair blijft de hand van de maker zichtbaar.',
      statementP3: 'Pavel leeft en werkt tussen Amsterdam, Parijs, Berlijn, New York en Moskou; opdrachten en aankopen voor Nederland en Frankrijk worden gecoördineerd door Interchouette.',
      citiesTitle: 'Steden',
      citiesNote: 'Amsterdam · Parijs · Berlijn · New York · Moskou — Opdrachtintake momenteel geopend voor NL & FR via Interchouette.',
      atelierEyebrow: 'Ambacht & Constructie', atelierTitle: 'Atelier & Houtwerk',
      atelierLead: 'Naast het schilderen bouwt het atelier massief houten werktafels, pen-en-gatverbindingen en zware schildersezels.',
      portraitCaption: 'Pavel Ilava, schilder, muralist',
      portraitAlt: 'Pavel Ilava, schilder, muralist',
    },
    contact: {
      eyebrow: 'Opdracht- & Showroomaanvraag', title: 'Offerte of informatie aanvragen',
      lead: 'Vertel ons over uw wand, interieur of een werk uit de showroom. Elke aanvraag wordt veilig opgeslagen.',
      intakeNoteTitle: 'Intake via Interchouette (NL & FR)',
      intakeNoteBody: 'Aanvragen zijn momenteel actief voor Nederland en Frankrijk. Berlijn, New York en Moskou zijn nog geen servicegebied; kies hieronder “Overig” om toch een bericht te sturen.',
      selectedPiece: 'Geselecteerd showroomwerk', removePiece: 'Wis',
      requestType: 'Type aanvraag', clientType: 'Type opdrachtgever', name: 'Volledige naam', company: 'Bedrijf / Studio (optioneel)',
      email: 'E-mailadres', phone: 'Telefoon / WhatsApp (optioneel)', city: 'Plaats', country: 'Land',
      countryNL: 'Nederland (NL)', countryFR: 'Frankrijk (FR)', countryOther: 'Overig — neem contact op',
      countryOtherNote: 'De intake is momenteel geopend voor Nederland en Frankrijk. U kunt uw bericht toch verzenden voor toekomstige afstemming.',
      dimensionsLabel: 'Globale wandafmetingen (optioneel)', widthM: 'Breedte (m)', heightM: 'Hoogte (m)',
      estimatedArea: 'Geschat oppervlak', areaNote: 'Indicatief — definitieve offerte na beoordeling.',
      surface: 'Type ondergrond', timeline: 'Gewenste planning', message: 'Projectomschrijving / bericht',
      attachments: 'Muur- of referentiefoto’s (optioneel)', attachmentsHint: 'Max. 5 bestanden · JPEG, PNG, WebP of PDF · max. 10 MB per stuk. Privé opgeslagen.',
      consent: 'Ik geef toestemming aan Interchouette om deze aanvraag uitsluitend voor opvolging te verwerken conform AVG/GDPR.',
      submit: 'Aanvraag versturen', submitting: 'Verzenden…',
      successTitle: 'Aanvraag geregistreerd', successBody: 'Bedankt. Uw aanvraag is veilig opgeslagen onder het onderstaande referentienummer.',
      referenceLabel: 'Referentie', another: 'Nieuwe aanvraag',
      errGeneric: 'Verzenden lukt nu niet. Controleer de velden en probeer opnieuw.',
      errRequired: 'Vul alle verplichte velden in.',
      errCountry: 'Kies Nederland, Frankrijk of Overig.',
      errConsent: 'AVG/GDPR-toestemming is verplicht.',
      errName: 'Vul uw volledige naam in.',
      errNameShort: 'Uw naam moet uit minimaal 2 tekens bestaan.',
      errEmail: 'Vul uw e-mailadres in.',
      errEmailFormat: 'Vul een geldig e-mailadres in.',
      errCity: 'Vul uw plaats in.',
      errCityShort: 'De plaats moet uit minimaal 2 tekens bestaan.',
      errMessage: 'Beschrijf uw project of vraag.',
      errFixFields: 'Corrigeer de gemarkeerde velden.',
      requestTypes: {
        trowel_wall: 'Spaanpleister / textuurwand',
        painted_mural: 'Muurschildering / fresco',
        corporate_series: 'Zakelijke / horecaserie',
        artwork_purchase: 'Aankoop showroomwerk',
        original_commission: 'Origineel doek / portret op maat',
        press_other: 'Pers / expositie / overig',
      },
      clientTypes: {
        company: 'Bedrijf / Kantoor',
        architecture_studio: 'Architecten- / interieurstudio',
        hospitality: 'Horeca / Café / Restaurant',
        public_institution: 'Publieke / culturele instelling',
        private: 'Particuliere verzamelaar',
      },
      surfaces: {
        drywall: 'Gladde gipsplaat',
        plaster: 'Geschilderd pleisterwerk',
        brick_concrete: 'Baksteen of beton',
        wood_panel: 'Hout of paneel',
        unknown: 'Nog onbekend',
      },
      timelines: {
        urgent: 'Spoed (< 1 maand)',
        '1_3_months': '1–3 maanden',
        '3_6_months': '3–6 maanden',
        flexible: 'Flexibel',
      },
    },
    legal: {
      eyebrow: 'Juridische informatie & Privacy', title: 'Colofon & AVG / GDPR',
      lead: 'Transparante uitgeversgegevens, intermediaire rol en privacybeleid.',
      publisherTitle: 'Uitgever van de website (Imprint)',
      publisherIntro: 'Deze website wordt uitgegeven en beheerd door Interchouette, een Nederlandse eenmanszaak (ZZP) gevestigd te Hilversum.',
      roleClarification: 'Interchouette is de uitgever en commerciële intermediair voor opdrachtaanvragen in Nederland en Frankrijk — niet de kunstenaar. Alle getoonde kunstwerken zijn van Pavel Ilava.',
      kvkLabel: 'KvK-nummer', locationLabel: 'Vestigingsplaats', websiteLabel: 'Website uitgever', serviceAreaLabel: 'Actief werkgebied', serviceAreaValue: 'Nederland & Frankrijk',
      privacyTitle: 'Privacy & AVG / GDPR',
      privacyBody1: 'Wanneer u het formulier verstuurt, bewaart Interchouette uw contactgegevens, bericht en bijlagen uitsluitend om uw aanvraag te behandelen.',
      privacyBody2: 'Geüploade foto’s worden beveiligd opgeslagen en nooit gepubliceerd. De site gebruikt geen advertentietrackers en laadt lettertypes uitsluitend lokaal.',
      privacyBody3: 'Op grond van de AVG/GDPR kunt u te allen tijde inzage, correctie of verwijdering aanvragen bij de uitgever.',
      termsTitle: 'Indicatieve prijzen & overeenkomsten',
      termsBody: 'Genoemde richtprijzen zijn niet-bindende indicaties. Opdrachten en aankopen komen uitsluitend tot stand via schriftelijke offerte en factuur van Interchouette.',
    },
    footer: {
      tagline: 'Muurschilderingen, minerale pleisterwanden, schilderijen en beschilderde objecten.',
      explore: 'Ontdek', commission: 'Opdrachten',
      handledBy: 'Opdrachten beheerd door Interchouette (NL & FR) · Uitgever & Colofon',
      legalLink: 'Colofon & AVG', copyright: '© 2026 Pavel Ilava · Uitgegeven door',
    },
  },
  ru: {
    nav: { works: 'Работы', showroom: 'Шоурум', commissions: 'Заказы', process: 'Процесс', about: 'О художнике', wall: 'Стена', contact: 'Контакт' },
    citiesStrip: 'АМСТЕРДАМ · ПАРИЖ · БЕРЛИН · НЬЮ-ЙОРК · МОСКВА',
    intakeStrip: 'Приём заказов открыт для Нидерландов и Франции',
    hero: { viewProject: 'Смотреть работу', requestQuote: 'Запросить расчёт', pause: 'Пауза', play: 'Старт', prev: 'Предыдущий слайд', next: 'Следующий слайд' },
    home: {
      manifestoEyebrow: 'Архитектурная монография',
      manifestoTitle: 'Живая штукатурка, минеральные пигменты и тихая фигуративность.',
      manifestoBody: 'Павел Илава работает с архитектурной росписью, известковой фреской, деревом, расписными объёмными объектами и бумагой. В каждой поверхности ощущается спокойная глубина европейской и русской живописной традиции.',
      manifestoBody2: 'От фактурных стен шпателем для офисов и общественных интерьеров до авторских работ в шоуруме — проекты строятся на материальности и долгой композиции.',
      collectionsEyebrow: 'Избранный архив',
      collectionsTitle: 'Разделы работ',
      viewAllWorks: 'Открыть весь архив',
      worksCount: 'работ',
      showroomEyebrow: 'Работы в наличии',
      showroomTitle: 'Шоурум',
      showroomLead: 'Холсты, деревянные панели, расписные короба и графика на бумаге — по запросу. Без онлайн-оплаты: прямая заявка по номеру работы.',
      browseShowroom: 'Перейти в шоурум',
      processEyebrow: 'Сотрудничество',
      processTitle: 'От фото стены до защитного покрытия',
      learnProcess: 'Подробнее о процессе и FAQ',
      ctaTitle: 'Планируете роспись стены, интерьер или приобретение работы?',
      ctaBody: 'Пришлите фото стены, ориентировочные размеры или номер работы. Приём заказов сейчас открыт для Нидерландов и Франции.',
      ctaButton: 'Отправить заявку',
    },
    works: {
      eyebrow: 'Портфолио и архив', title: 'Избранные работы',
      lead: 'Муралы, известковые фрески, фигуративная живопись, расписные короба, гуашь на бумаге и столярная мастерская.',
      all: 'Все работы', viewMasonry: 'Галерея', viewFilmstrip: 'Кинолента', openDetail: 'Карточка работы', close: 'Закрыть',
      zoomIn: 'Увеличить', zoomOut: 'Сбросить масштаб', copyLink: 'Копировать ссылку', linkCopied: 'Скопировано', share: 'Поделиться',
    },
    detail: {
      backToWorks: 'Назад к работам', reference: 'Номер', year: 'Год', medium: 'Техника', surface: 'Основа',
      dimensions: 'Размеры', collection: 'Раздел', availability: 'Статус', price: 'Цена',
      priceOnRequest: 'По запросу', enquirePiece: 'Запросить эту работу', commissionSimilar: 'Заказать похожую работу',
      relatedTitle: 'Похожие работы', shareTitle: 'Поделиться работой',
    },
    showroom: {
      eyebrow: 'Шоурум / Работы в продаже', title: 'Готовые произведения',
      lead: 'Авторские холсты, панели на дереве, расписные короба и работы на бумаге. Стоимость — по запросу.',
      all: 'Все', available: 'В наличии', onRequest: 'По запросу', sold: 'Продано',
      priceOnRequest: 'Цена по запросу', enquire: 'Запросить эту работу',
      sortLabel: 'Сортировать по',
      sort: { default: 'Порядок каталога', yearDesc: 'Сначала новые', yearAsc: 'Сначала старые', title: 'Название (А–Я)', collection: 'Коллекция', availability: 'Наличие', priceAsc: 'Цена: по возрастанию', priceDesc: 'Цена: по убыванию' },
      empty: 'По выбранному фильтру пока нет работ.',
      noteTitle: 'Приобретение через Interchouette',
      noteBody: 'В этой версии онлайн-оплата не предусмотрена. Выберите работу, чтобы открыть форму с подставленным номером; Interchouette ответит по наличию, доставке и стоимости для Нидерландов и Франции.',
    },
    commissions: {
      eyebrow: 'Роспись и искусство для пространств', title: 'Архитектурные заказы',
      lead: 'Фактурные минеральные стены шпателем, авторские муралы и серии работ для офисов, кафе, отелей, студий и частных интерьеров.',
      serviceAreaTitle: 'Активный регион заказов: Нидерланды и Франция',
      serviceAreaBody: 'Приём заявок, договоры и координацию ведёт Interchouette (нидерландский посредник ZZP) для проектов в Нидерландах и Франции. Берлин, Нью-Йорк и Москва — города, где живёт и работает художник, а не текущие зоны выезда.',
      packagesEyebrow: 'Ориентиры', packagesTitle: 'Форматы заказов', fromPrefix: 'Ориентировочно от', onQuote: 'По смете',
      packages: [
        { name: 'Холст или серия', audience: 'Офисы · Лобби · Коллекционеры', scope: 'Одна центральная работа или серия из 2–4 предметов', price: 'От 1 800 € (ориентировочно)', desc: 'Живопись на холсте, дереве или расписные объекты с учётом света и пропорций пространства.' },
        { name: 'Фактурная стена шпателем', audience: 'Переговорные · Кафе · Бутики', scope: 'Ручная минеральная штукатурка (~8–20 м²)', price: 'От 120–220 € / м² (ориентировочно)', desc: 'Многослойная известковая штукатурка и природные пигменты для тактильной глубины и спокойного света.' },
        { name: 'Авторский мурал / фреска', audience: 'Штаб-квартиры · Отели · Культура', scope: 'Индивидуальная композиция (15–80+ м²)', price: 'От 150–260 € / м² (ориентировочно)', desc: 'Сюжетная или атмосферная роспись по фото объекта с защитным покрытием для долговременной службы.' },
        { name: 'Индивидуальная программа', audience: 'Архитекторы · Интерьерные студии', scope: 'Несколько стен, ниши, расписные объекты', price: 'По смете', desc: 'Комплексное решение с нишами, деревянными элементами и архитектурными акцентами.' },
      ],
      reassurancesTitle: 'Практические детали',
      reassurances: [
        { title: 'Защитные минеральные лаки', desc: 'Интерьерные стены могут быть защищены дышащим моющимся покрытием для общественных зон.' },
        { title: 'Аккуратный график работ', desc: 'Выполнение возможно вне рабочих часов, чтобы не мешать офисам и заведениям.' },
        { title: 'Прозрачная письменная смета', desc: 'Все цифры ориентировочные. Итоговая стоимость зависит от подготовки стены, высоты, дороги и налогов.' },
      ],
      ctaTitle: 'Запросить предварительную оценку',
      ctaBtn: 'Открыть форму заявки',
    },
    process: {
      eyebrow: 'Как это работает', title: 'Этапы работы',
      lead: 'Спокойный, понятный процесс из пяти шагов для компаний, архитекторов и частных заказчиков.',
      steps: [
        { num: '01', title: 'Бриф и фото стены', desc: 'Пришлите фото пространства, ориентировочные размеры, тип поверхности, город (NL или FR) и сроки.' },
        { num: '02', title: 'Концепция и фактура', desc: 'Согласуем настроение, палитру пигментов и характер штукатурки до начала работ.' },
        { num: '03', title: 'Смета и график', desc: 'Interchouette направляет подробное письменное предложение с подготовкой, покрытием, дорогой и НДС.' },
        { num: '04', title: 'Работа на объекте', desc: 'Чистое и аккуратное исполнение по штукатурке, гипсокартону, кирпичу или дереву.' },
        { num: '05', title: 'Защита и сдача', desc: 'Нанесение защитного слоя, рекомендации по уходу и финальная фиксация.' },
      ],
      faqTitle: 'Частые вопросы',
      faqs: [
        { q: 'В каких странах сейчас принимаются заказы?', a: 'Сейчас приём и оформление заказов открыты для Нидерландов и Франции через Interchouette. Запросы из других стран также можно отправить на будущее.' },
        { q: 'Как формируется стоимость?', a: 'Указанные диапазоны — ориентировочный минимум без дороги, лесов и налогов. Точная смета готовится после оценки поверхности.' },
        { q: 'Можно ли работать по окрашенной стене?', a: 'Да, после осмотра и подходящей грунтовки под минеральные пигменты или известь.' },
        { q: 'Кто оформляет договор и счета?', a: 'Interchouette (нидерландская компания в Хилверсюме) выступает издателем сайта и посредником по заказам в NL и FR.' },
      ],
    },
    about: {
      eyebrow: 'О художнике', title: 'Павел Илава',
      lead: 'Художник, муралист и автор расписных деревянных объектов, работающий с минеральной штукатуркой, деревом, холстом и бумагой.',
      statementTitle: 'Практика и материал',
      statementP1: 'Творчество Павла Илавы соединяет архитектурную настенную роспись, классическую фигуративную наблюдательность и ремесленную работу с деревом. Минеральные пигменты, масло, темпера и известь придают работам тихую весомость.',
      statementP2: 'От фресок до камерных портретов, расписных коробов и массивной мебели для мастерской — во всём сохраняется живой след руки.',
      statementP3: 'Живя и работая между Амстердамом, Парижем, Берлином, Нью-Йорком и Москвой, заказы и продажи в Нидерландах и Франции художник ведёт через Interchouette.',
      citiesTitle: 'Города практики',
      citiesNote: 'Амстердам · Париж · Берлин · Нью-Йорк · Москва — приём заказов открыт для NL и FR через Interchouette.',
      atelierEyebrow: 'Ремесло и структура', atelierTitle: 'Мастерская и работа по дереву',
      atelierLead: 'Помимо живописи, в мастерской создаются столы из массива, столярные соединения и устойчивые мольберты для тяжёлых панелей.',
      portraitCaption: 'Павел Илава, художник, муралист',
      portraitAlt: 'Павел Илава, художник, муралист',
    },
    contact: {
      eyebrow: 'Заявка на заказ или покупку', title: 'Запросить расчёт',
      lead: 'Опишите стену, пространство или работу из шоурума. Заявка сохраняется безопасно и рассматривается лично.',
      intakeNoteTitle: 'Приём заявок ведёт Interchouette (NL и FR)',
      intakeNoteBody: 'Сейчас заказы принимаются для Нидерландов и Франции. Берлин, Нью-Йорк и Москва пока не открыты как зоны выезда; выберите «Другая страна», чтобы оставить сообщение.',
      selectedPiece: 'Выбранная работа', removePiece: 'Убрать',
      requestType: 'Тип запроса', clientType: 'Тип клиента', name: 'Имя и фамилия', company: 'Компания / студия (необязательно)',
      email: 'Эл. почта', phone: 'Телефон / WhatsApp (необязательно)', city: 'Город', country: 'Страна',
      countryNL: 'Нидерланды (NL)', countryFR: 'Франция (FR)', countryOther: 'Другая страна — связаться',
      countryOtherNote: 'Приём заказов сейчас открыт для Нидерландов и Франции. Вы можете отправить сообщение на будущее.',
      dimensionsLabel: 'Примерные размеры стены (необязательно)', widthM: 'Ширина (м)', heightM: 'Высота (м)',
      estimatedArea: 'Примерная площадь', areaNote: 'Ориентир — точная смета после осмотра поверхности.',
      surface: 'Тип поверхности', timeline: 'Желаемые сроки', message: 'Описание проекта / сообщение',
      attachments: 'Фото стены или референсы (необязательно)', attachmentsHint: 'До 5 файлов · JPEG, PNG, WebP или PDF · до 10 МБ каждый. Закрытое хранение.',
      consent: 'Я согласен(на), чтобы Interchouette сохранила и обработала эту заявку исключительно для ответа в соответствии с GDPR/AVG.',
      submit: 'Отправить заявку', submitting: 'Отправка…',
      successTitle: 'Заявка сохранена', successBody: 'Спасибо. Ваше обращение записано под указанным ниже номером.',
      referenceLabel: 'Номер заявки', another: 'Отправить ещё одну заявку',
      errGeneric: 'Не удалось отправить. Проверьте поля и повторите попытку.',
      errRequired: 'Заполните обязательные поля.',
      errCountry: 'Выберите Нидерланды, Францию или другую страну.',
      errConsent: 'Требуется согласие GDPR/AVG.',
      errName: 'Укажите ваше полное имя.',
      errNameShort: 'Имя должно содержать не менее 2 символов.',
      errEmail: 'Укажите ваш адрес электронной почты.',
      errEmailFormat: 'Укажите корректный адрес электронной почты.',
      errCity: 'Укажите ваш город.',
      errCityShort: 'Название города должно содержать не менее 2 символов.',
      errMessage: 'Опишите ваш проект или запрос.',
      errFixFields: 'Исправьте отмеченные поля.',
      requestTypes: {
        trowel_wall: 'Фактурная стена / шпатель',
        painted_mural: 'Роспись стены / фреска',
        corporate_series: 'Серия для офиса / отеля',
        artwork_purchase: 'Покупка работы из шоурума',
        original_commission: 'Заказ холста / портрета',
        press_other: 'Пресса / выставка / другое',
      },
      clientTypes: {
        company: 'Компания / офис',
        architecture_studio: 'Архитектурное / интерьерное бюро',
        hospitality: 'Отель / кафе / ресторан',
        public_institution: 'Культурная / гос. институция',
        private: 'Частный коллекционер',
      },
      surfaces: {
        drywall: 'Ровный гипсокартон',
        plaster: 'Окрашенная штукатурка',
        brick_concrete: 'Кирпич или бетон',
        wood_panel: 'Дерево или панель',
        unknown: 'Пока неизвестно',
      },
      timelines: {
        urgent: 'Срочно (менее 1 мес.)',
        '1_3_months': '1–3 месяца',
        '3_6_months': '3–6 месяцев',
        flexible: 'Гибкий график',
      },
    },
    legal: {
      eyebrow: 'Правовая информация и данные', title: 'Издатель и GDPR / AVG',
      lead: 'Сведения об издателе сайта, посреднической роли и защите персональных данных.',
      publisherTitle: 'Издатель сайта (Imprint)',
      publisherIntro: 'Сайт издаётся и обслуживается нидерландской компанией Interchouette (ZZP), зарегистрированной в Хилверсюме.',
      roleClarification: 'Interchouette является издателем сайта и коммерческим посредником по заказам в Нидерландах и Франции — не художником. Все работы принадлежат Павлу Илаве.',
      kvkLabel: 'KvK (Торговая палата NL)', locationLabel: 'Город регистрации', websiteLabel: 'Сайт издателя', serviceAreaLabel: 'Активный регион заказов', serviceAreaValue: 'Нидерланды и Франция',
      privacyTitle: 'Конфиденциальность и GDPR / AVG',
      privacyBody1: 'При отправке формы Interchouette хранит контактные данные, текст обращения и вложения исключительно для ответа на запрос.',
      privacyBody2: 'Загруженные фото хранятся в закрытом хранилище и никогда не публикуются. Рекламные трекеры и внешние CDN шрифтов не используются.',
      privacyBody3: 'В соответствии с GDPR/AVG вы вправе запросить доступ, исправление или удаление своих данных.',
      termsTitle: 'Ориентировочные цены и договоры',
      termsBody: 'Указанные диапазоны цен носят информационный характер. Заказы и покупки оформляются только письменным предложением и счётом через Interchouette.',
    },
    footer: {
      tagline: 'Архитектурные муралы, минеральная штукатурка, живопись и расписные объекты.',
      explore: 'Разделы', commission: 'Заказы',
      handledBy: 'Заказы ведёт Interchouette (NL и FR) · Издатель и правовая информация',
      legalLink: 'Правовая информация', copyright: '© 2026 Павел Илава · Издатель:',
    },
  },
};
