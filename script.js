gsap.registerPlugin(ScrollTrigger);

/* ── Read config (populated by config.js before this script) ── */
const cfg = window.STUDIO_CONFIG || {};
const _arc = cfg.archive || {};

const DEG = Math.PI / 180;
const PERSPECTIVE = 1600;
const ITEM_COUNT  = _arc.itemCount  || 136;
const TURNS       = _arc.turns      || 1;
const TILT        = _arc.tilt       || 58;
const ROT_Y       = _arc.rotY       || 86;
const RING_SCALE  = _arc.ringScale  || 0.88;
const PARALLAX    = _arc.parallax   || 4;
const HOVER_OUT = 16, HOVER_Z = 12, HOVER_SCALE = 1.02, HOVER_DURATION = 0.32;
const MOBILE_MQ = "(max-width: 768px)";
const MOBILE_SELECTED_OUT = 8, MOBILE_SELECTED_Z = 2, MOBILE_SELECTED_SCALE = 1.005;
const MOBILE_TRANSITION = 0.25, MOBILE_FOCUS_ANGLE = -35, MOBILE_DRAG_SPEED = 0.35;

/* Data — config-first, inline fallbacks ensure the site works even without config.js */
const IMAGES = cfg.images
  ? cfg.images.map((n) => `${cfg.imageFolder || "public"}/${n}.png`)
  : ["image-1","image-2","image-3","image-4","image-5","image-6",
     "image-7","image-8","image-9","image-10","image-11","image-12",
     "image-15","13","14"].map((n) => `public/${n}.png`);

const PROJECTS = cfg.projects || [
  { title:"Duhui Peninsula", category:"Store Design" },
  { title:"Linhe Riverside Mall", category:"Shopping Mall" },
  { title:"Nanshan Showroom", category:"Showroom" },
  { title:"Arena Tangshan", category:"Sports" },
  { title:"Maison Qiantan", category:"Store Design" },
  { title:"Greenfield Academy", category:"Education" },
  { title:"Harbour Mixed Block", category:"Mixed Use" },
  { title:"Cloud Pavilion", category:"Cultural" },
  { title:"Meridian Tower", category:"High Rise" },
  { title:"The Quiet Hotel", category:"Hospitality" },
  { title:"Lakeside Commons", category:"Leisure" },
  { title:"North Loop Office", category:"Office" },
  { title:"Market Court", category:"Outdoor Retail" },
  { title:"Old Mill Revival", category:"Renovation" },
  { title:"Pine Terrace Homes", category:"Residential" },
];

const CATEGORIES = cfg.categories || [
  { name:"Shopping Mall", count:42 }, { name:"Showroom", count:12 }, { name:"Sports", count:15 },
  { name:"Store Design", count:12 }, { name:"Transport", count:6 }, { name:"Education", count:9 },
  { name:"Mixed Use", count:31 }, { name:"Cultural", count:13 }, { name:"High Rise", count:18 },
  { name:"Hospitality", count:17 }, { name:"Leisure", count:26 }, { name:"Office", count:34 },
  { name:"Outdoor Retail", count:38 }, { name:"Renovation", count:19 }, { name:"Residential", count:24 },
];

const INC = 360 / ITEM_COUNT;
let radius = 470, yOffset = 0, ringRot = 0, introOffset = 0, introPlaying = false;
const items = [];
let activeCard = null;
const isMobile = window.matchMedia(MOBILE_MQ).matches;
let mobileSelectedCard = null, mobileCurrentRotation = 0, mobileTargetRotation = 0;
let currentLang = localStorage.getItem("studio_lang") || (cfg.defaultLang || "EN");
let openPanel = null, openPanelName = null;
const activeFilters = new Set();
let isGridView = false;

const scene = document.querySelector(".scene");
const gallery = document.getElementById("gallery");
const center = document.getElementById("center");
const previewImg = document.querySelector("#previewImg img");
const previewCat = document.getElementById("previewCat");
const previewTitle = document.getElementById("previewTitle");
const labelsWrap = document.getElementById("labels");
const mpImg = document.querySelector("#mpImg img");
const mpCat = document.getElementById("mpCat");
const mpTitle = document.getElementById("mpTitle");
const mobilePreview = document.getElementById("mobilePreview");
const ringHitbox = document.getElementById("ringHitbox");

