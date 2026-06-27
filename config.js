/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  STUDIO® — Site Configuration                               ║
 * ║  ─────────────────────────────────────────────────────────  ║
 * ║  Edit THIS FILE to customise the site for a client.         ║
 * ║  No changes to index.html, styles.css or script.js needed.  ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * SECTIONS
 *  1.  Brand         — studio name & symbol
 *  2.  Navigation    — nav labels + panel wiring
 *  3.  Languages     — available codes (EN / TR supported)
 *  4.  Hero          — centre-ring text shown on desktop
 *  5.  Corners       — bottom-left / bottom-right buttons
 *  6.  Images        — filenames inside imageFolder (no ext)
 *  7.  Projects      — 15 project records shown on cards
 *  8.  Categories    — 15 category labels + project counts
 *  9.  Info Panel    — about text, team, services, awards
 * 10.  Contact Panel — offices, enquiry e-mails, social links
 * 11.  Theme         — CSS colour tokens (instant retheme)
 * 12.  Archive       — ring geometry (advanced)
 * 13.  Translations  — Turkish (TR) UI strings
 */

window.STUDIO_CONFIG = {

  /* --- 1. BRAND ------------------------------------------------ */
  brand:       "STUDIO",
  brandSymbol: "®",

  /* --- 2. NAVIGATION ------------------------------------------- */
  /* panel: null  -> normal link / href used                       */
  /* panel: "id"  -> opens the matching slide-in panel             */
  nav: [
    { label: "Projects", href: "#",        panel: null      },
    { label: "Info",     href: "#info",    panel: "info"    },
    { label: "Contact",  href: "#contact", panel: "contact" },
  ],

  /* --- 3. LANGUAGES -------------------------------------------- */
  /* Codes available out-of-the-box: "EN", "TR"                   */
  /* Add a matching block in translations below for new locales.  */
  languages:   ["EN", "TR"],
  defaultLang: "EN",

  /* --- 4. HERO (desktop centre ring display) ------------------- */
  hero: {
    eyebrow:  "Selected Works — 2014 / 2026",
    title:    ["We are ", "STUDIO."],
    subtitle: "An independent architecture & spatial design practice.",
  },

  /* --- 5. CORNERS ---------------------------------------------- */
  corners: {
    left:  "Filter Projects +",
    right: "Grid view +",
  },

  mobileViewLabel: "View project +",

  /* --- 6. IMAGES ----------------------------------------------- */
  /* File names WITHOUT path prefix or extension.                  */
  /* All files must exist inside imageFolder/ as .png             */
  imageFolder: "public",
  images: [
    "image-1","image-2","image-3","image-4","image-5","image-6",
    "image-7","image-8","image-9","image-10","image-11","image-12",
    "image-15","13","14",
  ],

  /* --- 7. PROJECTS --------------------------------------------- */
  /* Cycled across all 136 archive cards.                         */
  projects: [
    { title: "Duhui Peninsula",      category: "Store Design"    },
    { title: "Linhe Riverside Mall", category: "Shopping Mall"   },
    { title: "Nanshan Showroom",     category: "Showroom"        },
    { title: "Arena Tangshan",       category: "Sports"          },
    { title: "Maison Qiantan",       category: "Store Design"    },
    { title: "Greenfield Academy",   category: "Education"       },
    { title: "Harbour Mixed Block",  category: "Mixed Use"       },
    { title: "Cloud Pavilion",       category: "Cultural"        },
    { title: "Meridian Tower",       category: "High Rise"       },
    { title: "The Quiet Hotel",      category: "Hospitality"     },
    { title: "Lakeside Commons",     category: "Leisure"         },
    { title: "North Loop Office",    category: "Office"          },
    { title: "Market Court",         category: "Outdoor Retail"  },
    { title: "Old Mill Revival",     category: "Renovation"      },
    { title: "Pine Terrace Homes",   category: "Residential"     },
  ],

  /* --- 8. CATEGORIES ------------------------------------------- */
  categories: [
    { name: "Shopping Mall",  count: 42 },
    { name: "Showroom",       count: 12 },
    { name: "Sports",         count: 15 },
    { name: "Store Design",   count: 12 },
    { name: "Transport",      count:  6 },
    { name: "Education",      count:  9 },
    { name: "Mixed Use",      count: 31 },
    { name: "Cultural",       count: 13 },
    { name: "High Rise",      count: 18 },
    { name: "Hospitality",    count: 17 },
    { name: "Leisure",        count: 26 },
    { name: "Office",         count: 34 },
    { name: "Outdoor Retail", count: 38 },
    { name: "Renovation",     count: 19 },
    { name: "Residential",    count: 24 },
  ],

  /* --- 9. INFO PANEL ------------------------------------------- */
  info: {
    heading:   "About STUDIO®",
    founded:   "Founded 2014",
    description: [
      "STUDIO® is an independent architecture and spatial design practice operating across commercial, cultural and residential sectors.",
      "We believe in the power of considered space — buildings and interiors that respond to their environment, programme and the people who inhabit them.",
      "Our work spans Asia, Europe and the Middle East, from large-scale urban masterplans to intimate interior commissions.",
    ],
    philosophy: "We pursue precision without rigidity, warmth without sentimentality.",
    services: [
      "Architecture",
      "Interior Design",
      "Urban Planning",
      "Spatial Strategy",
      "Brand Environments",
    ],
    team: [
      { name: "Wei Chen",      role: "Founding Principal" },
      { name: "Lena Hartmann", role: "Design Director"    },
      { name: "James Park",    role: "Technical Director"  },
      { name: "Sofia Reis",    role: "Interior Lead"       },
    ],
    awards: [
      { year: "2024", title: "A+Awards Finalist — Commercial Architecture" },
      { year: "2023", title: "Architizer A+ Award — Cultural Category"     },
      { year: "2022", title: "WAN Award — Hospitality"                     },
      { year: "2021", title: "INSIDE World Festival Shortlist"             },
    ],
  },

  /* --- 10. CONTACT PANEL --------------------------------------- */
  contact: {
    heading: "Get in Touch",
    intro:   "We welcome new collaborations, commissions and conversations.",
    offices: [
      {
        city:    "Shanghai",
        address: "1788 Nanjing Road West\nJing'an District\nShanghai 200040, China",
        phone:   "+86 21 6288 0099",
        email:   "studio@studiohq.com",
      },
      {
        city:    "London",
        address: "12 Clerkenwell Road\nEC1M 5PQ\nLondon, United Kingdom",
        phone:   "+44 20 7946 0320",
        email:   "london@studiohq.com",
      },
    ],
    newBusiness: "new.business@studiohq.com",
    press:       "press@studiohq.com",
    social: [
      { label: "Instagram", url: "#" },
      { label: "LinkedIn",  url: "#" },
      { label: "Dezeen",    url: "#" },
    ],
  },

  /* --- 11. THEME ----------------------------------------------- */
  /* Overrides CSS custom properties in :root.                    */
  theme: {
    bg:    "#f4f3f1",
    ink:   "#0d0d0d",
    muted: "#8a8a86",
  },

  /* --- 12. ARCHIVE GEOMETRY (advanced) ------------------------- */
  archive: {
    itemCount: 136,
    turns:       1,
    tilt:       58,
    rotY:       86,
    ringScale: 0.88,
    parallax:    4,
  },

  /* --- 13. TRANSLATIONS ---------------------------------------- */
  /* Keys missing here fall back to the EN value automatically.   */
  translations: {
    TR: {
      nav: ["Projeler", "Hakkımızda", "İletişim"],
      corners: {
        left:  "Projeleri Filtrele +",
        right: "Izgara Görünümü +",
      },
      hero: {
        eyebrow:  "Seçili Çalışmalar — 2014 / 2026",
        title:    ["Biz ", "STUDIO."],
        subtitle: "Bağımsız bir mimarlık ve mekân tasarımı bürosu.",
      },
      mobileViewLabel: "Projeyi Görüntüle +",
      info: {
        heading:   "STUDIO® Hakkında",
        founded:   "Kuruluş 2014",
        description: [
          "STUDIO®, ticari, kültürel ve konut sektörlerinde faaliyet gösteren bağımsız bir mimarlık ve mekân tasarımı bürosudur.",
          "Çevresine, programına ve içinde yaşayan insanlara yanıt veren binaların ve iç mekanların gücüne inanıyoruz.",
          "Çalışmalarımız Asya, Avrupa ve Orta Doğu'da büyük ölçekli kentsel ana planlardan samimi iç mekan projelerine kadar uzanmaktadır.",
        ],
        philosophy: "Katılık olmadan kesinlik, duygusallık olmadan sıcaklık peşindeyiz.",
        services:   ["Mimarlık", "İç Mimarlık", "Kentsel Planlama", "Mekân Stratejisi", "Marka Ortamları"],
        awards: [
          { year: "2024", title: "A+Awards Finalist — Ticari Mimarlık"       },
          { year: "2023", title: "Architizer A+ Ödülü — Kültürel Kategori"   },
          { year: "2022", title: "WAN Ödülü — Konaklama"                     },
          { year: "2021", title: "INSIDE World Festival Kısa Liste"           },
        ],
      },
      contact: {
        heading: "İletişime Geçin",
        intro:   "Yeni işbirlikleri, komisyonlar ve sohbetlere açığız.",
      },
    },
  },
};
