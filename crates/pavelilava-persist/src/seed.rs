//! Idempotent seed data for curated artworks, collections, hero slides, and settings.

use std::env;

use pavelilava_domain::I18nText;
use serde_json::json;
use serenade_security::{Argon2idPasswordHasher, PasswordHasher};
use sqlx::{PgPool, Row};
use uuid::Uuid;

struct CollectionSeed {
    slug: &'static str,
    title: (&'static str, &'static str, &'static str, &'static str),
    desc: (&'static str, &'static str, &'static str, &'static str),
    sort: i32,
}

struct ArtworkSeed {
    slug: &'static str,
    ref_code: &'static str,
    collection: &'static str,
    title: (&'static str, &'static str, &'static str, &'static str),
    story: (&'static str, &'static str, &'static str, &'static str),
    medium: (&'static str, &'static str, &'static str, &'static str),
    year: i32,
    surface: &'static str,
    width: i32,
    height: i32,
    max_width: i32,
    for_sale: bool,
    availability: &'static str,
    featured_hero: bool,
    sort: i32,
}

const COLLECTIONS: &[CollectionSeed] = &[
    CollectionSeed {
        slug: "murals-frescoes",
        title: (
            "Murals & Frescoes",
            "Fresques et murs",
            "Muurschilderingen & fresco's",
            "Муралы и фрески",
        ),
        desc: (
            "Architectural wall paintings, frescoes on raw plaster, and site-specific studies painted in situ.",
            "Peintures murales architecturales, fresques sur enduit brut et études réalisées in situ.",
            "Architecturale muurschilderingen, fresco's op ruw pleisterwerk en studies ter plaatse.",
            "Архитектурная роспись, фрески по сырой штукатурке и настенные работы in situ.",
        ),
        sort: 1,
    },
    CollectionSeed {
        slug: "canvases-panels",
        title: (
            "Canvases & Wood Panels",
            "Toiles et panneaux",
            "Doeken & houtpanelen",
            "Холсты и дерево",
        ),
        desc: (
            "Figurative oil and tempera works on stretched canvas, raw timber planks, and textured board.",
            "Œuvres figuratives à l'huile et à la tempera sur toile, planches brutes et panneaux texturés.",
            "Figuratieve olie- en temperawerken op doek, ruwe planken en getextureerde panelen.",
            "Фигуративная живопись маслом и темперой на холсте, необработанной доске и фактурных панелях.",
        ),
        sort: 2,
    },
    CollectionSeed {
        slug: "painted-objects",
        title: (
            "Painted Objects",
            "Objets peints",
            "Beschilderde objecten",
            "Расписные объекты",
        ),
        desc: (
            "Double-sided narrative wooden boxes and sculpted timber pieces built to live inside a room.",
            "Boîtes narratives en bois peintes sur plusieurs faces et objets sculptés pensés pour l'architecture.",
            "Tweezijdig beschilderde verhalende houten kisten en sculpturale objecten voor het interieur.",
            "Двусторонние сюжетные деревянные короба и объёмные расписные объекты для интерьера.",
        ),
        sort: 3,
    },
    CollectionSeed {
        slug: "works-on-paper",
        title: (
            "Works on Paper",
            "Œuvres sur papier",
            "Werken op papier",
            "Работы на бумаге",
        ),
        desc: (
            "Intimate gouache, watercolor, and ink portrait studies on heavy vertical cotton sheets.",
            "Études de portraits à la gouache, l'aquarelle et l'encre sur grandes feuilles verticales.",
            "Intieme portretstudies in gouache, aquarel en inkt op zwaar verticaal katoenpapier.",
            "Камерные портретные штудии гуашью, акварелью и тушью на вертикальных листах бумаги.",
        ),
        sort: 4,
    },
    CollectionSeed {
        slug: "atelier-craft",
        title: (
            "Atelier & Craft",
            "Atelier et savoir-faire",
            "Atelier & ambacht",
            "Мастерская и ремесло",
        ),
        desc: (
            "Behind the painted surface: solid-wood tables, mortise joinery, and studio tools built by hand.",
            "Derrière la surface peinte : tables massives, assemblages à tenon-mortaise et outils d'atelier.",
            "Achter het geschilderde oppervlak: massief houten werktafels, pen-en-gatverbindingen en ezels.",
            "Изнанка живописи: столы из массива, столярные соединения и мольберты ручной работы.",
        ),
        sort: 5,
    },
];