function computeGeometry() {
  const vw = window.innerWidth, vh = window.innerHeight;
  if (isMobile) { radius = vw * 0.74; }
  else { radius = RING_SCALE * Math.max(300, Math.min(vw * 0.32, vh * 0.55)); }
  const localY = radius * Math.cos(TILT * DEG);
  const depthZ = radius * Math.sin(TILT * DEG);
  yOffset = localY * (PERSPECTIVE / (PERSPECTIVE - depthZ));
  if (isMobile) {
    const pr = mobilePreview.getBoundingClientRect();
    const archiveTop = (pr.bottom > 0 ? pr.bottom : vh * 0.46) + 26;
    const ringCenterX = vw * 0.98;
    gsap.set(gallery, { x: ringCenterX - vw / 2, y: archiveTop - vh / 2 });
    if (ringHitbox) ringHitbox.style.top = Math.round(archiveTop - 12) + "px";
  } else {
    gsap.set(gallery, { x: 0, y: -yOffset });
  }
}

function angleOf(card) { return card.index * INC - 90 + ringRot + introOffset; }
function depthOpacity(rotZdeg) { const back = Math.cos(rotZdeg * DEG); return 1 - (back + 1) * 0.25; }
function filteredOpacity(card) {
  if (activeFilters.size === 0) return card.depth;
  return activeFilters.has(card.project.category) ? card.depth : card.depth * 0.08;
}

function placeResting(card) {
  const rotZ = angleOf(card); card.depth = depthOpacity(rotZ);
  gsap.set(card.el, { rotationZ: rotZ }); gsap.set(card.cardEl, { opacity: filteredOpacity(card) });
}
function updateRing() {
  for (const card of items) {
    const rotZ = angleOf(card); card.depth = depthOpacity(rotZ);
    gsap.set(card.el, { rotationZ: rotZ }); gsap.set(card.cardEl, { opacity: filteredOpacity(card) });
  }
}

function buildGallery() {
  const pool = [];
  while (pool.length < ITEM_COUNT) pool.push(...IMAGES);
  for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  const frag = document.createDocumentFragment();
  for (let i = 0; i < ITEM_COUNT; i++) {
    const el = document.createElement("div"); el.className = "item";
    const cardEl = document.createElement("div"); cardEl.className = "item-card";
    const img = document.createElement("img"); img.src = pool[i]; img.alt = "";
    cardEl.appendChild(img); el.appendChild(cardEl); frag.appendChild(el);
    const card = { el, cardEl, index: i, project: PROJECTS[i % PROJECTS.length], img: img.src, hovered: false, depth: 1 };
    el._card = card; items.push(card);
  }
  gallery.appendChild(frag);
}

function setupItems() {
  for (const card of items) {
    gsap.set(card.el, { xPercent: -50, yPercent: -50, transformOrigin: `50% ${radius}px`, rotationZ: angleOf(card) });
    gsap.set(card.cardEl, { rotationY: ROT_Y, x: 0, y: 0, z: 0, scale: 1, opacity: card.depth });
  }
}

function onPointerMove(e) {
  if (isMobile) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const hit = target && target.closest(".item");
  setActive(hit ? hit._card : null);
}
function setActive(card) {
  if (card === activeCard) return;
  const prev = activeCard; activeCard = card;
  if (prev) restoreCard(prev);
  if (card) { pullOut(card); setPreview(card); } else { center.classList.remove("show-project"); }
}

function pullOut(card, opts) {
  const out = opts ? opts.out : HOVER_OUT, fwd = opts ? opts.z : HOVER_Z;
  const scl = opts ? opts.scale : HOVER_SCALE, dur = opts ? opts.duration : HOVER_DURATION;
  card.cardEl.classList.add("is-active");
  const Cx = window.innerWidth / 2, Cy = window.innerHeight / 2;
  const rect = card.el.getBoundingClientRect();
  const px = rect.left + rect.width / 2, py = rect.top + rect.height / 2;
  const len = Math.hypot(px - Cx, py - Cy) || 1;
  const dxs = ((px - Cx) / len) * out, dys = ((py - Cy) / len) * out;
  const T = TILT * DEG;
  const gx = dxs, gy = dys * Math.cos(T) + fwd * Math.sin(T), gz = -dys * Math.sin(T) + fwd * Math.cos(T);
  const phi = angleOf(card) * DEG, cosP = Math.cos(phi), sinP = Math.sin(phi);
  gsap.to(card.cardEl, { x: gx * cosP + gy * sinP, y: -gx * sinP + gy * cosP, z: gz,
    scale: scl, duration: dur, ease: "power3.out", overwrite: true });
}
function restoreCard(card, duration) {
  card.cardEl.classList.remove("is-active");
  gsap.to(card.cardEl, { x: 0, y: 0, z: 0, scale: 1, duration: duration || HOVER_DURATION, ease: "power2.out", overwrite: true });
}
function setPreview(card) {
  previewImg.src = card.img; previewCat.textContent = card.project.category; previewTitle.textContent = card.project.title;
  center.classList.add("show-project");
  gsap.fromTo(previewImg, { opacity: 0.35 }, { opacity: 1, duration: 0.5 });
}

