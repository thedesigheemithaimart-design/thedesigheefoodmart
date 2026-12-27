import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// EDIT THESE BEFORE DEPLOYING
const SUPABASE_URL = "https://uaqamsgaqoqmomxivqcc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AgvGOHcFmzp4FTerfm-dRw_nV8hyAgH";
const INSTA_ID = "thedesigheemithaimart"; 
const CONTACT_EMAIL = "thedesigheemithaimart@gmail.com";

const TAG_OPTIONS = ["Vegetarian", "Jain", "Gluten-Free", "Contains Nuts"];
const CATEGORIES = ["all", "sweets", "savouries", "dishes"];

const COPY = {
  en: {
    heroTitle: "Indian Sweets, Savouries & Catering in Munich",
    heroSub: "Freshly prepared mithai, snacks, and event dishes. Inquiry-based ordering—no cart or checkout.",
    ruleMin: "Min. 250g per item",
    ruleWedding: "Weddings: 72h+ advance notice",
    ruleArea: "Munich & surroundings",
    inqTitle: "Send Catering Inquiry",
    addBtn: "Add (min. 250g)",
    per250: "/ 250g",
    weddingWarn: "Wedding orders require at least 72 hours advance notice. Please select a later date or confirm availability directly.",
    minWarn: "Minimum order quantity per item is 250g.",
    catLabels: { all: "All", sweets: "Sweets", savouries: "Savouries", dishes: "Dishes" },
    allTags: "All Tags",
    placeholderImg: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220'%3E%3Crect width='100%25' height='100%25' fill='%23efe5d8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2366554b' font-family='sans-serif' font-size='16'%3EPhoto coming soon%3C/text%3E%3C/svg%3E"
  },
  de: {
    heroTitle: "Indische Süßigkeiten, Snacks & Catering in München",
    heroSub: "Frisch zubereitetes Mithai, herzhafte Snacks und Eventgerichte. Anfragebasiert – ohne Warenkorb.",
    ruleMin: "Mind. 250 g pro Artikel",
    ruleWedding: "Hochzeiten: mind. 72 Std. Vorlauf",
    ruleArea: "München & Umgebung",
    inqTitle: "Catering-Anfrage senden",
    addBtn: "Hinzufügen (mind. 250 g)",
    per250: "/ 250 g",
    weddingWarn: "Hochzeitsbestellungen benötigen mindestens 72 Stunden Vorlaufzeit. Bitte ein späteres Datum wählen oder direkt anfragen.",
    minWarn: "Die Mindestbestellmenge pro Artikel beträgt 250 g.",
    catLabels: { all: "Alle", sweets: "Süßwaren", savouries: "Snacks", dishes: "Gerichte" },
    allTags: "Alle Tags",
    placeholderImg: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220'%3E%3Crect width='100%25' height='100%25' fill='%23efe5d8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2366554b' font-family='sans-serif' font-size='16'%3EFoto folgt%3C/text%3E%3C/svg%3E"
  }
};

const FALLBACK_ITEMS = [
  {
    id: "demo-1", category: "sweets", name_en: "Kaju Katli", name_de: "Kaju Katli",
    description_en: "Cashew fudge.", description_de: "Cashew-Konfekt.",
    price_per_250g: 9.99, tags: ["Vegetarian", "Gluten-Free", "Contains Nuts"], image_url: ""
  },
  {
    id: "demo-2", category: "savouries", name_en: "Punjabi Samosa", name_de: "Punjabi Samosa",
    description_en: "Spiced potato & pea pastry.", description_de: "Gefüllte Teigtasche.",
    price_per_piece: 2.99, tags: ["Vegetarian"], image_url: ""
  }
];

let lang = "en";
let activeCategory = "all";
let activeTag = "all";
let items = [];

const supabase = (SUPABASE_URL.includes("YOUR-PROJECT-REF"))
  ? null
  : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function loadMenu() {
  if (!supabase) {
    items = FALLBACK_ITEMS;
    return;
  }
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("sort_order", { ascending: true });
  items = error || !data?.length ? FALLBACK_ITEMS : data;
}

function renderStaticCopy() {
  const c = COPY[lang];
  document.documentElement.lang = lang;
  document.getElementById("hero-title").textContent = c.heroTitle;
  document.getElementById("hero-sub").textContent = c.heroSub;
  document.getElementById("rule-min").textContent = c.ruleMin;
  document.getElementById("rule-wedding").textContent = c.ruleWedding;
  document.getElementById("rule-area").textContent = c.ruleArea;
  document.getElementById("inq-title").textContent = c.inqTitle;
  document.getElementById("btn-en").classList.toggle("active", lang === "en");
  document.getElementById("btn-de").classList.toggle("active", lang === "de");
}