const ARTWORKS: &[ArtworkSeed] = &[
    ArtworkSeed {
        slug: "cavalry-horizon",
        ref_code: "PI-2019-01",
        collection: "canvases-panels",
        title: (
            "Cavalry Horizon",
            "Horizon de cavalerie",
            "Cavalerie aan de horizon",
            "Горизонт кавалерии",
        ),
        story: (
            "Expansive historical composition built in slate blue, raw umber, ash white, and flashes of vermilion across an atmospheric light field.",
            "Vaste composition historique bâtie en bleu ardoise, terre d'ombre, blanc cassé et touches de vermillon sous une lumière diffuse.",
            "Grootse historische compositie in leiblauw, omber, krijtwit en vermiljoenaccenten onder een atmosferisch lichtveld.",
            "Масштабная историческая композиция в сланцево-синих, охристых и киноварных тонах на световом горизонте.",
        ),
        medium: (
            "Oil & pigment on canvas",
            "Huile et pigments sur toile",
            "Olie & pigment op doek",
            "Масло, пигмент, холст",
        ),
        year: 2019,
        surface: "Canvas",
        width: 2642,
        height: 1927,
        max_width: 1920,
        for_sale: true,
        availability: "on_request",
        featured_hero: true,
        sort: 1,
    },
    ArtworkSeed {
        slug: "fresco-madonna-ochre",
        ref_code: "PI-2016-01",
        collection: "murals-frescoes",
        title: (
            "Fresco Study — Ochre & Blue",
            "Étude à fresque — ocre et bleu",
            "Fresco-studie — oker & blauw",
            "Фреска — охра и синь",
        ),
        story: (
            "Mineral-pigment wall fresco study balancing weathered ochre plaster against deep indigo drapery and delicate chalk highlights.",
            "Étude de fresque murale aux pigments minéraux mêlant enduit ocre patiné, draperie indigo et rehauts de craie.",
            "Muurfresco in minerale pigmenten waarin verweerd okerpleister en diep indigo in balans zijn met krijtlicht.",
            "Фрагмент настенной фрески минеральными пигментами: фактурная охра, глубокий индиго и меловые блики.",
        ),
        medium: (
            "Mineral pigment fresco on plaster",
            "Pigments minéraux à fresque sur enduit",
            "Mineraalpigment fresco op pleister",
            "Фреска, минеральные пигменты, штукатурка",
        ),
        year: 2016,
        surface: "Plaster wall",
        width: 3261,
        height: 1797,
        max_width: 1920,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: true,
        sort: 2,
    },
    ArtworkSeed {
        slug: "floral-crown-portrait",
        ref_code: "PI-2019-02",
        collection: "canvases-panels",
        title: (
            "Portrait with Floral Crown",
            "Portrait à la couronne fleurie",
            "Portret met bloemenkroon",
            "Портрет в венке",
        ),
        story: (
            "Classical figurative discipline meets a restrained dark ground: luminous pale skin tones, ultramarine dress, and rose-chalk blossoms.",
            "Discipline figurative classique sur fond sombre retenu : carnations lumineuses, bleu outremer et fleurs rose poudré.",
            "Klassieke figuratie tegen een ingetogen donkere achtergrond: lichte huidtonen, ultramarijn en zachtroze bloesems.",
            "Классическая фигуративная школа на тёмном фоне: светлые карнации, ультрамариновый тон и приглушённые цветы.",
        ),
        medium: (
            "Oil on panel",
            "Huile sur panneau",
            "Olie op paneel",
            "Масло, панель",
        ),
        year: 2019,
        surface: "Panel",
        width: 2229,
        height: 3963,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: true,
        sort: 3,
    },
    ArtworkSeed {
        slug: "box-two-figures",
        ref_code: "PI-2016-02",
        collection: "painted-objects",
        title: (
            "Two Figures & Aperture Box",
            "Boîte — deux figures et ouverture",
            "Kist — twee figuren & venster",
            "Короб «Две фигуры»",
        ),
        story: (
            "Architectural painted timber box framing a quiet dialogue across a central recessed window opening.",
            "Boîte architecturale en bois peint mettant en scène un dialogue silencieux autour d'une ouverture centrale.",
            "Architecturaal beschilderde houten kist met een stille dialoog rond een centrale uitsparing.",
            "Расписной деревянный короб с тихим диалогом двух профилей вокруг центральной прорези.",
        ),
        medium: (
            "Tempera & pigment on wood box",
            "Tempera et pigments sur coffret bois",
            "Tempera & pigment op houten kist",
            "Темпера, пигмент, дерево",
        ),
        year: 2016,
        surface: "Solid wood",
        width: 1997,
        height: 1104,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: true,
        sort: 4,
    },
    ArtworkSeed {
        slug: "teal-ground-portrait",
        ref_code: "PI-2020-01",
        collection: "canvases-panels",
        title: (
            "Quiet Gaze on Verdigris",
            "Regard calme sur vert-de-gris",
            "Stille blik op kopergroen",
            "Тихий взгляд на патине",
        ),
        story: (
            "Intimate small-format portrait emerging from thick mineral layers of verdigris, deep teal, burnt umber, and terracotta.",
            "Portrait intime émergeant de couches épaisses de vert-de-gris, sarcelle profonde, terre brûlée et terre cuite.",
            "Intiem portret opkomend uit dikke minerale lagen kopergroen, diep petrol, gebrande omber en terracotta.",
            "Камерный портрет, проступающий сквозь плотные слои медянки, глубокого бирюзового и жжёной умбры.",
        ),
        medium: (
            "Oil on board",
            "Huile sur bois",
            "Olie op paneel",
            "Масло, картон/доска",
        ),
        year: 2020,
        surface: "Board",
        width: 2449,
        height: 3226,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: true,
        sort: 5,
    },
    ArtworkSeed {
        slug: "fresco-madonna-crimson",
        ref_code: "PI-2016-03",
        collection: "murals-frescoes",
        title: (
            "Crimson Cloak Fresco",
            "Fresque au manteau carmin",
            "Fresco met karmozijnen mantel",
            "Фреска «Багряный плащ»",
        ),
        story: (
            "Warm mineral red and pale chalk ochre painted directly into lime-plaster grain with soft iconographic stillness.",
            "Rouge minéral chaud et ocre clair posés dans le grain de l'enduit à la chaux dans un calme iconographique.",
            "Warm mineraalrood en licht oker rechtstreeks in kalkpleister geschilderd met verstilde iconografische kracht.",
            "Тёплый минеральный красный и светлая охра прямо по зерну известковой штукатурки.",
        ),
        medium: (
            "Lime plaster & mineral pigment",
            "Enduit à la chaux et pigments minéraux",
            "Kalkpleister & mineraalpigment",
            "Известковая штукатурка, пигменты",
        ),
        year: 2016,
        surface: "Plaster wall",
        width: 921,
        height: 519,
        max_width: 480,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 6,
    },
    ArtworkSeed {
        slug: "niche-portrait-plaster",
        ref_code: "PI-2016-04",
        collection: "murals-frescoes",
        title: (
            "Portrait in Architectural Niche",
            "Portrait en niche architecturale",
            "Portret in architecturale nis",
            "Портрет в нише",
        ),
        story: (
            "Site-specific figurative face anchored directly inside a recessed plaster alcove, echoing aged architectural stone.",
            "Visage figuratif ancré directement dans une alcôve en enduit brut, dialoguant avec la pierre patinée.",
            "Locatiespecifiek portret direct in een verzonken pleisternis geschilderd in dialoog met de ruwe muur.",
            "Настенный портрет, вписанный непосредственно в оштукатуренную архитектурную нишу.",
        ),
        medium: (
            "Pigment & limewash on niche wall",
            "Pigments et badigeon dans une niche",
            "Pigment & kalkverf in muurnis",
            "Пигмент, известковая краска, ниша",
        ),
        year: 2016,
        surface: "Plaster niche",
        width: 1797,
        height: 3195,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 7,
    },
    ArtworkSeed {
        slug: "icon-mural-scaffold",
        ref_code: "PI-2016-05",
        collection: "murals-frescoes",
        title: (
            "Sanctuary Mural — In Progress",
            "Peinture murale en cours d'échafaudage",
            "Muurschildering vanaf de steiger",
            "Роспись со строительных лесов",
        ),
        story: (
            "Documentation from the upper scaffolding deck during a large figurative interior mural executed directly on plaster.",
            "Vue depuis la plateforme d'échafaudage lors d'une peinture murale figurative de grand format.",
            "Documentatie vanaf de steiger tijdens het uitvoeren van een grote figuratieve interieurschildering.",
            "Съёмка с верхнего яруса лесов в процессе создания крупной интерьерной росписи.",
        ),
        medium: (
            "Architectural wall painting",
            "Peinture murale architecturale",
            "Architecturale muurschildering",
            "Архитектурная настенная роспись",
        ),
        year: 2016,
        surface: "Plaster wall",
        width: 1797,
        height: 3195,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 8,
    },
    ArtworkSeed {
        slug: "artist-at-wall",
        ref_code: "PI-2016-06",
        collection: "murals-frescoes",
        title: (
            "Working at Height",
            "Travail en hauteur",
            "Werk op hoogte",
            "Работа на высоте",
        ),
        story: (
            "Pavel Ilava applying pigment high across a lime-coated interior surface alongside a completed painted panel.",
            "L'artiste appliquant la matière en hauteur sur une paroi intérieure enduite, à côté d'un panneau achevé.",
            "De kunstenaar aan het werk hoog langs een gekalkte binnenwand naast een voltooid paneel.",
            "Художник работает с поверхностью стены под самым перекрытием.",
        ),
        medium: (
            "In-situ mural execution",
            "Exécution murale in situ",
            "Muuruitvoering ter plaatse",
            "Исполнение росписи на объекте",
        ),
        year: 2016,
        surface: "Plaster wall",
        width: 1797,
        height: 3195,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 9,
    },
    ArtworkSeed {
        slug: "box-vermilion-aperture",
        ref_code: "PI-2016-07",
        collection: "painted-objects",
        title: (
            "Vermilion Portrait Box",
            "Coffret au portrait vermillon",
            "Vermiljoen portretkist",
            "Короб с киноварным портретом",
        ),
        story: (
            "Heavily patinated timber box combining raw distressed grain, a central architectural cutout, and a vermilion head.",
            "Coffret patiné mêlant grain brut, découpe architecturale centrale et portrait éclatant en vermillon.",
            "Zwaar gepatineerde houten kist met ruwe nerf, centrale uitsparing en een vermiljoen portret.",
            "Патинированный деревянный короб с центральным вырезом и вспышкой киновари.",
        ),
        medium: (
            "Pigment & oil wash on wood",
            "Pigments et lavis à l'huile sur bois",
            "Pigment & oliewassing op hout",
            "Пигмент, лессировка, дерево",
        ),
        year: 2016,
        surface: "Solid wood",
        width: 2529,
        height: 1535,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 10,
    },
    ArtworkSeed {
        slug: "panel-kant",
        ref_code: "PI-2016-08",
        collection: "canvases-panels",
        title: (
            "Kant — Plank Study",
            "Kant — étude sur planche",
            "Kant — plankstudie",
            "Кант — доска",
        ),
        story: (
            "Tall raw timber plank carrying an inscribed pale-ochre portrait rooted in European philosophical portraiture.",
            "Haute planche de bois brut portant un portrait ocre clair inscrit dans la tradition européenne.",
            "Hoge ruwe houten plank met een ingetogen okerkleurig portret en handgeschilderd opschrift.",
            "Высокая необработанная доска с охристым портретом и надписью в духе европейской графики.",
        ),
        medium: (
            "Tempera on raw timber plank",
            "Tempera sur planche brute",
            "Tempera op ruwe plank",
            "Темпера, необработанная доска",
        ),
        year: 2016,
        surface: "Timber plank",
        width: 1723,
        height: 3195,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 11,
    },
    ArtworkSeed {
        slug: "panel-osb-portrait",
        ref_code: "PI-2016-09",
        collection: "canvases-panels",
        title: (
            "Portrait on OSB Grain",
            "Portrait sur bois OSB",
            "Portret op OSB-structuur",
            "Портрет на фактуре OSB",
        ),
        story: (
            "Delicate portrait built directly over exposed wood strands so texture and brushwork fuse as one material.",
            "Portrait délicat peint directement sur fibres de bois apparentes, mêlant texture brute et touche fine.",
            "Fijn portret direct over zichtbare houtvezels geschilderd zodat textuur en toets samensmelten.",
            "Тонкий портрет, написанный прямо по фактуре OSB, где волокна дерева становятся частью образа.",
        ),
        medium: (
            "Oil & tempera on OSB panel",
            "Huile et tempera sur panneau OSB",
            "Olie & tempera op OSB-paneel",
            "Масло, темпера, панель OSB",
        ),
        year: 2016,
        surface: "OSB panel",
        width: 1835,
        height: 3261,
        max_width: 1080,
        for_sale: true,
        availability: "on_request",
        featured_hero: false,
        sort: 12,
    },
    ArtworkSeed {
        slug: "panel-pipe-study",
        ref_code: "PI-2016-10",
        collection: "canvases-panels",
        title: (
            "Red Study with Pipe",
            "Étude rouge à la pipe",
            "Rode studie met pijp",
            "Красный этюд с трубкой",
        ),
        story: (
            "Expressive painterly portrait with spontaneous pigment drips, cobalt highlights, and rose-vermilion warmth.",
            "Portrait expressif animé de coulures spontanées, touches de cobalt et chaleur rose vermillon.",
            "Expressief portret met spontane pigmentdruppels, kobaltaccenten en warme vermiljoentonen.",
            "Экспрессивный портрет с живыми подтёками краски, кобальтом и тёплой киноварью.",
        ),
        medium: (
            "Mixed media on wood panel",
            "Technique mixte sur panneau bois",
            "Gemengde techniek op houtpaneel",
            "Смешанная техника, дерево",
        ),
        year: 2016,
        surface: "Wood panel",
        width: 1759,
        height: 3195,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 13,
    },
    ArtworkSeed {
        slug: "panel-verdigris",
        ref_code: "PI-2016-11",
        collection: "canvases-panels",
        title: (
            "Painter on Celadon Board",
            "Peintre sur panneau céladon",
            "Schilder op celadonpaneel",
            "Художник на селадоне",
        ),
        story: (
            "Self-contained vertical portrait washed across pale celadon-blue wood with quiet geometric restraint.",
            "Portrait vertical apaisé peint sur bois bleu céladon dans une grande retenue géométrique.",
            "Verstild verticaal portret gewassen over bleek celadonblauw hout met rustige eenvoud.",
            "Спокойный вертикальный портрет на доске оттенка селадон.",
        ),
        medium: (
            "Oil wash on painted board",
            "Lavis à l'huile sur bois peint",
            "Oliewassing op beschilderd paneel",
            "Масляная лессировка, доска",
        ),
        year: 2016,
        surface: "Painted board",
        width: 1723,
        height: 3129,
        max_width: 1080,
        for_sale: true,
        availability: "sold",
        featured_hero: false,
        sort: 14,
    },
    ArtworkSeed {
        slug: "panel-ochre-cobalt",
        ref_code: "PI-2017-01",
        collection: "canvases-panels",
        title: (
            "Chalk & Cobalt Portrait",
            "Portrait craie et cobalt",
            "Krijt & kobalt portret",
            "Портрет: мел и кобальт",
        ),
        story: (
            "High-texture facial study contrasting luminous chalk plaster tones with crisp ultramarine shadow planes.",
            "Étude très texturée opposant enduit crayeux lumineux et plans d'ombre outremer profonds.",
            "Rijk getextureerde studie waarin licht krijtpleister contrasteert met diep ultramarijn.",
            "Фактурный портрет на контрасте меловых светлых тонов и кобальтовых теней.",
        ),
        medium: (
            "Pigment & gesso on tall board",
            "Pigments et gesso sur panneau haut",
            "Pigment & gesso op hoog paneel",
            "Пигмент, левкас, доска",
        ),
        year: 2017,
        surface: "Gessoed board",
        width: 1797,
        height: 3195,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 15,
    },
    ArtworkSeed {
        slug: "still-life-cobalt",
        ref_code: "PI-2018-01",
        collection: "canvases-panels",
        title: (
            "Still Life with Red Bottle",
            "Nature morte au flacon rouge",
            "Stilleven met rode fles",
            "Натюрморт с красной бутылью",
        ),
        story: (
            "Tonal studio still life anchored by muted slate bottles, a crimson jar, and a single ochre-red apple.",
            "Nature morte tonale d'atelier réunissant flacons gris-bleu, bocal carmin et pomme rouge.",
            "Tonaal atelierstilleven met gedempte leiblauwe flessen, karmozijnen pot en appel.",
            "Тональный студийный натюрморт с синей бутылкой, красным флаконом и яблоком.",
        ),
        medium: (
            "Oil on canvas",
            "Huile sur toile",
            "Olie op doek",
            "Масло, холст",
        ),
        year: 2018,
        surface: "Canvas",
        width: 1557,
        height: 1475,
        max_width: 1080,
        for_sale: true,
        availability: "on_request",
        featured_hero: false,
        sort: 16,
    },
    ArtworkSeed {
        slug: "studio-corner-canvas",
        ref_code: "PI-2018-02",
        collection: "atelier-craft",
        title: (
            "Studio Table & Work in Progress",
            "Table d'atelier et toile en cours",
            "Ateliertafel en werk in uitvoering",
            "Уголок мастерской",
        ),
        story: (
            "Natural studio atmosphere showing an upright portrait canvas beside open mineral pigments and brushes.",
            "Atmosphère d'atelier présentant un portrait en cours auprès des pigments minéraux et pinceaux.",
            "Natuurlijke ateliersfeer met een staand portretdoek naast open pigmenten en penselen.",
            "Рабочая атмосфера мастерской с портретным холстом и палитрой пигментов.",
        ),
        medium: (
            "Studio documentation",
            "Documentation d'atelier",
            "Atelierdocumentatie",
            "Документация мастерской",
        ),
        year: 2018,
        surface: "Studio",
        width: 1967,
        height: 1413,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 17,
    },
    ArtworkSeed {
        slug: "study-olive-ochre",
        ref_code: "PI-2016-12",
        collection: "works-on-paper",
        title: (
            "Portrait Study I — Olive & Ochre",
            "Étude de portrait I — olive et ocre",
            "Portretstudie I — olijf & oker",
            "Этюд I — олива и охра",
        ),
        story: (
            "Loose wet-on-wet gouache and watercolor wash exploring sculptural shadow across raw paper.",
            "Lavis libre de gouache et d'aquarelle sculptant l'ombre directement sur le papier brut.",
            "Losse nat-in-nat wassing van gouache en aquarel met sculpturale schaduwwerking.",
            "Свободная акварельно-гуашевая лессировка с мягкой пластикой теней.",
        ),
        medium: (
            "Gouache & watercolor on paper",
            "Gouache et aquarelle sur papier",
            "Gouache & aquarel op papier",
            "Гуашь, акварель, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 18,
    },
    ArtworkSeed {
        slug: "study-golden-wash",
        ref_code: "PI-2016-13",
        collection: "works-on-paper",
        title: (
            "Portrait Study II — Golden Wash",
            "Étude de portrait II — lavis doré",
            "Portretstudie II — gouden wassing",
            "Этюд II — золотистая охра",
        ),
        story: (
            "Luminous ochre study balanced directly against wide margins of unbleached paper.",
            "Étude lumineuse à l'ocre posée dans de larges marges de papier naturel.",
            "Lichtende okerstudie in ruime marges van ongebleekt papier.",
            "Светоносный охристый портрет в широких полях необработанной бумаги.",
        ),
        medium: (
            "Watercolor & gouache on paper",
            "Aquarelle et gouache sur papier",
            "Aquarel & gouache op papier",
            "Акварель, гуашь, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 19,
    },
    ArtworkSeed {
        slug: "study-slate-gaze",
        ref_code: "PI-2016-14",
        collection: "works-on-paper",
        title: (
            "Portrait Study III — Slate Gaze",
            "Étude de portrait III — regard ardoise",
            "Portretstudie III — leiblauwe blik",
            "Этюд III — сланцевый взгляд",
        ),
        story: (
            "Architectural line drawing reinforced with translucent washes of slate blue and warm burnt sienna.",
            "Dessin au trait architectural rehaussé de lavis bleu ardoise et terre de Sienne.",
            "Architecturale lijntekening versterkt met transparante wassingen in leiblauw en sienna.",
            "Графический рисунок с прозрачными лессировками сланцевого и сиены.",
        ),
        medium: (
            "Graphite & watercolor on paper",
            "Mine et aquarelle sur papier",
            "Grafiet & aquarel op papier",
            "Карандаш, акварель, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 20,
    },
    ArtworkSeed {
        slug: "study-amber-head",
        ref_code: "PI-2016-15",
        collection: "works-on-paper",
        title: (
            "Portrait Study IV — Amber",
            "Étude de portrait IV — ambre",
            "Portretstudie IV — amber",
            "Этюд IV — янтарь",
        ),
        story: (
            "Warm amber and rose washes built with rapid, assured portrait geometry.",
            "Lavis d'ambre chaud et de rose bâtis d'une géométrie rapide et assurée.",
            "Warme amber- en rozewassingen in een trefzekere, directe portretgeometrie.",
            "Тёплые янтарные и розовые заливки в точной портретной пластике.",
        ),
        medium: (
            "Gouache & watercolor on paper",
            "Gouache et aquarelle sur papier",
            "Gouache & aquarel op papier",
            "Гуашь, акварель, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 21,
    },
    ArtworkSeed {
        slug: "study-rose-chalk",
        ref_code: "PI-2016-16",
        collection: "works-on-paper",
        title: (
            "Portrait Study V — Rose Chalk",
            "Étude de portrait V — craie rose",
            "Portretstudie V — rozerood krijt",
            "Этюд V — розовый мел",
        ),
        story: (
            "Restrained miniature head floating inside serene expanses of bare off-white rag paper.",
            "Tête minimaliste flottant dans la respiration de grandes marges blanc cassé.",
            "Ingetogen portretstudie zwevend op een ruim, sereen vel natuurwit papier.",
            "Лаконичный портретный образ среди чистого дыхания бумаги.",
        ),
        medium: (
            "Watercolor on paper",
            "Aquarelle sur papier",
            "Aquarel op papier",
            "Акварель, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "on_request",
        featured_hero: false,
        sort: 22,
    },
    ArtworkSeed {
        slug: "study-moss-umber",
        ref_code: "PI-2016-17",
        collection: "works-on-paper",
        title: (
            "Portrait Study VI — Moss & Umber",
            "Étude de portrait VI — mousse et ombre",
            "Portretstudie VI — mos & omber",
            "Этюд VI — мох и умбра",
        ),
        story: (
            "Direct earthy expression rendered with layered moss green, raw umber, and terracotta highlights.",
            "Expression directe et terrienne en vert mousse, terre d'ombre brute et rehauts terre cuite.",
            "Directe, aardse expressie in mosgroen, ruwe omber en terracotta.",
            "Выразительная работа в тонах мха, сырой умбры и терракоты.",
        ),
        medium: (
            "Gouache on paper",
            "Gouache sur papier",
            "Gouache op papier",
            "Гуашь, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1797,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 23,
    },
    ArtworkSeed {
        slug: "study-silver-portrait",
        ref_code: "PI-2016-18",
        collection: "works-on-paper",
        title: (
            "Silver-Haired Portrait",
            "Portrait aux cheveux d'argent",
            "Portret met zilvergrijs haar",
            "Портрет седого мужчины",
        ),
        story: (
            "Sharp, sculptural ink-and-watercolor character portrait isolating focused eyes against crisp white paper.",
            "Portrait de caractère incisif isolant un regard concentré sur le blanc net du papier.",
            "Scherp, sculpturaal karakterportret met geconcentreerde blik tegen helder wit papier.",
            "Острый характерный портрет с пристальным взглядом на белой бумаге.",
        ),
        medium: (
            "Watercolor & gouache on paper",
            "Aquarelle et gouache sur papier",
            "Aquarel & gouache op papier",
            "Акварель, гуашь, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1723,
        height: 2430,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 24,
    },
    ArtworkSeed {
        slug: "study-saffron-violet",
        ref_code: "PI-2016-19",
        collection: "works-on-paper",
        title: (
            "Portrait Study VII — Saffron & Violet",
            "Étude de portrait VII — safran et violet",
            "Portretstudie VII — saffraan & violet",
            "Этюд VII — шафран и фиалка",
        ),
        story: (
            "Luminous vertical wash juxtaposing sunlit saffron pigment against cool mineral violet shadows.",
            "Lavis vertical lumineux opposant safran solaire et ombres violettes minérales.",
            "Stralende verticale wassing waarin zonnig saffraan en koel violet elkaar versterken.",
            "Вертикальная акварель на контрасте солнечного шафрана и холодного фиолетового.",
        ),
        medium: (
            "Watercolor on paper",
            "Aquarelle sur papier",
            "Aquarel op papier",
            "Акварель, бумага",
        ),
        year: 2016,
        surface: "Cotton paper",
        width: 1759,
        height: 3195,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 25,
    },
    ArtworkSeed {
        slug: "study-le-loup",
        ref_code: "PI-2017-02",
        collection: "works-on-paper",
        title: (
            "Le Loup — Profile Study",
            "Le Loup — profil",
            "Le Loup — profielstudie",
            "«Волк» — профильный этюд",
        ),
        story: (
            "Clean narrative profile in graphite and subtle wash paired with a small black fox emblem and inscription.",
            "Profil narratif épuré à la mine et lavis léger accompagné d'une silhouette de renard noir.",
            "Helder verhalend profiel in grafiet en lichte wassing met een kleine zwarte vos.",
            "Лаконичный профильный лист графитом и отмывкой с силуэтом зверя и надписью.",
        ),
        medium: (
            "Ink & wash on paper",
            "Encre et lavis sur papier",
            "Inkt & wassing op papier",
            "Тушь, отмывка, бумага",
        ),
        year: 2017,
        surface: "Paper",
        width: 1759,
        height: 3061,
        max_width: 1080,
        for_sale: true,
        availability: "available",
        featured_hero: false,
        sort: 26,
    },
    ArtworkSeed {
        slug: "atelier-table-sunlight",
        ref_code: "PI-2015-01",
        collection: "atelier-craft",
        title: (
            "Solid Timber Studio Table",
            "Table d'atelier en bois massif",
            "Massief houten ateliertafel",
            "Верстак из массива",
        ),
        story: (
            "Custom architectural workbench constructed from solid hardwood with angled trestle bracing in natural light.",
            "Établi architectural façonné en bois massif avec contrefiches inclinées sous la lumière naturelle.",
            "Op maat gemaakte werktafel in massief hout met schuine schoren in het daglicht.",
            "Авторский студийный стол из массива дерева с диагональными связями.",
        ),
        medium: (
            "Solid hardwood joinery",
            "Menuiserie bois massif",
            "Massief houtwerk",
            "Столярная работа, массив",
        ),
        year: 2015,
        surface: "Hardwood",
        width: 1600,
        height: 1200,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 27,
    },
    ArtworkSeed {
        slug: "atelier-joinery-detail",
        ref_code: "PI-2015-02",
        collection: "atelier-craft",
        title: (
            "Mortise & Tenon Study",
            "Assemblage tenon-mortaise",
            "Pen-en-gatverbinding",
            "Столярное соединение",
        ),
        story: (
            "Close detail of hand-cut structural wood joinery supporting the studio's large painted works and panels.",
            "Détail d'assemblage structurel taillé à la main pour les grands panneaux et coffrets de l'atelier.",
            "Detail van met de hand gestoken houtverbindingen voor de grote panelen van het atelier.",
            "Крупный план ручного соединения шип-паз, лежащего в основе рам и коробов.",
        ),
        medium: (
            "Hand-cut joinery",
            "Assemblage manuel",
            "Handgestoken verbinding",
            "Ручная столярка",
        ),
        year: 2015,
        surface: "Hardwood",
        width: 1200,
        height: 1600,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 28,
    },
    ArtworkSeed {
        slug: "atelier-table-window",
        ref_code: "PI-2015-03",
        collection: "atelier-craft",
        title: (
            "Workshop Light",
            "Lumière d'atelier",
            "Atelierlicht",
            "Свет в мастерской",
        ),
        story: (
            "Morning light crossing the finished oak trestle frame inside the timber fabrication studio.",
            "Lumière matinale traversant le piétement achevé à l'intérieur de l'atelier de bois.",
            "Ochtendlicht over het voltooide onderstel in de houtwerkplaats.",
            "Утренний свет на готовом каркасе стола в деревянной мастерской.",
        ),
        medium: (
            "Atelier documentation",
            "Documentation d'atelier",
            "Atelierdocumentatie",
            "Документация мастерской",
        ),
        year: 2015,
        surface: "Hardwood",
        width: 1200,
        height: 1600,
        max_width: 1080,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 29,
    },
    ArtworkSeed {
        slug: "atelier-easel",
        ref_code: "PI-2019-03",
        collection: "atelier-craft",
        title: (
            "Custom Outdoor Easel",
            "Chevalet d'extérieur sur mesure",
            "Op maat gemaakte buiten-ezel",
            "Мольберт ручной работы",
        ),
        story: (
            "Weighted timber studio easel designed for plein-air painting sessions and heavy wooden panels.",
            "Chevalet lesté en bois conçu pour la peinture sur le motif et les panneaux épais.",
            "Stevige houten ezel ontworpen voor buitenschilderen en zware houten panelen.",
            "Устойчивый деревянный мольберт для пленэра и тяжёлых досок.",
        ),
        medium: (
            "Timber studio easel",
            "Chevalet en bois",
            "Houten ezel",
            "Деревянный мольберт",
        ),
        year: 2019,
        surface: "Softwood",
        width: 540,
        height: 960,
        max_width: 480,
        for_sale: false,
        availability: "not_for_sale",
        featured_hero: false,
        sort: 30,
    },
];

/// Runs idempotent seeding for collections, artworks, slides, settings, and optional admin.
pub async fn seed_all(pool: &PgPool) -> Result<(), Box<dyn std::error::Error>> {
    // 1. Collections
    let mut col_ids = std::collections::HashMap::new();
    for c in COLLECTIONS {
        let title =
            serde_json::to_value(I18nText::new(c.title.0, c.title.1, c.title.2, c.title.3))?;
        let desc = serde_json::to_value(I18nText::new(c.desc.0, c.desc.1, c.desc.2, c.desc.3))?;
        let row = sqlx::query(
            "INSERT INTO collections (slug, title_i18n, description_i18n, sort_order, is_visible)
             VALUES ($1, $2, $3, $4, TRUE)
             ON CONFLICT (slug) DO UPDATE SET
               title_i18n = EXCLUDED.title_i18n,
               description_i18n = EXCLUDED.description_i18n,
               sort_order = EXCLUDED.sort_order
             RETURNING id",
        )
        .bind(c.slug)
        .bind(title)
        .bind(desc)
        .bind(c.sort)
        .fetch_one(pool)
        .await?;
        let id: Uuid = row.get("id");
        col_ids.insert(c.slug, id);
    }

    // 2. Artworks + primary media (preserve admin edits to availability on conflict!)
    let mut art_ids = std::collections::HashMap::new();
    for a in ARTWORKS {
        let col_id = col_ids.get(a.collection).copied();
        let title =
            serde_json::to_value(I18nText::new(a.title.0, a.title.1, a.title.2, a.title.3))?;
        let story =
            serde_json::to_value(I18nText::new(a.story.0, a.story.1, a.story.2, a.story.3))?;
        let medium = serde_json::to_value(I18nText::new(
            a.medium.0, a.medium.1, a.medium.2, a.medium.3,
        ))?;
        let row = sqlx::query(
            "INSERT INTO artworks (
                slug, reference_code, collection_id, title_i18n, story_i18n, medium_i18n,
                year, surface, for_sale, availability, featured_hero, sort_order, published
             ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE)
             ON CONFLICT (slug) DO UPDATE SET
               collection_id = EXCLUDED.collection_id,
               title_i18n = EXCLUDED.title_i18n,
               story_i18n = EXCLUDED.story_i18n,
               medium_i18n = EXCLUDED.medium_i18n,
               year = EXCLUDED.year,
               surface = EXCLUDED.surface,
               featured_hero = EXCLUDED.featured_hero,
               sort_order = EXCLUDED.sort_order
             RETURNING id",
        )
        .bind(a.slug)
        .bind(a.ref_code)
        .bind(col_id)
        .bind(title)
        .bind(story)
        .bind(medium)
        .bind(a.year)
        .bind(a.surface)
        .bind(a.for_sale)
        .bind(a.availability)
        .bind(a.featured_hero)
        .bind(a.sort)
        .fetch_one(pool)
        .await?;
        let art_id: Uuid = row.get("id");
        art_ids.insert(a.slug, art_id);

        let existing_media: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM artwork_media WHERE artwork_id = $1 AND role = 'primary'",
        )
        .bind(art_id)
        .fetch_one(pool)
        .await?;
        if existing_media == 0 {
            let alt =
                serde_json::to_value(I18nText::new(a.title.0, a.title.1, a.title.2, a.title.3))?;
            sqlx::query(
                "INSERT INTO artwork_media (artwork_id, role, storage_key, width, height, max_width, mime, alt_i18n, sort_order)
                 VALUES ($1, 'primary', $2, $3, $4, $5, 'image/webp', $6, 0)",
            )
            .bind(art_id)
            .bind(format!("/media/works/{}", a.slug))
            .bind(a.width)
            .bind(a.height)
            .bind(a.max_width)
            .bind(alt)
            .execute(pool)
            .await?;
        }
    }

    // 3. Hero slides (seed once if table empty)
    let slide_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM slides")
        .fetch_one(pool)
        .await?;
    if slide_count == 0 {
        let slides = [
            (
                "cavalry-horizon",
                "/media/works/cavalry-horizon",
                1920,
                (
                    "Architectural Murals & Plaster Art",
                    "Fresques murales & art du plâtre",
                    "Muurschilderingen & pleisterkunst",
                    "Настенная роспись и фактурные стены",
                ),
                (
                    "Hand-troweled mineral walls, figurative murals, and original paintings.",
                    "Murs minéraux travaillés à la truelle, fresques et œuvres originales.",
                    "Met de spaan aangebrachte minerale wanden, muurschilderingen en schilderijen.",
                    "Минеральные стены шпателем, фрески и авторская живопись.",
                ),
                (
                    "Cavalry Horizon · Oil & pigment on canvas, 2019",
                    "Horizon de cavalerie · Huile et pigments, 2019",
                    "Cavalerie aan de horizon · Olie & pigment, 2019",
                    "Горизонт кавалерии · Масло, пигмент, 2019",
                ),
                "/works/cavalry-horizon",
                1,
            ),
            (
                "fresco-madonna-ochre",
                "/media/works/fresco-madonna-ochre",
                1920,
                (
                    "Fresco Depth for Modern Spaces",
                    "La profondeur de la fresque contemporaine",
                    "Fresco-diepte voor moderne ruimtes",
                    "Глубина фрески для современных пространств",
                ),
                (
                    "Mineral pigments laid directly into lime plaster for hospitality and workplaces.",
                    "Pigments minéraux posés sur enduit à la chaux pour hôtels, cafés et bureaux.",
                    "Minerale pigmenten op kalkpleister voor horeca, lobby's en kantoren.",
                    "Минеральные пигменты по известковой штукатурке для интерьеров.",
                ),
                (
                    "Fresco Study — Ochre & Blue · Plaster wall, 2016",
                    "Étude à fresque — ocre et bleu · Enduit, 2016",
                    "Fresco-studie — oker & blauw · Pleister, 2016",
                    "Фреска — охра и синь · Штукатурка, 2016",
                ),
                "/commissions",
                2,
            ),
            (
                "box-two-figures",
                "/media/works/box-two-figures",
                1080,
                (
                    "Original Pieces & Painted Objects",
                    "Œuvres originales & objets peints",
                    "Originele werken & objecten",
                    "Авторские работы и расписные объекты",
                ),
                (
                    "Canvases, raw timber panels, and sculptural boxes available on request.",
                    "Toiles, panneaux de bois brut et coffrets sculptés disponibles sur demande.",
                    "Doeken, houtpanelen en sculpturale kisten op aanvraag beschikbaar.",
                    "Холсты, панели и расписные короба — по запросу.",
                ),
                (
                    "Two Figures & Aperture Box · Tempera on wood, 2016",
                    "Boîte — deux figures et ouverture · Bois, 2016",
                    "Kist — twee figuren & venster · Hout, 2016",
                    "Короб «Две фигуры» · Темпера, дерево, 2016",
                ),
                "/showroom",
                3,
            ),
            (
                "studio-corner-canvas",
                "/media/works/studio-corner-canvas",
                1080,
                (
                    "Amsterdam · Paris · Berlin · New York · Moscow",
                    "Amsterdam · Paris · Berlin · New York · Moscou",
                    "Amsterdam · Parijs · Berlijn · New York · Moskou",
                    "Амстердам · Париж · Берлин · Нью-Йорк · Москва",
                ),
                (
                    "Commission intake currently open for the Netherlands and France.",
                    "Prise de commandes ouverte pour les Pays-Bas et la France.",
                    "Opdrachtaanvragen momenteel geopend voor Nederland en Frankrijk.",
                    "Приём заказов сейчас открыт для Нидерландов и Франции.",
                ),
                (
                    "Studio archive · Oil & mineral pigments, 2018",
                    "Archive d'atelier · Huile et pigments, 2018",
                    "Atelierarchief · Olie & pigment, 2018",
                    "Архив мастерской · Масло и пигменты, 2018",
                ),
                "/contact",
                4,
            ),
        ];
        for (slug, key, max_w, h, s, c, route, sort) in slides {
            let art_id = art_ids.get(slug).copied();
            sqlx::query(
                "INSERT INTO slides (artwork_id, image_key, image_max_width, headline_i18n, subtitle_i18n, caption_i18n, cta_route, sort_order, active)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE)",
            )
            .bind(art_id)
            .bind(key)
            .bind(max_w)
            .bind(serde_json::to_value(I18nText::new(h.0, h.1, h.2, h.3))?)
            .bind(serde_json::to_value(I18nText::new(s.0, s.1, s.2, s.3))?)
            .bind(serde_json::to_value(I18nText::new(c.0, c.1, c.2, c.3))?)
            .bind(route)
            .bind(sort)
            .execute(pool)
            .await?;
        }
    }

    // 4. Site settings (publisher / imprint — real public Interchouette data only)
    let publisher = json!({
        "name": "Interchouette",
        "alternateName": "Interchouette ITC",
        "url": "https://interchouette.net/",
        "locality": "Hilversum, Netherlands",
        "kvk": "88373479",
        "vatId": "NL004592435B52",
        "serviceAreas": ["NL", "FR"]
    });
    crate::upsert_site_setting(pool, "publisher", &publisher).await?;

    let cities = json!(["Amsterdam", "Paris", "Berlin", "New York", "Moscow"]);
    crate::upsert_site_setting(pool, "artist_cities", &cities).await?;

    let wall = json!({ "enabled": false, "url": "/wall" });
    sqlx::query(
        "INSERT INTO site_settings (key, value_json) VALUES ('wall', $1) ON CONFLICT (key) DO NOTHING",
    )
    .bind(wall)
    .execute(pool)
    .await?;

    // 5. Optional admin user seeded strictly from env vars
    if let (Ok(email), Ok(password)) = (env::var("ADMIN_EMAIL"), env::var("ADMIN_PASSWORD"))
        && !email.trim().is_empty()
        && !password.trim().is_empty()
    {
        let existing: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM admin_users WHERE lower(email) = lower($1)")
                .bind(email.trim())
                .fetch_one(pool)
                .await?;
        if existing == 0 {
            let hasher = Argon2idPasswordHasher::new();
            let hash = hasher.hash(password.trim())?;
            sqlx::query(
                "INSERT INTO admin_users (email, password_hash, role) VALUES ($1, $2, 'admin')",
            )
            .bind(email.trim())
            .bind(hash)
            .execute(pool)
            .await?;
            tracing::info!("seeded admin user from ADMIN_EMAIL");
        }
    }

    Ok(())
}