const MOBILE_OPTS = { out: MOBILE_SELECTED_OUT, z: MOBILE_SELECTED_Z, scale: MOBILE_SELECTED_SCALE, duration: MOBILE_TRANSITION };
function nearestMobileCard() {
  let idx = Math.round((MOBILE_FOCUS_ANGLE + 90 - ringRot) / INC);
  idx = ((idx % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT; return items[idx];
}
function updateMobileSelection() {
  if (introPlaying) return;
  const card = nearestMobileCard();
  if (card === mobileSelectedCard) return;
  if (mobileSelectedCard) restoreCard(mobileSelectedCard, MOBILE_TRANSITION);
  mobileSelectedCard = card; pullOut(card, MOBILE_OPTS); updateMobilePreview(card);
}
function updateMobilePreview(card) {
  mpCat.textContent = card.project.category; mpTitle.textContent = card.project.title; mpImg.src = card.img;
  gsap.fromTo(mpImg, { opacity: 0.3 }, { opacity: 1, duration: MOBILE_TRANSITION, overwrite: true });
}

let mobileDragging = false, mobileVelocity = 0;
function mobileTick() {
  if (!mobileDragging) { mobileTargetRotation += mobileVelocity; mobileVelocity *= 0.92; if (Math.abs(mobileVelocity) < 0.01) mobileVelocity = 0; }
  mobileCurrentRotation += (mobileTargetRotation - mobileCurrentRotation) * 0.16;
  ringRot = mobileCurrentRotation; updateRing(); updateMobileSelection();
  requestAnimationFrame(mobileTick);
}
function initMobile() {
  mobileCurrentRotation = mobileTargetRotation = ringRot;
  let lastX = 0, lastY = 0;
  ringHitbox.addEventListener("pointerdown", (e) => {
    mobileDragging = true; mobileVelocity = 0; lastX = e.clientX; lastY = e.clientY;
    try { ringHitbox.setPointerCapture(e.pointerId); } catch (_) {}
  });
  ringHitbox.addEventListener("pointermove", (e) => {
    if (!mobileDragging) return; e.preventDefault();
    const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
    const delta = dx * MOBILE_DRAG_SPEED + dy * 0.12; mobileTargetRotation += delta; mobileVelocity = delta;
  });
  const endDrag = (e) => { if (!mobileDragging) return; mobileDragging = false;
    try { if (ringHitbox.hasPointerCapture(e.pointerId)) ringHitbox.releasePointerCapture(e.pointerId); } catch (_) {} };
  ringHitbox.addEventListener("pointerup", endDrag);
  ringHitbox.addEventListener("pointercancel", endDrag);
  ringHitbox.addEventListener("wheel", (e) => { e.preventDefault(); mobileTargetRotation += e.deltaY * 0.18; }, { passive: false });
  updateMobileSelection();
  requestAnimationFrame(mobileTick);
}

function initParallax() {
  window.addEventListener("mousemove", (e) => {
    const px = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const py = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    gsap.to(gallery, { rotationX: TILT + py * PARALLAX, rotationY: -px * PARALLAX, duration: 1, ease: "power2.out", overwrite: "auto" });
  });
}

function initCursor() {
  if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;
  const cursor = document.getElementById("cursor");
  gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 1 });
  const xTo = gsap.quickTo(cursor, "x", { duration: 0.2, ease: "power3.out" });
  const yTo = gsap.quickTo(cursor, "y", { duration: 0.2, ease: "power3.out" });
  window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });   // <-- dot FOLLOWS the mouse
  document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
  document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));
  const setScale = (s) => gsap.to(cursor, { scale: s, duration: 0.3, ease: "power3.out", overwrite: "auto" });
  scene.addEventListener("pointerenter", () => setScale(1.25));
  scene.addEventListener("pointerleave", () => setScale(1));
  document.querySelectorAll(".nav a, .corner").forEach((el) => {
    el.addEventListener("pointerenter", () => setScale(0.6));
    el.addEventListener("pointerleave", () => setScale(1));
  });
}