function renderFilters() {
  const c = COPY[lang];
  const catEl = document.getElementById("category-filters");
  catEl.innerHTML = CATEGORIES.map(cat =>
    `<button class="chip ${activeCategory === cat ? "active" : ""}" data-cat="${cat}">${c.catLabels[cat]}</button>`
  ).join("");

  const tagEl = document.getElementById("tag-filters");
  const tagChips = [`<button class="chip ${activeTag === "all" ? "active" : ""}" data-tag="all">${c.allTags}</button>`]
    .concat(TAG_OPTIONS.map(t =>
      `<button class="chip ${activeTag === t ? "active" : ""}" data-tag="${t}">${t}</button>`
    ));
  tagEl.innerHTML = tagChips.join("");

  catEl.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    activeCategory = b.dataset.cat;
    renderFilters();
    renderMenu();
  }));
  tagEl.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    activeTag = b.dataset.tag;
    renderFilters();
    renderMenu();
  }));
}

function renderMenu() {
  const c = COPY[lang];
  const filtered = items.filter(it => {
    const catOk = activeCategory === "all" || it.category === activeCategory;
    const tagOk = activeTag === "all" || (it.tags || []).includes(activeTag);
    return catOk && tagOk;
  });

  const grid = document.getElementById("menu-grid");
  grid.innerHTML = filtered.map(it => {
    const name = lang === "de" ? it.name_de : it.name_en;
    const desc = lang === "de" ? it.description_de : it.description_en;
    const img = it.image_url || c.placeholderImg;
    const tagsHtml = (it.tags || []).map(t => `<span class="tag">${t}</span>`).join("");
    return `
      <article class="card">
        <img src="${img}" alt="${name}" />
        <div class="card-body">
          <div class="card-top">
            <strong>${name}</strong>
            <span class="price">€${Number(it.price_per_250g).toFixed(2)} ${c.per250}</span>
          </div>
          <p style="margin:0;color:var(--muted);font-size:0.9rem;">${desc || ""}</p>
          <div class="tags">${tagsHtml}</div>
          <button class="chip" style="margin-top:auto;" data-add="${name}">${c.addBtn}</button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const notes = document.getElementById("inq-notes");
      const minG = Math.max(250, Number(document.getElementById("inq-min-g").value) || 250);
      const line = `${btn.dataset.add} (${minG}g)`;
      notes.value = notes.value ? `${notes.value}, ${line}` : line;
      updateInquiryLinks();
    });
  });
}

function updateInquiryLinks() {
  const name = document.getElementById("inq-name").value.trim();
  const type = document.getElementById("inq-type").value;
  const dateStr = document.getElementById("inq-date").value;
  const minG = Number(document.getElementById("inq-min-g").value) || 250;
  const notes = document.getElementById("inq-notes").value.trim();
  const warnEl = document.getElementById("wedding-warning");

  const warnings = [];
  if (minG < 250) warnings.push(COPY[lang].minWarn);
  if (type === "wedding" && dateStr) {
    const hoursUntil = (new Date(`${dateStr}T00:00:00`).getTime() - Date.now()) / 36e5;
    if (hoursUntil < 72) warnings.push(COPY[lang].weddingWarn);
  }
  warnEl.hidden = warnings.length === 0;
  warnEl.textContent = warnings.join(" ");

  const message = [
    "The Desi Ghee Food Mart — Munich Inquiry",
    name ? `Name: ${name}` : null,
    `Type: ${type}`,
    dateStr ? `Date: ${dateStr}` : null,
    `Min/item: ${Math.max(250, minG)}g`,
    notes ? `Items: ${notes}` : null
  ].filter(Boolean).join("\n");

  const waClean = INSTA_ID.replace(/\D/g, "");
  document.getElementById("wa-link").href = waClean
    ? `https://wa.me/${waClean}?text=${encodeURIComponent(message)}`
    : "#inquiry";

  const subject = encodeURIComponent(`Catering Inquiry — ${name || "Munich Customer"}`);
  document.getElementById("mail-link").href =
    `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(message)}`;
}

document.getElementById("btn-en").addEventListener("click", () => { lang = "en"; renderStaticCopy(); renderFilters(); renderMenu(); updateInquiryLinks(); });
document.getElementById("btn-de").addEventListener("click", () => { lang = "de"; renderStaticCopy(); renderFilters(); renderMenu(); updateInquiryLinks(); });
["inq-name", "inq-type", "inq-date", "inq-min-g", "inq-notes"].forEach(id => {
  document.getElementById(id).addEventListener("input", updateInquiryLinks);
});

(async () => {
  await loadMenu();
  renderStaticCopy();
  renderFilters();
  renderMenu();
  updateInquiryLinks();
})();