function initScroll() {
  ScrollTrigger.create({ trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.4,
    onUpdate: (self) => { ringRot = self.progress * 360 * TURNS; updateRing(); } });
}

function buildLabels() {
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  const lrx = radius + 245, lry = radius * Math.cos(TILT * DEG) + 160, n = CATEGORIES.length;
  labelsWrap.innerHTML = "";
  CATEGORIES.forEach((cat, i) => {
    const angle = -90 + (360 / n) * i, rad = angle * DEG;
    const x = cx + Math.cos(rad) * lrx, y = cy + Math.sin(rad) * lry;
    const el = document.createElement("div"); el.className = "label";
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.innerHTML = `<span class="ul">${cat.name}</span><sup>(${cat.count})</sup>`;
    labelsWrap.appendChild(el);
  });
}

function initLoader() {
  const overlay = document.getElementById("loadingScreen");
  if (!overlay) return;
  const minLoad = new Promise((res) => setTimeout(res, 1400));
  const imageLoad = Promise.allSettled(IMAGES.map((src) => new Promise((res) => {
    const im = new Image(); im.onload = res; im.onerror = res; im.src = src;
  })));
  Promise.all([minLoad, imageLoad]).then(async () => {
    introOffset = 0; computeGeometry(); updateRing();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    document.body.classList.add("page-ready");
    overlay.classList.add("is-hidden");
    revealUI();
    runIntro();
    gsap.timeline({ onComplete: () => overlay.remove() })
      .to(".loading-inner", { opacity: 0, y: -6, duration: 0.4, ease: "power2.in" })
      .to(overlay, { opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.1");
  });
}

function runIntro() {
  introPlaying = true; introOffset = -360; updateRing();
  gsap.to({ v: -360 }, { v: 0, duration: 1.6, ease: "power3.out",
    onUpdate() { introOffset = this.targets()[0].v; updateRing(); },
    onComplete() { introOffset = 0; introPlaying = false; updateRing(); } });
}

function revealUI() {
  const slideUi = [document.querySelector(".site-header"), ...document.querySelectorAll(".corner")];
  if (isMobile && mobilePreview) slideUi.push(mobilePreview);
  gsap.fromTo(slideUi.filter(Boolean), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 });
  if (!isMobile) {
    gsap.fromTo(center, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power3.out" });
    gsap.fromTo(".label", { opacity: 0 }, { opacity: 0.85, duration: 0.8, ease: "power2.out", stagger: 0.012, delay: 0.15 });
  }
}

function onResize() {
  computeGeometry(); setupItems(); updateRing();
  if (!isMobile) { buildLabels(); ScrollTrigger.refresh(); }
}

function init() {
  applyTheme();          // apply CSS colour tokens from config
  applyConfig();         // apply brand/hero/corners/lang from config
  initLoader();
  computeGeometry();
  buildGallery();        // <-- runs for BOTH desktop AND mobile (BUG 2 fix)
  setupItems();
  updateRing();
  gsap.set(gallery, { rotationX: TILT });
  if (isMobile) {
    initMobile();
  } else {
    buildLabels(); initParallax(); initScroll(); initCursor();
    scene.addEventListener("pointermove", onPointerMove);
    scene.addEventListener("pointerleave", () => setActive(null));
  }
  initPanels();          // wire up Info / Contact panels
  initLanguage();        // wire up EN / TR toggle
  initFilter();          // wire up Filter Projects button
  initGridView();        // wire up Grid view button
  requestAnimationFrame(onResize);
  setTimeout(onResize, 300);
  window.addEventListener("load", onResize);
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(onResize, 150); });
  window.matchMedia(MOBILE_MQ).addEventListener("change", () => location.reload());
}

/* ================================================================
   CONFIG APPLY — theme colours + DOM content from config.js
================================================================ */
function applyTheme() {
  const t = cfg.theme || {};
  if (t.bg)    document.documentElement.style.setProperty("--bg",    t.bg);
  if (t.ink)   document.documentElement.style.setProperty("--ink",   t.ink);
  if (t.muted) document.documentElement.style.setProperty("--muted", t.muted);
}

function applyConfig() {
  // Brand name
  const brandEl = document.querySelector(".brand");
  if (brandEl && cfg.brand) {
    brandEl.innerHTML = `${cfg.brand}<span class="brand-dot">${cfg.brandSymbol || "®"}</span>`;
  }
  // Apply language (updates all labelled elements)
  setLanguage(currentLang);
}

/* ================================================================
   LANGUAGE TOGGLE
================================================================ */
function t(key, lang) {
  /* Helper: resolve a dot-path key in the translations[lang] object,
     falling back to the matching cfg key if not found. */
  if (!lang || lang === "EN") return null;
  const tr = (cfg.translations || {})[lang] || {};
  return key.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), tr);
}

function setLanguage(lang) {
  currentLang = lang;
  try { localStorage.setItem("studio_lang", lang); } catch (_) {}

  // Update toggle button states
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === lang);
  });

  // Nav labels
  const navLinks = document.querySelectorAll(".nav a");
  navLinks.forEach((link, i) => {
    const navCfg = cfg.nav && cfg.nav[i];
    const trNav  = t("nav", lang);
    const label  = (trNav && trNav[i]) || (navCfg && navCfg.label) || link.textContent;
    link.textContent = label;
  });

  // Hero (desktop centre)
  const heroCfg   = cfg.hero || {};
  const heroEyebrow = t("hero.eyebrow", lang) || heroCfg.eyebrow || "";
  const heroTitle   = t("hero.title",   lang) || heroCfg.title   || ["We are ", "STUDIO."];
  const heroSub     = t("hero.subtitle",lang) || heroCfg.subtitle || "";
  const eyebrowEl = document.querySelector(".center-eyebrow");
  const titleEl   = document.querySelector(".center-title");
  const subEl     = document.querySelector(".center-sub");
  if (eyebrowEl) eyebrowEl.textContent = heroEyebrow;
  if (titleEl)   titleEl.innerHTML = `${heroTitle[0]}<em>${heroTitle[1]}</em>`;
  if (subEl)     subEl.textContent = heroSub;

  // Corners
  const cornersCfg = cfg.corners || {};
  const trLeft  = t("corners.left",  lang) || cornersCfg.left  || "Filter Projects +";
  const trRight = t("corners.right", lang) || cornersCfg.right || "Grid view +";
  const cLeft  = document.querySelector(".corner--left");
  const cRight = document.querySelector(".corner--right");
  if (cLeft)  cLeft.textContent  = trLeft;
  if (cRight) cRight.textContent = trRight;

  // Mobile view label
  const mpView = document.querySelector(".mp-view");
  if (mpView) {
    const label = t("mobileViewLabel", lang) || cfg.mobileViewLabel || "View project +";
    mpView.innerHTML = `${label}`;
  }

  // Re-render open panels in new language
  renderInfoPanel();
  renderContactPanel();
}

function initLanguage() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
  setLanguage(currentLang); // apply saved / default language on load
}

/* ================================================================
   SLIDE-IN PANELS (Info / Contact)
================================================================ */
function openPanelById(id, panelName) {
  if (openPanel) closePanels();
  const panel = document.getElementById(id);
  if (!panel) return;
  openPanel = panel;
  openPanelName = panelName || null;
  panel.classList.add("is-open");
  document.getElementById("panelBackdrop").classList.add("is-open");
  setNavActive(panelName);
}

function closePanels() {
  if (openPanel) { openPanel.classList.remove("is-open"); openPanel = null; openPanelName = null; }
  const bd = document.getElementById("panelBackdrop");
  if (bd) bd.classList.remove("is-open");
  setNavActive(null);
}

function renderInfoPanel() {
  const body = document.getElementById("infoPanelBody");
  if (!body) return;
  const base = cfg.info || {};
  const ov   = (cfg.translations && cfg.translations[currentLang] && cfg.translations[currentLang].info) || {};
  const info = Object.assign({}, base, ov, {
    description: ov.description || base.description || [],
    services:    ov.services    || base.services    || [],
    team:        base.team      || [],
    awards:      ov.awards      || base.awards      || [],
  });
  body.innerHTML = `
    <h2 class="panel-heading">${info.heading || "About"}</h2>
    <p class="panel-founded">${info.founded || ""}</p>

    <div class="info-section">
      <div class="info-label">Practice</div>
      ${(info.description).map((p) => `<p class="info-text">${p}</p>`).join("")}
      ${info.philosophy ? `<p class="info-philosophy">&#8220;${info.philosophy}&#8221;</p>` : ""}
    </div>

    ${info.services.length ? `
    <div class="info-section">
      <div class="info-label">Services</div>
      <div class="info-services">${info.services.map((s) => `<span class="info-service-tag">${s}</span>`).join("")}</div>
    </div>` : ""}

    ${info.team.length ? `
    <div class="info-section">
      <div class="info-label">Team</div>
      <div class="info-grid">
        ${info.team.map((m) => `
          <div class="info-team-member">
            <div class="info-team-name">${m.name}</div>
            <div class="info-team-role">${m.role}</div>
          </div>`).join("")}
      </div>
    </div>` : ""}

    ${info.awards.length ? `
    <div class="info-section">
      <div class="info-label">Recognition</div>
      ${info.awards.map((a) => `
        <div class="info-award">
          <span class="info-award-year">${a.year}</span>
          <span class="info-award-title">${a.title}</span>
        </div>`).join("")}
    </div>` : ""}
  `;
}

function renderContactPanel() {
  const body = document.getElementById("contactPanelBody");
  if (!body) return;
  const base    = cfg.contact || {};
  const ov      = (cfg.translations && cfg.translations[currentLang] && cfg.translations[currentLang].contact) || {};
  const contact = Object.assign({}, base, ov, { offices: base.offices || [], social: base.social || [] });
  body.innerHTML = `
    <h2 class="panel-heading">${contact.heading || "Contact"}</h2>
    <p class="contact-intro">${contact.intro || ""}</p>

    ${contact.offices.length ? `
    <div class="info-section">
      <div class="info-label">Offices</div>
      <div class="contact-offices">
        ${contact.offices.map((o) => `
          <div class="contact-office">
            <div class="contact-city">${o.city}</div>
            <p class="contact-address">${o.address || ""}</p>
            ${o.phone ? `<a class="contact-phone" href="tel:${o.phone.replace(/\s/g,"")}">${o.phone}</a>` : ""}
            ${o.email ? `<a class="contact-email" href="mailto:${o.email}">${o.email}</a>` : ""}
          </div>`).join("")}
      </div>
    </div>` : ""}

    ${(contact.newBusiness || contact.press) ? `
    <div class="info-section">
      <div class="info-label">Enquiries</div>
      ${contact.newBusiness ? `<div class="contact-link-row"><div class="contact-link-label">New Business</div><a class="contact-link" href="mailto:${contact.newBusiness}">${contact.newBusiness}</a></div>` : ""}
      ${contact.press       ? `<div class="contact-link-row"><div class="contact-link-label">Press</div><a class="contact-link" href="mailto:${contact.press}">${contact.press}</a></div>` : ""}
    </div>` : ""}

    ${contact.social.length ? `
    <div class="info-section">
      <div class="info-label">Follow</div>
      <div class="contact-socials">
        ${contact.social.map((s) => `<a class="contact-social" href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join("")}
      </div>
    </div>` : ""}
  `;
}

function initPanels() {
  // Render content now so it's ready when opened
  renderInfoPanel();
  renderContactPanel();

  // Nav link clicks
  document.querySelectorAll(".nav a[data-panel]").forEach((link) => {
    const panelName = link.dataset.panel;
    if (!panelName) return;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      if (panelName === "info")    { renderInfoPanel();    openPanelById("infoPanel",    "info");    }
      if (panelName === "contact") { renderContactPanel(); openPanelById("contactPanel", "contact"); }
    });
  });

  // Close buttons
  document.getElementById("infoPanelClose")   ?.addEventListener("click", closePanels);
  document.getElementById("contactPanelClose") ?.addEventListener("click", closePanels);
  document.getElementById("panelBackdrop")     ?.addEventListener("click", closePanels);

  // Escape key
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanels(); });
}

/* ================================================================
   NAV ACTIVE STATE MANAGEMENT
================================================================ */
function setNavActive(panelName) {
  document.querySelectorAll(".nav a").forEach((link, i) => {
    const navCfg = cfg.nav && cfg.nav[i];
    const panel  = navCfg ? navCfg.panel : null;
    // No panel open → Projects (index 0) is active; panel open → matching link is active
    const isActive = !panelName ? i === 0 : panel === panelName;
    link.classList.toggle("is-active", isActive);
  });
}

/* ================================================================
   FILTER PROJECTS
================================================================ */
function filteredItems() {
  if (activeFilters.size === 0) return items;
  return items.filter((c) => activeFilters.has(c.project.category));
}

function toggleFilter(catName) {
  if (activeFilters.has(catName)) activeFilters.delete(catName);
  else activeFilters.add(catName);
  updateRing();                         // re-draw ring with new opacities
  if (isGridView) buildGridItems();     // refresh grid if open
  buildFilterPanel();                   // re-render chips (new active states)
}

function updateFilterBadge() {
  const btn = document.querySelector(".corner--left");
  if (!btn) return;
  const count  = activeFilters.size;
  const trLeft = t("corners.left", currentLang) || (cfg.corners && cfg.corners.left) || "Filter Projects +";
  if (count > 0) {
    btn.innerHTML = `${trLeft.replace(" +", "")} <span class="filter-badge">${count}</span>`;
  } else {
    btn.textContent = trLeft;
  }
}

function buildFilterPanel() {
  const body = document.getElementById("filterPanelBody");
  if (!body) return;
  const cats  = cfg.categories || CATEGORIES;
  const count = activeFilters.size;
  body.innerHTML = `
    <div class="filter-header">
      <span class="filter-status">${count > 0 ? `${count} filter${count > 1 ? "s" : ""} active` : "Showing all categories"}</span>
      ${count > 0 ? `<button class="filter-clear" id="filterClearBtn">Clear all</button>` : ""}
    </div>
    <div class="filter-chips">
      ${cats.map((cat) => `
        <button class="filter-chip${activeFilters.has(cat.name) ? " is-active" : ""}"
                data-cat="${cat.name}" type="button">
          <span class="filter-chip-name">${cat.name}</span>
          <span class="filter-chip-count">${cat.count}</span>
        </button>`).join("")}
    </div>
  `;
  // Wire chips
  body.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => toggleFilter(chip.dataset.cat));
  });
  // Wire clear
  document.getElementById("filterClearBtn")?.addEventListener("click", () => {
    activeFilters.clear(); updateRing();
    if (isGridView) buildGridItems();
    buildFilterPanel();
    updateFilterBadge();
  });
  updateFilterBadge();
}

function initFilter() {
  buildFilterPanel();
  const btn = document.querySelector(".corner--left");
  if (btn) {
    btn.addEventListener("click", () => {
      buildFilterPanel();
      openPanelById("filterPanel", null); // filter panel doesn't change nav active
    });
  }
  document.getElementById("filterPanelClose")?.addEventListener("click", closePanels);
}

/* ================================================================
   GRID VIEW
================================================================ */
function buildGridItems() {
  const body = document.getElementById("gridBody");
  if (!body) return;
  const visible = filteredItems();
  // Update count display
  const countEl = document.getElementById("gridCount");
  if (countEl) countEl.textContent = visible.length;
  // Build grid
  body.innerHTML = visible.map((card, i) => `
    <div class="grid-item">
      <div class="grid-item-img">
        <img src="${card.img}" alt="${card.project.title}" loading="lazy" />
      </div>
      <div class="grid-item-meta">
        <span class="grid-item-cat">${card.project.category}</span>
        <span class="grid-item-num">${String(i + 1).padStart(2, "0")}</span>
      </div>
      <h3 class="grid-item-title">${card.project.title}</h3>
    </div>`).join("");
}

function openGridView() {
  isGridView = true;
  buildGridItems();
  document.getElementById("gridView").classList.add("is-open");
  document.body.classList.add("grid-open");
  const btn = document.querySelector(".corner--right");
  if (btn) btn.innerHTML = "Ring view &#8592;";
}

function closeGridView() {
  isGridView = false;
  document.getElementById("gridView").classList.remove("is-open");
  document.body.classList.remove("grid-open");
  const btn = document.querySelector(".corner--right");
  if (btn) {
    const label = t("corners.right", currentLang) || (cfg.corners && cfg.corners.right) || "Grid view +";
    btn.textContent = label;
  }
}

function initGridView() {
  const cornerRight = document.querySelector(".corner--right");
  if (cornerRight) {
    cornerRight.addEventListener("click", () => {
      if (isGridView) closeGridView(); else openGridView();
    });
  }
  document.getElementById("gridClose")?.addEventListener("click", closeGridView);
}

window.addEventListener("DOMContentLoaded", init);
