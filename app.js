// ============================================================================
// RULEBOOK COMPANION — MODULAR APPLICATION ENGINE
// Loads games from ./data/games.json + ./data/<game-id>.json
// ============================================================================

const UI_I18N = {
  sk: {
    tabWalkthrough: "Sprievodca 1. kolom",
    tabLearn: "Interaktívne učenie",
    tabBoard: "Mapa plánu",
    tabComponents: "Komponenty",
    tabPlay: "Počas hry & Pomôcky",
    tabRules: "Kompletné pravidlá",
    tabFaq: "FAQ & Výklady",
    libraryWord: "Knižnica",
    chipsLabel: "Časté dotazy:",
    zoom: "Zväčšiť",
    closeEsc: "Zavrieť (Esc)",
    doNow: "Urobte teraz na stole",
    tipLabel: "Pozor / Tip:",
    back: "← Späť",
    restart: "Reštartovať",
    doneBadge: "1. kolo dokončené",
    setupFigureTitle: "Inštruktážna schéma rozloženia (klikni pre zväčšenie)",
    visualCheatTitle: "Vizuálny ťahák priamo z pravidiel",
    visualCheatDesc: "Kliknutím na ľubovoľný obrázok ho otvoríš na celú obrazovku.",
    faqRefsLabel: "Obrázkové prílohy:",
    expandAll: "Rozbaliť všetko",
    collapseAll: "Zbaliť všetko",
    searchClear: "Zrušiť",
    duneTitle: "Dune: Imperium – Uprising",
    duneShortTitle: "Dune: Imperium – Uprising",
    duneSubtitle: "Paul Dennen · Dire Wolf Digital (2023)",
    duneSearchPlaceholder: "Hľadaj pravidlo, políčko, komponent alebo otázku (napr. Špióni, červ, Shield Wall, Síč Tabr, remíza)..."
  },
  cz: {
    tabWalkthrough: "Průvodce 1. kolem",
    tabLearn: "Interaktivní učení",
    tabBoard: "Mapa plánu",
    tabComponents: "Komponenty",
    tabPlay: "Během hry & Pomůcky",
    tabRules: "Kompletní pravidla",
    tabFaq: "FAQ & Výklady",
    libraryWord: "Knihovna",
    chipsLabel: "Časté dotazy:",
    zoom: "Zvětšit",
    closeEsc: "Zavřít (Esc)",
    doNow: "Udělejte nyní na stole",
    tipLabel: "Pozor / Tip:",
    back: "← Zpět",
    restart: "Restartovat",
    doneBadge: "1. kolo dokončeno",
    setupFigureTitle: "Instruktážní schéma přípravy (klikni pro zvětšení)",
    visualCheatTitle: "Vizuální tahák přímo z pravidel (CZ edice REXhry)",
    visualCheatDesc: "Kliknutím na libovolný obrázek ho otevřeš na celou obrazovku.",
    faqRefsLabel: "Obrázkové přílohy (CZ):",
    expandAll: "Rozbalit vše",
    collapseAll: "Sbalit vše",
    searchClear: "Zrušit",
    duneTitle: "Duna: Impérium – Povstání (CZ)",
    duneShortTitle: "Duna: Impérium – Povstání",
    duneSubtitle: "Paul Dennen · REXhry / Dire Wolf Digital (CZ edice)",
    duneSearchPlaceholder: "Hledej pravidlo, pole, komponentu nebo otázku (napr. Štítový val, Mistr meče, Přízeň, Síč Tabr, Rivalové)..."
  }
};

const CZ_TERM_MAP = [
  ["Dune: Imperium – Uprising", "Duna: Impérium – Povstání"],
  ["Shield Wallu", "Štítového valu"],
  ["Shield Wallom", "Štítovým valem"],
  ["Shield Wall", "Štítový val"],
  ["Maker Hooks", "Tvůrcovské háky"],
  ["Persuasion", "Přízeň"],
  ["Swordmastera", "Mistra meče"],
  ["Swordmasterovi", "Mistrovi meče"],
  ["Swordmaster", "Mistr meče"],
  ["High Council", "Nejvyšší rada"],
  ["Imperial Privilege", "Imperiální výsady"],
  ["Assembly Hall", "Sněmovní síň"],
  ["Gather Support", "Povolání záloh"],
  ["Accept Contract", "Přijetí smlouvy"],
  ["Dutiful Service", "Svědomitá služba"],
  ["Deliver Supplies", "Dodání zásob"],
  ["Heighliner", "Maxitrajler"],
  ["Spacing Guild", "Kosmická gilda"],
  ["Desert Tactics", "Pouštní taktika"],
  ["Fremkit", "Fremeta"],
  ["Espionage", "Špionáž"],
  ["Secrets", "Tajemství"],
  ["Shipping", "Přeprava"],
  ["Sietch Tabr", "Síč Tabr"],
  ["Spice Refinery", "Továrna na koření"],
  ["Imperial Basin", "Imperiální pánev"],
  ["Hagga Basin", "Pánev Hagga"],
  ["Deep Desert", "Hluboko v poušti"],
  ["Research Station", "Výzkumná stanice"],
  ["Arrakeen", "Arrakén"],
  ["Battle Icons", "Ikony bitvy"],
  ["Battle Icon", "Ikona bitvy"],
  ["Sandworms", "Píseční červi"],
  ["Sandworm", "Písečný červ"],
  ["Piesočné červy", "Píseční červi"],
  ["Piesočného červa", "Písečného červa"],
  ["Piesočný červ", "Písečný červ"],
  ["Špióni", "Špioni"],
  ["Špióna", "Špiona"],
  ["Špiónov", "Špionů"],
  ["Korenie", "Koření"],
  ["Korenia", "Koření"],
  ["Solari", "Soláry"],
  ["Scheme", "Pikle"],
  ["Rivali", "Rivalové"],
  ["Fáza 1", "Fáze 1"],
  ["Fáza 2", "Fáze 2"],
  ["Fáza 3", "Fáze 3"],
  ["Fáza 4", "Fáze 4"],
  ["Fáza 5", "Fáze 5"]
];

// ============================================================================
// APP STATE
// ============================================================================
let gamesLibrary = [];
let currentGame = null;
let currentLang = "cz";
try {
  const saved = localStorage.getItem("rulebook_app_lang");
  if (saved === "sk" || saved === "cz") currentLang = saved;
} catch (e) {}

let activeTab = "walkthrough";
let setupMode = "";
const setupCheckedByGame = {};
let activeZone = "";
let activeScenarioId = "";
let activeFaqCategory = "Všetko";
let activeCompCategory = "Všetko";
let activeCompModalSearch = "";
const quizAnswersByGame = {};
const wtStateByGame = {};

// Board Map State
let activeBoardSpaceId = "";
let activeBoardFilter = "all";

// Simulators State
const DIE_FACES = ["1", "2", "3", "energy", "attack", "heal"];
let simDice = [
  { face: "2", kept: false, green: false },
  { face: "2", kept: false, green: false },
  { face: "2", kept: false, green: false },
  { face: "energy", kept: false, green: false },
  { face: "attack", kept: false, green: false },
  { face: "heal", kept: false, green: false }
];
let simRollCount = 1;
let kotSimLocation = "outside";
let kotSimGreen = false;

const duneSim = {
  troops: 2,
  worms: 1,
  swords: 3,
  shieldWallUp: true,
  protectedLocation: false
};

// ============================================================================
// LIVE COMPANION TOOLS STATE (Dune House Hagal Rival + King of Tokyo Tracker)
// ============================================================================
const HOUSE_HAGAL_BASE_DECK = [
  { space: "Arrakeen", spaceCz: "Arrakén", combat: true, effect: "Naverbuj 1 vojaka (+ max. 2 z posádky do Konfliktu).", swords: 2 },
  { space: "Arrakeen", spaceCz: "Arrakén", combat: true, effect: "Naverbuj 1 vojaka (+ max. 2 z posádky do Konfliktu).", swords: 1 },
  { space: "Spice Refinery", spaceCz: "Továrna na koření", combat: true, effect: "+2 Solari (+ max. 2 z posádky do Konfliktu).", swords: 1 },
  { space: "Research Station", spaceCz: "Výzkumná stanice", combat: true, effect: "Naverbuj 2 vojakov (+ max. 2 z posádky do Konfliktu).", swords: 2 },
  { space: "Sietch Tabr", spaceCz: "Síč Tabr", combat: true, effect: "Získa Maker Hooks (ak nemá), naverbuj 1 vojaka, +1 Voda.", swords: 2 },
  { space: "Imperial Basin", spaceCz: "Imperiální pánev", combat: true, effect: "Maker: +1 Korenie + bonusové korenie (+ max. 2 z posádky).", swords: 1 },
  { space: "Hagga Basin", spaceCz: "Pánev Hagga", combat: true, effect: "Maker: bonusové korenie + s Maker Hooks 1 Červ (inak +2 Korenie).", swords: 2 },
  { space: "Deep Desert", spaceCz: "Hluboko v poušti", combat: true, effect: "Maker: bonusové korenie + s Maker Hooks 2 Červy (inak +4 Korenie).", swords: 3 },
  { space: "Sardaukar", spaceCz: "Sardaukar", combat: false, effect: "+1 Vplyv (Emperor), naverbuj 2 vojakov do posádky, +1 Intriga.", swords: 2 },
  { space: "Dutiful Service", spaceCz: "Svědomitá služba", combat: false, effect: "+1 Vplyv (Emperor), +2 Solari.", swords: 1 },
  { space: "Deliver Supplies / Heighliner", spaceCz: "Dodání zásob / Maxitrajler", combat: true, effect: "Konflikt I/II: Deliver Supplies (+1 Vplyv Guild, +1 Voda). Konflikt III: Heighliner (+1 Vplyv Guild, 4 vojaci do Konfliktu!).", swords: 3 },
  { space: "Espionage", spaceCz: "Špionáž", combat: false, effect: "+1 Vplyv (Bene Gesserit), umiestni 1 Špióna.", swords: 1 },
  { space: "Secrets", spaceCz: "Tajemství", combat: false, effect: "+1 Vplyv (Bene Gesserit), +1 Intriga (ukradne Intrigu pri 4+).", swords: 1 },
  { space: "Desert Tactics", spaceCz: "Pouštní taktika", combat: true, effect: "+1 Vplyv (Fremen), naverbuj 1 vojaka (+ max. 2 z posádky).", swords: 2 },
  { space: "Fremkit", spaceCz: "Fremeta", combat: true, effect: "+1 Vplyv (Fremen) + Signet Ring schopnosť Rivala.", swords: 2 },
  { space: "Accept Contract / Shipping", spaceCz: "Přijetí smlouvy / Přeprava", combat: false, effect: "<2 Vplyvu Guild: Accept Contract (+2 Solari). ≥2 Vplyvu Guild: Shipping (+3 Solari, +1 Vplyv priority).", swords: 1 },
  { space: "Gather Support", spaceCz: "Povolání záloh", combat: false, effect: "Naverbuj 2 vojakov do posádky (+1 Vplyv 2. priority pri 2+ Emperor).", swords: 1 },
  { space: "Assembly Hall", spaceCz: "Sněmovní síň", combat: false, effect: "+1 Intriga + Signet Ring schopnosť Rivala.", swords: 1 },
  { space: "Place Spy (Frakcia)", spaceCz: "Vyšli špiona (Frakce)", combat: false, placeSpy: true, effect: "Umiestni Špióna na 1. voľnú frakčnú pozorovateľňu podľa priority. POTOM OTOČ ĎALŠIU KARTU!", swords: 0 },
  { space: "Place Spy (Mesto / Púšť)", spaceCz: "Vyšli špiona (Město / Poušť)", combat: false, placeSpy: true, effect: "Umiestni Špióna na voľnú pozorovateľňu (ak má 3. Špióna → Scheme!). POTOM OTOČ ĎALŠIU KARTU!", swords: 0 },
  { space: "Reshuffle (len 2P)", spaceCz: "Zamíchat balíček (jen 2P)", only2P: true, reshuffle: true, effect: "Okamžite zamiešaj celý balíček House Hagal a otoč novú kartu!", swords: 0 }
];

const rivalToolState = {
  mode: "2p", // "1p" or "2p"
  brutalEscalation: false,
  deck: [],
  discard: [],
  lastDrawn: null,
  lastCombatFlip: null,
  rivals: [
    { name: "Rival 1", vp: 0, smValue: 8, hasSm: false, solari: 0, spice: 0, intrigue: 0, water: 1, spies: 0, log: "" },
    { name: "Rival 2", vp: 0, smValue: 9, hasSm: false, solari: 0, spice: 0, intrigue: 0, water: 1, spies: 0, log: "" }
  ]
};

const KOT_DEFAULT_MONSTERS = [
  { id: "gigazaur", name: "Gigazaur", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: true },
  { id: "cyberbunny", name: "Cyber Bunny", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: true },
  { id: "kraken", name: "Kraken", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: true },
  { id: "mekadragon", name: "Meka Dragon", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: true },
  { id: "alienoid", name: "Alienoid", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: false },
  { id: "theking", name: "The King", hp: 10, maxHp: 10, vp: 0, energy: 0, zone: "outside", active: false }
];

let kotTracker = loadKotTracker();
function loadKotTracker() {
  try {
    const saved = localStorage.getItem("rulebook_kot_tracker_v1");
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return JSON.parse(JSON.stringify(KOT_DEFAULT_MONSTERS));
}
function saveKotTracker() {
  try { localStorage.setItem("rulebook_kot_tracker_v1", JSON.stringify(kotTracker)); } catch (e) {}
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resetHagalDeck() {
  const cards = HOUSE_HAGAL_BASE_DECK.filter(c => !(rivalToolState.mode === "1p" && c.only2P));
  rivalToolState.deck = shuffleArray(cards);
  rivalToolState.discard = [];
}
resetHagalDeck();

// ============================================================================
// HELPERS
// ============================================================================
function t(key) {
  return (UI_I18N[currentLang] && UI_I18N[currentLang][key]) || UI_I18N.sk[key] || key;
}

function normalizeText(str) {
  return (str || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function localizeText(str) {
  if (!str || currentLang !== "cz" || !currentGame || currentGame.id !== "dune-imperium-uprising") return str || "";
  let out = str;
  for (const [src, dst] of CZ_TERM_MAP) {
    if (out.includes(src)) out = out.split(src).join(dst);
  }
  return out;
}

function highlightMatch(text, query) {
  const safe = escapeHtml(text);
  const qNorm = normalizeText(query).trim();
  if (!qNorm) return safe;
  const tokens = qNorm.split(/\s+/).filter(tok => tok.length >= 2);
  if (!tokens.length) return safe;
  return safe.split(/(\s+)/).map(w => {
    const wNorm = normalizeText(w);
    return tokens.some(tok => wNorm.includes(tok)) ? `<mark class="search-hl">${w}</mark>` : w;
  }).join("");
}

function getImageObj(imgKey) {
  if (!currentGame) return null;
  if (currentLang === "cz" && currentGame.imagesCz && currentGame.imagesCz[imgKey]) {
    return currentGame.imagesCz[imgKey];
  }
  return (currentGame.imagesEn && currentGame.imagesEn[imgKey]) || null;
}

function getSetupSet() {
  if (!setupCheckedByGame[currentGame.id]) setupCheckedByGame[currentGame.id] = new Set();
  return setupCheckedByGame[currentGame.id];
}

function getQuizMap() {
  if (!quizAnswersByGame[currentGame.id]) quizAnswersByGame[currentGame.id] = {};
  return quizAnswersByGame[currentGame.id];
}

// ============================================================================
// THEME & LANGUAGE
// ============================================================================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) btn.textContent = theme === "dark" ? "☀" : "☾";
  try { localStorage.setItem("rulebook_app_theme", theme); } catch (e) {}
}

(function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem("rulebook_app_theme"); } catch (e) {}
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
})();

document.getElementById("themeToggleBtn").addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(cur === "dark" ? "light" : "dark");
});

function setLang(lang) {
  currentLang = lang;
  try { localStorage.setItem("rulebook_app_lang", lang); } catch (e) {}
  initAll();
}

function syncLanguageUI() {
  document.getElementById("langBtnSk").dataset.active = currentLang === "sk" ? "true" : "false";
  document.getElementById("langBtnCz").dataset.active = currentLang === "cz" ? "true" : "false";
  const setTabText = (id, text, badgeId = null) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const svg = btn.querySelector("svg");
    const badge = badgeId ? btn.querySelector(`#${badgeId}`) : null;
    btn.innerHTML = "";
    if (svg) btn.appendChild(svg);
    btn.appendChild(document.createTextNode(" " + text + (badge ? " " : "")));
    if (badge) btn.appendChild(badge);
  };
  setTabText("tab-walkthrough", t("tabWalkthrough"));
  setTabText("tab-learn", t("tabLearn"));
  setTabText("tab-board", t("tabBoard"));
  setTabText("tab-components", t("tabComponents"), "compCountBadge");
  setTabText("tab-play", t("tabPlay"));
  setTabText("tab-rules", t("tabRules"));
  setTabText("tab-faq", t("tabFaq"), "faqCountBadge");
  const libLabel = document.getElementById("libraryBtnLabel");
  if (libLabel) libLabel.innerHTML = `${escapeHtml(t("libraryWord"))} (<span id="libraryCountSpan">${gamesLibrary.length}</span>)`;
  document.getElementById("expandAllRulesBtn").textContent = t("expandAll");
  document.getElementById("collapseAllRulesBtn").textContent = t("collapseAll");
  document.getElementById("closeLightboxBtn").textContent = t("closeEsc");
  document.getElementById("clearSearchBtn").textContent = t("searchClear");
}

document.getElementById("langBtnSk").addEventListener("click", () => setLang("sk"));
document.getElementById("langBtnCz").addEventListener("click", () => setLang("cz"));

// ============================================================================
// GAME SELECTION & TABS
// ============================================================================
function selectGame(gameId) {
  const found = gamesLibrary.find(g => g.id === gameId);
  if (!found) return;
  currentGame = found;
  document.documentElement.setAttribute("data-skin", currentGame.skin || "dune");
  setupMode = (currentGame.setupModes && currentGame.setupModes[0]) ? currentGame.setupModes[0].id : "default";
  activeZone = Object.keys(currentGame.zones || {})[0] || "";
  activeScenarioId = (currentGame.scenarios && currentGame.scenarios[0]) ? currentGame.scenarios[0].id : "";
  activeFaqCategory = "Všetko";
  activeCompCategory = "Všetko";
  activeBoardFilter = "all";
  activeBoardSpaceId = (currentGame.boardMap && currentGame.boardMap.spaces && currentGame.boardMap.spaces[0]) ? currentGame.boardMap.spaces[0].id : "";

  // Hide Board Map tab for games without a boardMap
  const hasBoard = Boolean(currentGame.boardMap && currentGame.boardMap.spaces && currentGame.boardMap.spaces.length);
  document.getElementById("tab-board").classList.toggle("hidden", !hasBoard);
  if (!hasBoard && activeTab === "board") switchTab("walkthrough");

  searchInput.value = "";
  searchPanel.classList.add("hidden");
  clearSearchBtn.classList.add("hidden");
  searchKbdHint.classList.remove("hidden");
  document.getElementById("faqFilterInput").value = "";
  document.getElementById("compFilterInput").value = "";
  initAll();
}

function switchTab(tabName) {
  activeTab = tabName;
  ["walkthrough", "learn", "board", "components", "play", "rules", "faq"].forEach(tab => {
    const btn = document.getElementById(`tab-${tab}`);
    const panel = document.getElementById(`panel-${tab}`);
    if (btn) btn.setAttribute("aria-selected", tab === tabName ? "true" : "false");
    if (panel) panel.classList.toggle("hidden", tab !== tabName);
  });
}

document.querySelectorAll("[data-tab]").forEach(btn => {
  btn.addEventListener("click", () => {
    switchTab(btn.dataset.tab);
    if (btn.dataset.tab === "components") renderComponentsGallery();
    if (btn.dataset.tab === "board") renderBoardMap();
  });
});

// ============================================================================
// HEADER, LIGHTBOX & FIGURES
// ============================================================================
function renderHeaderAndSwitcher() {
  const isDune = currentGame.id === "dune-imperium-uprising";
  document.getElementById("gameTitleHeader").textContent = isDune ? t("duneTitle") : currentGame.title;
  document.getElementById("gameMetaBadge").textContent = currentGame.meta;
  document.getElementById("gameSubtitleHeader").textContent = `${isDune ? t("duneSubtitle") : currentGame.subtitle} · ${currentLang === "cz" ? "Interaktivní průvodce pravidly & FAQ" : "Interaktívny sprievodca pravidlami & FAQ"}`;
  document.getElementById("globalSearchInput").placeholder = isDune ? t("duneSearchPlaceholder") : (currentGame.searchPlaceholder || "Hľadaj...");

  const switcher = document.getElementById("fastGameSwitcher");
  switcher.innerHTML = `
    <span class="text-[var(--muted-foreground)] shrink-0 mr-1">Hra:</span>
    ${gamesLibrary.map(g => `
      <button type="button" data-fast-game="${escapeHtml(g.id)}" data-active="${g.id === currentGame.id}" class="game-switch-btn shrink-0 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] font-medium transition cursor-pointer whitespace-nowrap">
        ${escapeHtml(g.id === "dune-imperium-uprising" ? t("duneShortTitle") : (g.shortTitle || g.title))}
      </button>
    `).join("")}
  `;
  switcher.querySelectorAll("[data-fast-game]").forEach(btn => {
    btn.addEventListener("click", () => selectGame(btn.dataset.fastGame));
  });

  const chipsBar = document.getElementById("quickChipsBar");
  const chips = currentGame.quickChips || [];
  chipsBar.innerHTML = `
    <span class="text-[var(--muted-foreground)] shrink-0 mr-1">${escapeHtml(t("chipsLabel"))}</span>
    ${chips.map(c => `
      <button type="button" data-quick-search="${escapeHtml(c.query)}" class="shrink-0 px-2.5 py-1 rounded-full bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer">
        ${escapeHtml(localizeText(c.label))}
      </button>
    `).join("")}
  `;
  chipsBar.querySelectorAll("[data-quick-search]").forEach(btn => {
    btn.addEventListener("click", () => {
      searchInput.value = btn.dataset.quickSearch;
      runGlobalSearch(searchInput.value);
      searchInput.focus();
    });
  });
}

function openLightbox(imgKey) {
  const img = getImageObj(imgKey);
  if (!img) return;
  document.getElementById("lightboxTitle").textContent = img.title;
  document.getElementById("lightboxCaption").textContent = img.caption;
  const el = document.getElementById("lightboxImg");
  el.src = img.src;
  el.alt = img.title;
  document.getElementById("imageLightbox").classList.remove("hidden");
}

function closeLightbox() {
  document.getElementById("imageLightbox").classList.add("hidden");
}

document.getElementById("closeLightboxBtn").addEventListener("click", closeLightbox);
document.getElementById("imageLightbox").addEventListener("click", e => {
  if (e.target.id === "imageLightbox") closeLightbox();
});

function figureCardHtml(imgKey, compact = false) {
  const img = getImageObj(imgKey);
  if (!img) return "";
  return `
    <button type="button" data-zoom-img="${escapeHtml(imgKey)}" class="group w-full text-left rounded-xl overflow-hidden bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer flex flex-col">
      <div class="relative overflow-hidden bg-[var(--secondary)]/40 flex items-center justify-center ${compact ? 'h-36' : 'max-h-72'}">
        <img src="${img.src}" alt="${escapeHtml(img.title)}" loading="lazy" class="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]" />
        <span class="absolute bottom-2 right-2 text-xs px-2 py-0.5 rounded-md bg-black/75 text-white">${escapeHtml(t("zoom"))}</span>
      </div>
      <div class="px-3 py-2 border-t border-[var(--card-border)] space-y-0.5">
        <div class="text-xs font-semibold truncate">${escapeHtml(img.title)}</div>
        <div class="text-xs text-[var(--muted-foreground)] line-clamp-1">${escapeHtml(img.caption)}</div>
      </div>
    </button>
  `;
}

function bindZoomButtons(root = document) {
  root.querySelectorAll("[data-zoom-img]").forEach(btn => {
    if (btn.dataset.zoomBound) return;
    btn.dataset.zoomBound = "1";
    btn.addEventListener("click", () => openLightbox(btn.dataset.zoomImg));
  });
}

// ============================================================================
// INLINE GLOSSARY / COMPONENT & RULE POPUP ENGINE
// ============================================================================
let glossaryById = new Map();
let glossaryTermToId = new Map();
let glossaryRegex = null;

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function openDirectLightbox(src, title, caption = "") {
  if (!src) return;
  document.getElementById("lightboxTitle").textContent = title || "";
  document.getElementById("lightboxCaption").textContent = caption || "";
  const el = document.getElementById("lightboxImg");
  el.src = src;
  el.alt = title || "";
  document.getElementById("imageLightbox").classList.remove("hidden");
}

function buildGlossaryIndex() {
  glossaryById = new Map();
  glossaryTermToId = new Map();
  if (!currentGame) { glossaryRegex = null; return; }

  const register = (entry) => {
    if (!entry || !entry.id) return;
    if (!glossaryById.has(entry.id)) glossaryById.set(entry.id, entry);
    (entry.terms || []).forEach(term => {
      const clean = String(term || "").trim();
      if (clean.length < 3) return;
      const key = clean.toLowerCase();
      if (!glossaryTermToId.has(key)) glossaryTermToId.set(key, entry.id);
    });
  };

  // 1. Hand-crafted per-game glossary entries (highest priority)
  (currentGame.glossary || []).forEach(register);

  // 2. Auto-register all Board Map spaces (e.g. 22 spaces in Dune: Imperium – Uprising)
  if (currentGame.boardMap && Array.isArray(currentGame.boardMap.spaces)) {
    currentGame.boardMap.spaces.forEach(s => {
      const gid = `space:${s.id}`;
      const terms = [s.name, s.nameCz].filter(Boolean);
      register({
        id: gid,
        title: (currentLang === "cz" && s.nameCz) ? s.nameCz : s.name,
        en: s.name,
        cz: s.nameCz || "",
        type: s.combat ? "Bojové pole plánu ⚔" : "Pole herného plánu",
        ref: s.group || "Herný plán",
        terms,
        summary: `Náklad: ${s.cost || "Zadarmo"}${s.req ? ` · Podmienka: ${s.req}` : ""}\nEfekt: ${s.effect}`,
        img: `./assets/${currentGame.id}/spaces_en/${s.id}.webp`,
        imgCz: `./assets/${currentGame.id}/spaces_cz/${s.id}.webp`,
        spaceId: s.id
      });
    });
  }

  // 3. Compile longest-first Unicode-boundary regex
  const allTerms = Array.from(glossaryTermToId.keys()).sort((a, b) => b.length - a.length);
  if (!allTerms.length) { glossaryRegex = null; return; }
  const pattern = allTerms.map(escapeRegex).join("|");
  glossaryRegex = new RegExp(`(?<![\\p{L}\\p{N}_])(${pattern})(?![\\p{L}\\p{N}_])`, "giu");
}

function linkifyTextSegment(escapedText) {
  if (!glossaryRegex || !escapedText) return escapedText;
  return escapedText.replace(glossaryRegex, (match) => {
    const gid = glossaryTermToId.get(match.toLowerCase());
    if (!gid) return match;
    const entry = glossaryById.get(gid);
    const tipTitle = entry && entry.en && entry.en.toLowerCase() !== entry.title.toLowerCase()
      ? `${entry.title} (EN: ${entry.en})`
      : (entry ? entry.title : match);
    return `<button type="button" class="glossary-link" data-glossary-id="${escapeHtml(gid)}" title="${escapeHtml(tipTitle)}">${match}</button>`;
  });
}

function linkifyGlossary(text, isHtml = false) {
  if (!text) return "";
  if (!glossaryRegex) return isHtml ? String(text) : escapeHtml(text);
  if (!isHtml) {
    return linkifyTextSegment(escapeHtml(text));
  }
  const parts = String(text).split(/(<[^>]+>)/g);
  let skipDepth = 0;
  return parts.map(part => {
    if (part.startsWith("<")) {
      if (/^<(button|a|mark|code)\b/i.test(part)) skipDepth++;
      else if (/^<\/(button|a|mark|code)>/i.test(part)) skipDepth = Math.max(0, skipDepth - 1);
      return part;
    }
    return skipDepth > 0 ? part : linkifyTextSegment(part);
  }).join("");
}

function closeGlossaryModal() {
  const m = document.getElementById("glossaryModal");
  if (m) m.classList.add("hidden");
}

function openGlossaryModal(gid) {
  const entry = glossaryById.get(gid);
  if (!entry) return;
  const modal = document.getElementById("glossaryModal");
  if (!modal) return;

  document.getElementById("glossModalType").textContent = entry.type || "Pravidlo / Komponent";
  const refEl = document.getElementById("glossModalRef");
  refEl.textContent = entry.ref || "";
  refEl.classList.toggle("hidden", !entry.ref);

  document.getElementById("glossModalTitle").textContent = localizeText(entry.title);

  const enEl = document.getElementById("glossModalEn");
  const langParts = [];
  if (entry.en) langParts.push(`EN: ${entry.en}`);
  if (entry.cz && entry.cz !== entry.title) langParts.push(`CZ: ${entry.cz}`);
  if (langParts.length) {
    enEl.textContent = langParts.join("  ·  ");
    enEl.classList.remove("hidden");
  } else {
    enEl.classList.add("hidden");
  }

  // Media preview: 1) Exact cutout (entry.img / imgCz) -> 2) Component thumbnail -> 3) Diagram
  const mediaEl = document.getElementById("glossModalMedia");
  const compObj = entry.compId ? (currentGame.components || []).find(c => c.id === entry.compId) : null;
  const imgObj = entry.imgKey ? getImageObj(entry.imgKey) : null;
  const exactImg = (currentLang === "cz" && entry.imgCz) ? entry.imgCz : entry.img;
  if (exactImg) {
    const label = entry.en ? `${localizeText(entry.title)} (EN: ${entry.en})` : localizeText(entry.title);
    mediaEl.innerHTML = `
      <button type="button" id="glossExactZoomBtn" class="group relative w-full rounded-xl overflow-hidden bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer flex items-center justify-center p-2.5 min-h-[120px] max-h-52">
        <img src="${escapeHtml(exactImg)}" alt="${escapeHtml(label)}" class="max-h-44 max-w-full object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.03]" />
        <span class="absolute bottom-2 right-2 text-[11px] px-2 py-0.5 rounded-md bg-black/75 text-white">${escapeHtml(t("zoom"))}</span>
      </button>
    `;
    mediaEl.querySelector("#glossExactZoomBtn").addEventListener("click", () => openDirectLightbox(exactImg, label, `${entry.type || ""}${entry.ref ? ` · ${entry.ref}` : ""}`));
    mediaEl.classList.remove("hidden");
  } else if (compObj && compObj.img) {
    mediaEl.innerHTML = `
      <div class="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--secondary)] border border-[var(--border)]">
        <img src="${escapeHtml(compObj.img)}" alt="${escapeHtml(compObj.name)}" class="w-20 h-16 object-contain rounded-lg bg-[var(--background)] p-1 shrink-0" />
        <div class="min-w-0 text-xs space-y-0.5">
          <div class="font-bold truncate">${escapeHtml((currentLang === "cz" && compObj.nameCz) ? compObj.nameCz : compObj.name)}</div>
          <div class="text-[var(--muted-foreground)]">Množstvo: ${escapeHtml(compObj.qty)}</div>
          <div class="text-[var(--muted-foreground)] line-clamp-2">${escapeHtml(localizeText(compObj.setup))}</div>
        </div>
      </div>
    `;
    mediaEl.classList.remove("hidden");
  } else if (imgObj) {
    mediaEl.innerHTML = figureCardHtml(entry.imgKey, true);
    bindZoomButtons(mediaEl);
    mediaEl.classList.remove("hidden");
  } else {
    mediaEl.innerHTML = "";
    mediaEl.classList.add("hidden");
  }

  document.getElementById("glossModalSummary").textContent = localizeText(entry.summary || "");
  document.getElementById("glossModalExtra").classList.add("hidden");

  // Action buttons
  const actions = [];
  if (entry.spaceId && currentGame.boardMap) {
    actions.push(`<button type="button" data-gloss-jump="board:${escapeHtml(entry.spaceId)}" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Zobraziť na Mape plánu →</button>`);
  }
  if (compObj) {
    actions.push(`<button type="button" data-gloss-jump="comp:${escapeHtml(compObj.id)}" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Detail komponentu →</button>`);
  }
  if (entry.chapterId) {
    actions.push(`<button type="button" data-gloss-jump="chapter:${escapeHtml(entry.chapterId)}" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Otvoriť v Pravidlách →</button>`);
  }
  const actBox = document.getElementById("glossModalActions");
  actBox.innerHTML = actions.join("");
  actBox.querySelectorAll("[data-gloss-jump]").forEach(btn => {
    btn.addEventListener("click", () => {
      const [kind, target] = btn.dataset.glossJump.split(":");
      closeGlossaryModal();
      if (kind === "board") {
        activeBoardSpaceId = target;
        activeBoardFilter = "all";
        switchTab("board");
        renderBoardMap();
      } else if (kind === "comp") {
        openComponentModal(target);
      } else if (kind === "chapter") {
        switchTab("rules");
        setTimeout(() => {
          const el = document.getElementById(target);
          if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" }); }
        }, 40);
      }
    });
  });

  modal.classList.remove("hidden");
}

document.getElementById("closeGlossaryBtn").addEventListener("click", closeGlossaryModal);
document.getElementById("glossaryModal").addEventListener("click", e => {
  if (e.target.id === "glossaryModal") closeGlossaryModal();
});
document.addEventListener("click", e => {
  const link = e.target.closest(".glossary-link");
  if (!link) return;
  e.preventDefault();
  e.stopPropagation();
  openGlossaryModal(link.dataset.glossaryId);
});

// ============================================================================
// TAB 0: ROUND 1 WALKTHROUGH
// ============================================================================
function getWtState() {
  const wt = currentGame.walkthrough;
  if (!wt) return null;
  if (!wtStateByGame[currentGame.id]) {
    wtStateByGame[currentGame.id] = { current: wt.startNode, history: [] };
  }
  return wtStateByGame[currentGame.id];
}

let activeWalkthroughAnimator = null;
let activeSimulationPlayer = null;
let wtFullTourMode = false;
let wtSim2RoundMode = false;
let cachedDune2RoundSim = null;

function openDirectLightbox(src, title, caption) {
  document.getElementById("lightboxTitle").textContent = title || "";
  document.getElementById("lightboxCaption").textContent = caption || "";
  const el = document.getElementById("lightboxImg");
  el.src = src;
  el.alt = title || "";
  document.getElementById("imageLightbox").classList.remove("hidden");
}

function renderWalkthrough() {
  if (activeWalkthroughAnimator) {
    activeWalkthroughAnimator.destroy();
    activeWalkthroughAnimator = null;
  }
  if (activeSimulationPlayer) {
    activeSimulationPlayer.destroy();
    activeSimulationPlayer = null;
  }
  const root = document.getElementById("walkthroughRoot");
  const wt = currentGame.walkthrough;
  if (!wt) {
    root.innerHTML = `<div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 text-sm text-[var(--muted-foreground)]">Pre túto hru zatiaľ nie je definovaný sprievodca 1. kolom.</div>`;
    return;
  }

  const hasFullTour = Boolean(wt.fullRoundAnimation && window.TutorialAnimator && currentGame.boardMap);
  const hasSim2Round = Boolean(currentGame.id === "dune-imperium-uprising" && window.SimulationPlayer && window.TutorialAnimator);
  if (!hasFullTour) wtFullTourMode = false;
  if (!hasSim2Round) wtSim2RoundMode = false;

  const st = getWtState();
  const node = wt.nodes[st.current] || wt.nodes[wt.startNode];
  const pct = Math.min(100, Math.round((node.phase / wt.totalPhases) * 100));
  const hasImg = node.image && getImageObj(node.image);
  const hasAnim = Boolean(node.animation && window.TutorialAnimator && currentGame.boardMap);
  const hasVisual = hasAnim || hasImg;
  const inSubMode = wtFullTourMode || wtSim2RoundMode;

  root.innerHTML = `
    <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Hraj a uč sa zároveň · Interaktívny postup</div>
          <h2 class="text-base sm:text-lg font-bold">${escapeHtml(localizeText(wt.title))}</h2>
          <p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(localizeText(wt.subtitle))}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          ${hasSim2Round ? `<button id="wtSim2RoundBtn" type="button" class="text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${wtSim2RoundMode ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/45 hover:bg-[var(--success)] hover:text-black'}">${wtSim2RoundMode ? '← Späť na sprievodcu' : '🎲 Simulácia 2 kôl (2P + Rival)'}</button>` : ""}
          ${hasFullTour ? `<button id="wtFullTourBtn" type="button" class="text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${wtFullTourMode ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/40 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]'}">${wtFullTourMode ? '← Späť na kroky' : '▶ Celé 1. kolo (Animácia)'}</button>` : ""}
          ${!inSubMode && st.history.length > 0 ? `<button id="wtBackBtn" type="button" class="text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer">${escapeHtml(t("back"))}</button>` : ""}
          ${!inSubMode ? `<button id="wtRestartBtn" type="button" class="text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer">${escapeHtml(t("restart"))}</button>` : ""}
        </div>
      </div>
      ${!inSubMode ? `
      <div class="flex items-center gap-3">
        <div class="flex-1 h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
          <div class="h-full bg-[var(--primary)] transition-all duration-300" style="width: ${pct}%"></div>
        </div>
        <span class="text-xs font-mono text-[var(--muted-foreground)] shrink-0">Fáza ${node.phase} / ${wt.totalPhases} · Krok ${st.history.length + 1}</span>
      </div>
      ` : ""}
    </div>

    ${wtSim2RoundMode ? `
      <div id="wtSim2RoundRoot" class="space-y-4">
        <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-6 text-center text-sm text-[var(--muted-foreground)]">Načítavam simuláciu 2 kôl (2 hráči + 1 Rival)…</div>
      </div>
    ` : (wtFullTourMode ? `
      <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3 fade-slide">
        <div id="wtFullTourAnimatorRoot"></div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)] pt-1">
          <span>Tip: Použi tlačidlo <strong>⏭</strong> na krokovanie po jednom ťahu, <strong>🔍</strong> na priblíženie alebo <strong>0.65×</strong> na spomalenie.</span>
          <button id="wtBackToStepsBtn" type="button" class="font-semibold text-[var(--primary)] hover:underline cursor-pointer">Prejsť na interaktívny krokový sprievodca →</button>
        </div>
      </div>
    ` : `
    <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-4 fade-slide">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
        <div class="space-y-1">
          <span class="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)]">${escapeHtml(localizeText(node.badge))}</span>
          <h3 class="text-base sm:text-xl font-bold">${escapeHtml(localizeText(node.title))}</h3>
        </div>
        ${node.isEnd ? `<span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/40">${escapeHtml(t("doneBadge"))}</span>` : ""}
      </div>

      <div class="grid grid-cols-1 ${hasVisual ? 'md:grid-cols-12' : ''} gap-4 items-start">
        <div class="${hasVisual ? (hasAnim ? 'md:col-span-5' : 'md:col-span-7') : ''} space-y-3">
          <div class="rounded-lg bg-[var(--background)] border border-[var(--border)] p-3.5 space-y-1.5">
            <div class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">${escapeHtml(t("doNow"))}</div>
            <p class="text-sm text-[var(--foreground)] whitespace-pre-line leading-relaxed">${linkifyGlossary(localizeText(node.action))}</p>
          </div>
          ${node.tip ? `<div class="rounded-lg bg-[var(--warning)]/10 border border-[var(--warning)]/35 p-3 text-xs sm:text-sm text-[var(--foreground)]"><strong>${escapeHtml(t("tipLabel"))}</strong> ${linkifyGlossary(localizeText(node.tip))}</div>` : ""}
        </div>
        ${hasVisual ? `
          <div class="${hasAnim ? 'md:col-span-7' : 'md:col-span-5'} space-y-3">
            ${hasAnim ? `<div id="wtAnimatorRoot"></div>` : ""}
            ${hasImg ? (hasAnim ? `<details class="rounded-lg bg-[var(--background)] border border-[var(--border)] p-2.5"><summary class="text-xs font-semibold text-[var(--muted-foreground)] cursor-pointer select-none">Zobraziť ilustráciu z pravidiel</summary><div class="mt-2">${figureCardHtml(node.image, false)}</div></details>` : figureCardHtml(node.image, false)) : ""}
          </div>
        ` : ""}
      </div>

      <div class="pt-2 border-t border-[var(--card-border)] space-y-2.5">
        ${node.question ? `<div class="text-sm font-bold">${escapeHtml(localizeText(node.question))}</div>` : ""}
        <div class="grid grid-cols-1 ${node.choices.length > 1 ? 'sm:grid-cols-2' : ''} gap-2.5">
          ${node.choices.map((ch, idx) => `
            <button type="button" data-wt-choice="${idx}" class="text-left p-3.5 rounded-xl border transition cursor-pointer space-y-0.5 ${ch.primary ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] hover:opacity-95' : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--secondary)]/60'}">
              <div class="text-sm font-bold">${escapeHtml(localizeText(ch.label))}</div>
              ${ch.sub ? `<div class="text-xs ${ch.primary ? 'opacity-90' : 'text-[var(--muted-foreground)]'}">${escapeHtml(localizeText(ch.sub))}</div>` : ""}
            </button>
          `).join("")}
        </div>
      </div>
    </div>
    `)}
  `;

  const sim2Btn = root.querySelector("#wtSim2RoundBtn");
  if (sim2Btn) {
    sim2Btn.addEventListener("click", () => {
      wtSim2RoundMode = !wtSim2RoundMode;
      if (wtSim2RoundMode) wtFullTourMode = false;
      renderWalkthrough();
    });
  }

  const fullTourBtn = root.querySelector("#wtFullTourBtn");
  if (fullTourBtn) {
    fullTourBtn.addEventListener("click", () => {
      wtFullTourMode = !wtFullTourMode;
      if (wtFullTourMode) wtSim2RoundMode = false;
      renderWalkthrough();
    });
  }

  if (wtSim2RoundMode) {
    const simRoot = root.querySelector("#wtSim2RoundRoot");
    const mountSim = (simData) => {
      if (!wtSim2RoundMode || !simRoot) return;
      activeSimulationPlayer = window.SimulationPlayer.mount(simRoot, {
        game: currentGame,
        lang: currentLang,
        simData,
        localizeFn: localizeText,
        openLightboxFn: openDirectLightbox
      });
    };
    if (cachedDune2RoundSim) {
      mountSim(cachedDune2RoundSim);
    } else {
      fetch("./data/dune-2round-simulation.json?v=2")
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((simData) => {
          cachedDune2RoundSim = simData;
          mountSim(simData);
        })
        .catch((err) => {
          if (simRoot) {
            simRoot.innerHTML = `<div class="rounded-xl bg-[var(--error)]/15 border border-[var(--error)] p-4 text-sm">Nepodarilo sa načítať simuláciu (${escapeHtml(err.message)}).</div>`;
          }
        });
    }
    return;
  }

  if (wtFullTourMode) {
    const tourRoot = root.querySelector("#wtFullTourAnimatorRoot");
    if (tourRoot) {
      activeWalkthroughAnimator = window.TutorialAnimator.mount(tourRoot, {
        game: currentGame,
        lang: currentLang,
        scene: wt.fullRoundAnimation,
        localizeFn: localizeText
      });
    }
    const backToSteps = root.querySelector("#wtBackToStepsBtn");
    if (backToSteps) {
      backToSteps.addEventListener("click", () => {
        wtFullTourMode = false;
        renderWalkthrough();
      });
    }
    return;
  }

  if (hasAnim) {
    const animRoot = root.querySelector("#wtAnimatorRoot");
    if (animRoot) {
      activeWalkthroughAnimator = window.TutorialAnimator.mount(animRoot, {
        game: currentGame,
        lang: currentLang,
        scene: node.animation,
        localizeFn: localizeText
      });
    }
  }

  bindZoomButtons(root);
  const backBtn = root.querySelector("#wtBackBtn");
  if (backBtn) backBtn.addEventListener("click", () => { if (st.history.length) { st.current = st.history.pop(); renderWalkthrough(); } });
  const restartBtn = root.querySelector("#wtRestartBtn");
  if (restartBtn) restartBtn.addEventListener("click", () => { st.current = wt.startNode; st.history = []; renderWalkthrough(); });
  root.querySelectorAll("[data-wt-choice]").forEach(btn => {
    btn.addEventListener("click", () => {
      const ch = node.choices[Number(btn.dataset.wtChoice)];
      if (ch.restart) { st.current = wt.startNode; st.history = []; renderWalkthrough(); }
      else if (ch.actionTab) { switchTab(ch.actionTab); }
      else if (ch.next && wt.nodes[ch.next]) { st.history.push(st.current); st.current = ch.next; renderWalkthrough(); }
    });
  });
}

// ============================================================================
// TAB 1: INTERACTIVE LEARNING (Goal, Setup, Simulator, Zones, Quiz)
// ============================================================================
function renderGoalBanner() {
  const g = currentGame.goal;
  document.getElementById("goalBanner").innerHTML = `
    ${currentGame.cover ? `<div class="mb-3 -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 h-28 sm:h-36 overflow-hidden rounded-t-xl border-b border-[var(--card-border)] relative"><img src="${escapeHtml(currentGame.cover)}" alt="${escapeHtml(currentGame.title)}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-[var(--card)] via-transparent to-transparent"></div></div>` : ""}
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="space-y-1">
        <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">${escapeHtml(g.eyebrow)}</div>
        <h2 class="text-lg font-bold">${escapeHtml(localizeText(g.title))}</h2>
        <p class="text-sm text-[var(--muted-foreground)]">${linkifyGlossary(localizeText(g.desc))}</p>
      </div>
      <div class="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
        ${g.badges.map((b, i) => `
          <div class="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)]">
            <span class="text-lg font-bold ${i === 0 ? 'text-[var(--warning)]' : 'text-[var(--error)]'}">${escapeHtml(b.value)}</span>
            <span class="text-xs leading-tight">${b.label}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderSetup() {
  const modes = currentGame.setupModes || [];
  const modeBtns = document.getElementById("setupModeButtons");
  modeBtns.innerHTML = modes.map(m => `
    <button type="button" data-setup-mode="${escapeHtml(m.id)}" data-active="${m.id === setupMode}" class="pill-btn text-xs font-medium px-2.5 py-1 rounded-md border border-transparent cursor-pointer transition">
      ${escapeHtml(localizeText(m.label))}
    </button>
  `).join("");
  modeBtns.querySelectorAll("[data-setup-mode]").forEach(b => {
    b.addEventListener("click", () => { setupMode = b.dataset.setupMode; renderSetup(); });
  });

  const checkedSet = getSetupSet();
  const steps = currentGame.setupSteps || [];
  const container = document.getElementById("setupChecklist");
  const compMap = currentGame.setupCompMap || {};
  const compsAll = currentGame.components || [];

  container.innerHTML = steps.map((step, idx) => {
    const checked = checkedSet.has(step.id);
    const detail = (step.modeDetails && step.modeDetails[setupMode]) ? step.modeDetails[setupMode] : step.detail;
    const cids = compMap[step.id] || [];
    const comps = compsAll.filter(c => cids.includes(c.id));
    return `
      <label class="flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${checked ? 'bg-[var(--secondary)]/80 border-[var(--success)]' : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]'}">
        <input type="checkbox" data-setup-id="${step.id}" ${checked ? "checked" : ""} class="mt-0.5 accent-[var(--success)] shrink-0 cursor-pointer" />
        <div class="space-y-0.5 min-w-0">
          <div class="text-xs sm:text-sm font-semibold ${checked ? 'line-through text-[var(--muted-foreground)]' : ''}">${idx + 1}. ${escapeHtml(localizeText(step.title))}</div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${linkifyGlossary(localizeText(detail))}</p>
          ${comps.length ? `<div class="flex flex-wrap gap-1.5 pt-1.5">${comps.map(c => {
            const cname = (currentLang === "cz" && c.nameCz) ? c.nameCz : c.name;
            return `<button type="button" data-inline-comp="${escapeHtml(c.id)}" class="inline-flex items-center gap-1.5 pr-2 pl-1 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition text-xs cursor-pointer"><img src="${escapeHtml(c.img)}" alt="" class="w-5 h-5 object-contain rounded-sm" /><span class="truncate max-w-[110px]">${escapeHtml(cname.split(" (")[0])}</span></button>`;
          }).join("")}</div>` : ""}
        </div>
      </label>
    `;
  }).join("");

  container.querySelectorAll("input[data-setup-id]").forEach(cb => {
    cb.addEventListener("change", () => {
      if (cb.checked) checkedSet.add(cb.dataset.setupId);
      else checkedSet.delete(cb.dataset.setupId);
      renderSetup();
    });
  });
  container.querySelectorAll("[data-inline-comp]").forEach(btn => {
    btn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openComponentModal(btn.dataset.inlineComp); });
  });

  const done = checkedSet.size;
  const total = steps.length || 1;
  document.getElementById("setupProgressBar").style.width = `${Math.round((done / total) * 100)}%`;
  document.getElementById("setupProgressLabel").textContent = `${done} / ${steps.length} hotovo`;
  const currentModeObj = modes.find(m => m.id === setupMode) || modes[0];
  document.getElementById("playerCountNotice").innerHTML = currentModeObj ? linkifyGlossary(localizeText(currentModeObj.notice), true) : "";
}

function renderSetupFigure() {
  const box = document.getElementById("setupFigureBox");
  const key = (currentGame.mediaMap || {}).setup;
  if (!key || !getImageObj(key)) { box.innerHTML = ""; return; }
  box.innerHTML = `
    <div class="space-y-1.5">
      <div class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">${escapeHtml(t("setupFigureTitle"))}</div>
      ${figureCardHtml(key, false)}
    </div>
  `;
  bindZoomButtons(box);
}

function dieFaceMarkup(face) {
  switch (face) {
    case "1":
    case "2":
    case "3": return `<div class="text-2xl font-black font-mono leading-none">${face}</div><div class="text-xs text-[var(--muted-foreground)] mt-1">Bod ★</div>`;
    case "energy": return `<div class="text-2xl leading-none text-[var(--success)] font-bold">⚡</div><div class="text-xs text-[var(--muted-foreground)] mt-1">Energia</div>`;
    case "attack": return `<div class="text-2xl leading-none text-[var(--error)] font-bold">🐾</div><div class="text-xs text-[var(--muted-foreground)] mt-1">Útok</div>`;
    case "heal": return `<div class="text-2xl leading-none text-[var(--warning)] font-bold">♥</div><div class="text-xs text-[var(--muted-foreground)] mt-1">Liečenie</div>`;
  }
}

const ccFireSim = { fp: 6, attCmd: 1, elev: 0, hind: 0, attRoll: 7, morale: 7, defCmd: 0, cover: 2, defRoll: 7, moving: false };

const NEM_NOISE_FACES = ["1", "1", "2", "2", "3", "3", "4", "4", "danger", "silence"];
const NEM_COMBAT_FACES = ["blank", "creeper", "adult", "hit1", "hit1", "hit2"];
const nemSim = { noiseFace: "2", combatFace: "hit1", slimed: false, melee: false, target: "adult" };

function renderSimulator(animate = false) {
  const box = document.getElementById("simulatorContainer");
  if (currentGame.simulatorType === "nem-noise-combat") {
    const effNoise = (nemSim.noiseFace === "silence" && nemSim.slimed) ? "danger" : nemSim.noiseFace;
    let noiseTitle = `Chodba #${effNoise}`;
    let noiseText = `Polož žetón Hluku do chodby #${effNoise} (alebo na pole Technických chodieb). Ak tam už žetón Hluku je → spúšťa sa ENCOUNTER!`;
    let noiseCls = "text-[var(--primary)]";
    if (effNoise === "danger") {
      noiseTitle = nemSim.noiseFace === "silence" ? "DANGER! (Sliz zmenil Ticho!)" : "DANGER (Nebezpečenstvo)!";
      noiseText = "Všetci votrelci mimo boja zo susedných miestností prídu k tebe. Ak tam žiadni nie sú, polož Hluk do KAŽDEJ prázdnej susednej chodby!";
      noiseCls = "text-[var(--error)]";
    } else if (effNoise === "silence") {
      noiseTitle = "TICHO (X)";
      noiseText = "Nič sa nedeje, nepokladáš žiadny žetón Hluku.";
      noiseCls = "text-[var(--success)]";
    }

    const tMap = { larva: "Larva", creeper: "Plazivec", adult: "Dospelý", breeder: "Ploditeľ", queen: "Kráľovná" };
    let hits = 0;
    let combatFaceLabel = "Prázdna (Minutie)";
    if (nemSim.combatFace === "creeper") {
      combatFaceLabel = "Zásah (Larva / Plazivec)";
      if (nemSim.target === "larva" || nemSim.target === "creeper") hits = 1;
    } else if (nemSim.combatFace === "adult") {
      combatFaceLabel = "Zásah (Larva / Plazivec / Dospelý)";
      if (["larva", "creeper", "adult"].includes(nemSim.target)) hits = 1;
    } else if (nemSim.combatFace === "hit1") {
      combatFaceLabel = "1 Zásah (každý votrelec)";
      hits = 1;
    } else if (nemSim.combatFace === "hit2") {
      combatFaceLabel = "2 Zásahy (každý votrelec)";
      hits = nemSim.melee ? 1 : 2;
    }

    let combatVerdict = "";
    let combatCls = "text-[var(--muted-foreground)]";
    if (hits > 0) {
      const cardCount = (nemSim.target === "breeder" || nemSim.target === "queen") ? "2 karty Útoku (sčítaj krv)" : (nemSim.target === "larva" ? "0 kariet — Larva okamžite zomiera!" : "1 kartu Útoku (porovnaj krv)");
      combatVerdict = `ZÁSAH! ${hits} zranenie pre cieľ (${tMap[nemSim.target]}). Kontrola smrti: ${cardCount}.${nemSim.melee && nemSim.combatFace === "hit2" ? " (V boji zblízka dáva 2× zásah iba 1 zranenie!)" : ""}`;
      combatCls = "text-[var(--success)]";
    } else {
      combatVerdict = nemSim.melee
        ? `MINUTIE v Boji zblízka! Tvoja postava okamžite utrpí 1 ŤAŽKÉ ZRANENIE (+ už si si vzal 1 Kontamináciu)!`
        : `MINUTIE! Zbraň spotrebovala 1 náboj, ${tMap[nemSim.target]} neutrpel žiadne zranenie.`;
      combatCls = "text-[var(--error)]";
    }

    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
        <div>
          <h2 class="text-base font-bold">2. Simulátor Kocky hluku (d10) &amp; Bojovej kocky (d6)</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Vyskúšaj si reálne pravdepodobnosti oboch kociek Nemesis, vplyv Slizu a rozdiel medzi Streľbou a Bojom zblízka.</p>
        </div>
        <div class="flex gap-2">
          <button id="nemRollNoiseBtn" type="button" class="text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Hoď Hluk (d10)</button>
          <button id="nemRollCombatBtn" type="button" class="text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--error)] text-white hover:opacity-90 cursor-pointer">Hoď Boj (d6)</button>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-sm">Kocka hluku (d10)</span>
            <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="nemSlimeCb" type="checkbox" ${nemSim.slimed ? "checked" : ""} class="accent-[var(--primary)]" /> Mám Sliz (Slime)</label>
          </div>
          <div class="p-3 rounded-lg bg-[var(--secondary)] border border-[var(--border)] space-y-1 ${animate ? 'die-animate' : ''}">
            <div class="text-base font-black ${noiseCls}">${escapeHtml(noiseTitle)}</div>
            <p class="text-xs leading-relaxed">${escapeHtml(noiseText)}</p>
          </div>
        </div>
        <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-bold text-sm">Bojová kocka (d6)</span>
            <div class="flex items-center gap-2">
              <select id="nemTargetSel" class="text-xs px-2 py-1 rounded bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">
                ${Object.entries(tMap).map(([k, v]) => `<option value="${k}" ${nemSim.target === k ? "selected" : ""}>${v}</option>`).join("")}
              </select>
              <label class="inline-flex items-center gap-1 cursor-pointer"><input id="nemMeleeCb" type="checkbox" ${nemSim.melee ? "checked" : ""} class="accent-[var(--error)]" /> Zblízka</label>
            </div>
          </div>
          <div class="p-3 rounded-lg bg-[var(--secondary)] border border-[var(--border)] space-y-1 ${animate ? 'die-animate' : ''}">
            <div class="text-xs font-mono text-[var(--muted-foreground)]">Padlo: <strong>${escapeHtml(combatFaceLabel)}</strong>${nemSim.melee ? " · (+1 Kontaminácia)" : " · (−1 Náboj)"}</div>
            <div class="text-xs sm:text-sm font-bold ${combatCls}">${escapeHtml(combatVerdict)}</div>
          </div>
        </div>
      </div>
    `;
    box.querySelector("#nemRollNoiseBtn").addEventListener("click", () => {
      nemSim.noiseFace = NEM_NOISE_FACES[Math.floor(Math.random() * NEM_NOISE_FACES.length)];
      renderSimulator(true);
    });
    box.querySelector("#nemRollCombatBtn").addEventListener("click", () => {
      nemSim.combatFace = NEM_COMBAT_FACES[Math.floor(Math.random() * NEM_COMBAT_FACES.length)];
      renderSimulator(true);
    });
    box.querySelector("#nemSlimeCb").addEventListener("change", e => { nemSim.slimed = e.target.checked; renderSimulator(false); });
    box.querySelector("#nemMeleeCb").addEventListener("change", e => { nemSim.melee = e.target.checked; renderSimulator(false); });
    box.querySelector("#nemTargetSel").addEventListener("change", e => { nemSim.target = e.target.value; renderSimulator(false); });
    return;
  }
  if (currentGame.simulatorType === "cc-fire") {
    const effFp = ccFireSim.fp + ccFireSim.attCmd + ccFireSim.elev - ccFireSim.hind;
    const attackTotal = effFp + ccFireSim.attRoll;
    const defenseTotal = ccFireSim.morale + ccFireSim.defCmd + ccFireSim.cover + ccFireSim.defRoll;
    let verdict = "Bez efektu (Attack < Defense)";
    let verdictCls = "text-[var(--muted-foreground)]";
    if (effFp <= 0) {
      verdict = "Streľba zakázaná (Hindrance znížil FP na ≤0!)";
      verdictCls = "text-[var(--warning)]";
    } else if (attackTotal > defenseTotal) {
      verdict = "BREAK! Cieľ sa zlomí (ak už bol Broken → ELIMINOVANÝ!)";
      verdictCls = "text-[var(--error)]";
    } else if (attackTotal === defenseTotal) {
      verdict = ccFireSim.moving ? "REMÍZA pri pohybe (Op Fire) → BREAK!" : "REMÍZA → SUPPRESSED!";
      verdictCls = ccFireSim.moving ? "text-[var(--error)]" : "text-[var(--warning)]";
    }
    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
        <div>
          <h2 class="text-base font-bold">2. Simulátor Streľby (Fire Attack vs Defense)</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Vyskúšaj si vzorec <code>FP + Command ±1 − Hindrance + 2k6</code> vs <code>Morálka + Command + Cover + 2k6</code>.</p>
        </div>
        <button id="ccRollBothBtn" type="button" class="self-start sm:self-auto text-xs font-semibold px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Otočiť 2k6 Fate hody</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
          <div class="font-bold text-sm text-[var(--error)]">Útočník (Attack Total = ${attackTotal})</div>
          <div class="grid grid-cols-2 gap-2">
            ${[["fp", "FP (Firepower)", 1, 16], ["attCmd", "Veliteľ Command", 0, 4], ["hind", "Max. Hindrance", 0, 6], ["attRoll", "Fate hod (2k6)", 2, 12]].map(([k, lbl, mn, mx]) => `
              <label class="flex items-center justify-between p-2 rounded bg-[var(--secondary)] border border-[var(--border)]">
                <span>${lbl}</span>
                <input type="number" min="${mn}" max="${mx}" value="${ccFireSim[k]}" data-cc-sim="${k}" class="w-12 text-right font-mono font-bold bg-[var(--card)] border border-[var(--border)] rounded px-1 py-0.5" />
              </label>
            `).join("")}
          </div>
          <label class="inline-flex items-center gap-2 pt-1 cursor-pointer"><input id="ccMovingCb" type="checkbox" ${ccFireSim.moving ? "checked" : ""} class="accent-[var(--primary)]" /> Cieľ sa práve hýbe (Op Fire — remíza = Break!)</label>
        </div>
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
          <div class="font-bold text-sm text-[var(--success)]">Obranca (Defense Total = ${defenseTotal})</div>
          <div class="grid grid-cols-2 gap-2">
            ${[["morale", "Morálka", 3, 10], ["defCmd", "Veliteľ Command", 0, 4], ["cover", "Najlepší Cover", -1, 5], ["defRoll", "Defense hod (2k6)", 2, 12]].map(([k, lbl, mn, mx]) => `
              <label class="flex items-center justify-between p-2 rounded bg-[var(--secondary)] border border-[var(--border)]">
                <span>${lbl}</span>
                <input type="number" min="${mn}" max="${mx}" value="${ccFireSim[k]}" data-cc-sim="${k}" class="w-12 text-right font-mono font-bold bg-[var(--card)] border border-[var(--border)] rounded px-1 py-0.5" />
              </label>
            `).join("")}
          </div>
        </div>
      </div>
      <div class="rounded-lg bg-[var(--secondary)] border border-[var(--border)] p-4 flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono text-sm">Attack <strong>${attackTotal}</strong> vs Defense <strong>${defenseTotal}</strong></span>
        <span class="text-sm sm:text-base font-bold ${verdictCls}">${verdict}</span>
      </div>
    `;
    box.querySelectorAll("[data-cc-sim]").forEach(inp => inp.addEventListener("change", () => { ccFireSim[inp.dataset.ccSim] = Number(inp.value) || 0; renderSimulator(false); }));
    box.querySelector("#ccMovingCb").addEventListener("change", e => { ccFireSim.moving = e.target.checked; renderSimulator(false); });
    box.querySelector("#ccRollBothBtn").addEventListener("click", () => {
      ccFireSim.attRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
      ccFireSim.defRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
      renderSimulator(false);
    });
    return;
  }
  if (currentGame.simulatorType === "dune-combat") {
    const wormBlockedByWall = duneSim.protectedLocation && duneSim.shieldWallUp;
    const effectiveWorms = wormBlockedByWall ? 0 : duneSim.worms;
    const totalUnits = duneSim.troops + effectiveWorms;
    const finalStrength = totalUnits === 0 ? 0 : (duneSim.troops * 2) + (effectiveWorms * 3) + duneSim.swords;
    const rewardDouble = effectiveWorms > 0 && finalStrength > 0;
    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
        <div>
          <h2 class="text-base font-bold">${escapeHtml(localizeText("2. Simulátor boja, Piesočných červov a Shield Wallu"))}</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Otestuj výpočet bojovej sily, pravidlo 0 jednotiek a 2× odmeny z červov.</p>
        </div>
        <button id="resetDuneSimBtn" type="button" class="self-start sm:self-auto text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Resetovať</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        ${[["troops", "Vojaci v Konflikte", "2 sily / ks"], ["worms", localizeText("Piesočné červy"), "3 sily + 2×"], ["swords", "Meče (Reveal / Intrigy)", "1 sila / ks"]].map(([k, lbl, sub]) => `
          <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
            <div class="flex items-center justify-between"><span class="text-xs font-semibold">${escapeHtml(lbl)}</span><span class="text-xs font-mono text-[var(--muted-foreground)]">${sub}</span></div>
            <div class="flex items-center justify-between gap-2">
              <button type="button" data-dune-adj="${k}:-1" class="w-8 h-8 rounded-lg bg-[var(--secondary)] border border-[var(--border)] font-bold cursor-pointer">−</button>
              <span class="text-xl font-bold font-mono">${duneSim[k]}</span>
              <button type="button" data-dune-adj="${k}:1" class="w-8 h-8 rounded-lg bg-[var(--secondary)] border border-[var(--border)] font-bold cursor-pointer">+</button>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="flex flex-wrap gap-3 text-xs pt-1">
        <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="duneProtectedCb" type="checkbox" ${duneSim.protectedLocation ? "checked" : ""} class="accent-[var(--primary)]" /> ${escapeHtml(localizeText("Chránená lokácia (Arrakeen / Spice Refinery / Imperial Basin)"))}</label>
        <label class="inline-flex items-center gap-1.5 cursor-pointer"><input id="duneWallCb" type="checkbox" ${duneSim.shieldWallUp ? "checked" : ""} class="accent-[var(--primary)]" /> ${escapeHtml(localizeText("Shield Wall stále stojí"))}</label>
      </div>
      <div class="rounded-lg bg-[var(--secondary)] border border-[var(--border)] p-4 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Výsledok na Combat tracku</span>
          <span class="text-lg font-black font-mono ${finalStrength > 0 ? 'text-[var(--primary)]' : 'text-[var(--error)]'}">Celková sila: ${finalStrength}${finalStrength > 20 ? ' (+20!)' : ''}</span>
        </div>
        <div class="text-xs sm:text-sm space-y-1.5">
          ${wormBlockedByWall && duneSim.worms > 0 ? `<div class="p-2 rounded bg-[var(--error)]/15 border border-[var(--error)]/40"><strong>${escapeHtml(localizeText("Shield Wall blokuje červy!"))}</strong> Počíta sa 0 červov.</div>` : ""}
          ${totalUnits === 0 && duneSim.swords > 0 ? `<div class="p-2 rounded bg-[var(--warning)]/15 border border-[var(--warning)]/40"><strong>Pravidlo 0 jednotiek:</strong> Bez jednotky v Konflikte je sila vždy <strong>0</strong>!</div>` : ""}
          <div>Rozpis: <strong>${duneSim.troops}×2</strong> + <strong>${effectiveWorms}×3</strong> + <strong>${totalUnits > 0 ? duneSim.swords : 0}×1</strong> = <strong>${finalStrength}</strong> · Odmeny: ${rewardDouble ? `<strong class="text-[var(--success)]">2× ZDVОJNÁSOBENÉ</strong>` : `<strong>1× štandardné</strong>`}</div>
        </div>
      </div>
    `;
    box.querySelectorAll("[data-dune-adj]").forEach(btn => {
      btn.addEventListener("click", () => { const [k, d] = btn.dataset.duneAdj.split(":"); duneSim[k] = Math.max(0, Math.min(12, duneSim[k] + Number(d))); renderSimulator(false); });
    });
    box.querySelector("#duneProtectedCb").addEventListener("change", e => { duneSim.protectedLocation = e.target.checked; renderSimulator(false); });
    box.querySelector("#duneWallCb").addEventListener("change", e => { duneSim.shieldWallUp = e.target.checked; renderSimulator(false); });
    box.querySelector("#resetDuneSimBtn").addEventListener("click", () => { duneSim.troops = 2; duneSim.worms = 1; duneSim.swords = 3; duneSim.shieldWallUp = true; duneSim.protectedLocation = false; renderSimulator(false); });
  } else {
    const counts = { "1": 0, "2": 0, "3": 0, energy: 0, attack: 0, heal: 0 };
    simDice.forEach(d => counts[d.face]++);
    let vp = 0; const vpParts = [];
    ["1", "2", "3"].forEach(num => {
      if (counts[num] >= 3) { const b = Number(num), ex = counts[num] - 3; vp += b + ex; vpParts.push(`${counts[num]}× [${num}] = ${b}★${ex > 0 ? ` + ${ex}★` : ""}`); }
    });
    const lines = [
      vp > 0 ? `<div class="flex justify-between text-xs sm:text-sm"><span><strong>Body:</strong> ${vpParts.join(", ")}</span><span class="font-bold text-[var(--warning)]">+${vp}★</span></div>` : `<div class="flex justify-between text-xs text-[var(--muted-foreground)]"><span>Body: žiadna trojica</span><span>0★</span></div>`,
      `<div class="flex justify-between text-xs sm:text-sm"><span><strong>Energia:</strong> ${counts.energy}× ⚡</span><span class="font-bold text-[var(--success)]">+${counts.energy}⚡</span></div>`,
      counts.attack > 0 ? `<div class="flex justify-between gap-2 text-xs sm:text-sm"><span><strong>Útok (${counts.attack}× 🐾):</strong> ${kotSimLocation === "empty" ? "Tokio je prázdne → 0 dmg, vstup do Tokyo City!" : kotSimLocation === "inside" ? `Všetci mimo Tokia -${counts.attack}♥` : `Všetci v Tokiu -${counts.attack}♥ (môžu ustúpiť)`}</span><span class="font-bold text-[var(--error)] shrink-0">${kotSimLocation === "empty" ? "+1★" : `-${counts.attack}♥`}</span></div>` : `<div class="flex justify-between text-xs text-[var(--muted-foreground)]"><span>Útok: 0🐾</span><span>0 dmg</span></div>`,
      counts.heal > 0 ? `<div class="flex justify-between gap-2 text-xs sm:text-sm"><span><strong>Liečenie (${counts.heal}× ♥):</strong> ${kotSimLocation === "inside" ? "V Tokiu sa kockami ♥ liečiť NEDÁ!" : `+${counts.heal}♥ (max. 10♥)`}</span><span class="font-bold text-[var(--warning)] shrink-0">${kotSimLocation === "inside" ? "0♥" : `+${counts.heal}♥`}</span></div>` : `<div class="flex justify-between text-xs text-[var(--muted-foreground)]"><span>Liečenie: 0♥</span><span>0♥</span></div>`
    ];
    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
        <div>
          <h2 class="text-base font-bold">2. Simulátor 6 kociek (+ zelená kocka)</h2>
          <p class="text-xs text-[var(--muted-foreground)]">1 hod + 2 prehodenia. Kliknutím kocku zamkneš/odomkneš.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select id="simLocation" class="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-[var(--foreground)] cursor-pointer">
            <option value="outside" ${kotSimLocation === "outside" ? "selected" : ""}>Mimo Tokia (obsadené)</option>
            <option value="empty" ${kotSimLocation === "empty" ? "selected" : ""}>Mimo Tokia (prázdne)</option>
            <option value="inside" ${kotSimLocation === "inside" ? "selected" : ""}>V Tokiu (City / Bay)</option>
          </select>
          <label class="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] cursor-pointer"><input id="simGreenDie" type="checkbox" ${kotSimGreen ? "checked" : ""} class="accent-[var(--primary)]" /> +1 zelená</label>
        </div>
      </div>
      <div class="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        ${simDice.map((d, i) => `<button type="button" data-die-idx="${i}" data-kept="${d.kept}" class="die-card ${animate && !d.kept ? 'die-animate' : ''} relative flex flex-col items-center justify-center py-3 px-2 rounded-xl border cursor-pointer ${d.green ? 'bg-[var(--success)]/10 border-[var(--success)]' : 'bg-[var(--background)] border-[var(--border)]'}">${d.kept ? `<span class="absolute top-1.5 right-1.5 text-xs font-bold px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)]">DRŽÍM</span>` : ''}${d.green ? `<span class="absolute top-1.5 left-1.5 text-xs font-bold text-[var(--success)]">+G</span>` : ''}${dieFaceMarkup(d.face)}</button>`).join("")}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex items-center gap-2">
          <button id="rollDiceBtn" type="button" ${simRollCount >= 3 ? "disabled" : ""} class="text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] transition ${simRollCount >= 3 ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90 cursor-pointer'}">${simRollCount >= 3 ? "Max. 3 hody" : `Prehodiť (${3 - simRollCount}× ostáva)`}</button>
          <button id="resetDiceBtn" type="button" class="text-xs font-medium px-3 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Nový ťah</button>
        </div>
        <span class="text-xs px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)] font-mono">Hod ${simRollCount} / 3</span>
      </div>
      <div class="rounded-lg bg-[var(--secondary)] border border-[var(--border)] p-3.5 space-y-1.5">${lines.join("")}</div>
    `;
    box.querySelectorAll("[data-die-idx]").forEach(btn => btn.addEventListener("click", () => { simDice[Number(btn.dataset.dieIdx)].kept = !simDice[Number(btn.dataset.dieIdx)].kept; renderSimulator(false); }));
    box.querySelector("#rollDiceBtn").addEventListener("click", () => { if (simRollCount >= 3) return; simDice.forEach(d => { if (!d.kept) d.face = DIE_FACES[Math.floor(Math.random() * DIE_FACES.length)]; }); simRollCount++; renderSimulator(true); });
    box.querySelector("#resetDiceBtn").addEventListener("click", () => { simRollCount = 1; simDice.forEach(d => { d.kept = false; d.face = DIE_FACES[Math.floor(Math.random() * DIE_FACES.length)]; }); renderSimulator(true); });
    box.querySelector("#simLocation").addEventListener("change", e => { kotSimLocation = e.target.value; renderSimulator(false); });
    box.querySelector("#simGreenDie").addEventListener("change", e => { kotSimGreen = e.target.checked; if (kotSimGreen && simDice.length === 6) simDice.push({ face: DIE_FACES[Math.floor(Math.random() * DIE_FACES.length)], kept: false, green: true }); else if (!kotSimGreen && simDice.length > 6) simDice = simDice.slice(0, 6); renderSimulator(false); });
  }
}

// ============================================================================
// STEP-BY-STEP ILLUSTRATED COMPLETE RULES COURSE (Dized-style)
// ============================================================================
const COURSE_STORE_KEY = "rb_course_state_v1";
let courseStateByGame = {};
try { courseStateByGame = JSON.parse(localStorage.getItem(COURSE_STORE_KEY) || "{}"); } catch { courseStateByGame = {}; }

function saveCourseState() {
  try { localStorage.setItem(COURSE_STORE_KEY, JSON.stringify(courseStateByGame)); } catch {}
}

function getCourseState() {
  if (!courseStateByGame[currentGame.id]) {
    courseStateByGame[currentGame.id] = { idx: 0, done: [] };
  }
  return courseStateByGame[currentGame.id];
}

function buildRulesCourseSteps() {
  const chapters = currentGame.chapters || [];
  const chMedia = (currentGame.mediaMap || {}).chapters || {};
  const fallbackImgs = (currentGame.mediaMap || {}).quickVisuals || [];
  const steps = [];
  chapters.forEach((ch, cIdx) => {
    const imgs = (chMedia[ch.id] && chMedia[ch.id].length) ? chMedia[ch.id] : (fallbackImgs.length ? [fallbackImgs[cIdx % fallbackImgs.length]] : []);
    (ch.blocks || []).forEach((b, bIdx) => {
      const imgKey = imgs.length ? imgs[bIdx % imgs.length] : null;
      steps.push({
        id: `${ch.id}__${bIdx}`,
        chapterIdx: cIdx,
        chapterId: ch.id,
        chapterTitle: ch.title,
        page: ch.page,
        heading: b.heading,
        text: b.text,
        imgKey
      });
    });
  });
  return steps;
}

function findStepGlossaryChips(rawText) {
  if (!glossaryRegex || !rawText) return [];
  const seen = new Set();
  const chips = [];
  const matches = String(rawText).match(glossaryRegex) || [];
  for (const m of matches) {
    const gid = glossaryTermToId.get(m.toLowerCase());
    if (!gid || seen.has(gid)) continue;
    const entry = glossaryById.get(gid);
    if (!entry) continue;
    const exactImg = (currentLang === "cz" && entry.imgCz) ? entry.imgCz : entry.img;
    if (!exactImg) continue;
    seen.add(gid);
    chips.push({ gid, title: localizeText(entry.title), en: entry.en, img: exactImg });
    if (chips.length >= 6) break;
  }
  return chips;
}

function renderRulesCourse() {
  const root = document.getElementById("rulesCourseRoot");
  if (!root) return;
  const steps = buildRulesCourseSteps();
  if (!steps.length) {
    root.innerHTML = "";
    return;
  }

  const st = getCourseState();
  if (st.idx < 0 || st.idx >= steps.length) st.idx = 0;
  const doneSet = new Set(st.done || []);
  const step = steps[st.idx];
  const isDone = doneSet.has(step.id);
  const isLast = st.idx === steps.length - 1;
  const pct = Math.round((doneSet.size / steps.length) * 100);
  const hasImg = step.imgKey && getImageObj(step.imgKey);
  const localizedText = localizeText(step.text);
  const chips = findStepGlossaryChips(localizedText);

  // Build chapter jump pills with completion status
  const chapters = currentGame.chapters || [];
  const chPills = chapters.map((ch, cIdx) => {
    const chSteps = steps.filter(s => s.chapterIdx === cIdx);
    const firstIdx = steps.findIndex(s => s.chapterIdx === cIdx);
    const allChDone = chSteps.length > 0 && chSteps.every(s => doneSet.has(s.id));
    const isActiveCh = step.chapterIdx === cIdx;
    const shortTitle = localizeText(ch.title).replace(/^\d+\.\s*/, "");
    return `
      <button type="button" data-course-jump="${firstIdx}" data-active="${isActiveCh}" class="pill-btn shrink-0 inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full border transition cursor-pointer whitespace-nowrap ${isActiveCh ? '' : allChDone ? 'bg-[var(--success)]/12 border-[var(--success)]/40 text-[var(--foreground)]' : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]'}">
        <span>${allChDone ? "✓" : `${cIdx + 1}.`}</span>
        <span>${escapeHtml(shortTitle)}</span>
      </button>
    `;
  }).join("");

  root.innerHTML = `
    <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[var(--card-border)] pb-3">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Krok za krokom · Kompletné pravidlá s ilustráciami</div>
          <h2 class="text-base sm:text-lg font-bold">Interaktívny kurz pravidiel (${steps.length} krokov)</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Prejdi si celé pravidlá postupne krok za krokom. Každé podčiarknuté slovo otvorí detail s obrázkom a EN názvom.</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs font-mono px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)]">${doneSet.size} / ${steps.length} zvládnuté</span>
          ${doneSet.size > 0 || st.idx > 0 ? `<button id="courseResetBtn" type="button" class="text-xs font-medium px-2.5 py-1 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Od začiatku</button>` : ""}
        </div>
      </div>

      <!-- Progress bar -->
      <div class="flex items-center gap-3">
        <div class="flex-1 h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
          <div class="h-full bg-[var(--primary)] transition-all duration-300" style="width: ${Math.max(pct, Math.round(((st.idx + 1) / steps.length) * 100))}%"></div>
        </div>
        <span class="text-xs font-mono text-[var(--muted-foreground)] shrink-0">Krok ${st.idx + 1} / ${steps.length}</span>
      </div>

      <!-- Chapter Jump Stepper -->
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        ${chPills}
      </div>

      <!-- Active Illustrated Lesson Card -->
      <div class="rounded-xl bg-[var(--background)] border border-[var(--border)] p-4 sm:p-5 space-y-4 fade-slide">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)]">${escapeHtml(localizeText(step.chapterTitle))}</span>
              <span class="text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-[var(--muted-foreground)]">${escapeHtml(step.page)}</span>
            </div>
            <h3 class="text-base sm:text-xl font-bold">${escapeHtml(localizeText(step.heading))}</h3>
          </div>
          ${isDone ? `<span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/40">✓ Zvládnuté</span>` : ""}
        </div>

        <div class="grid grid-cols-1 ${hasImg ? 'md:grid-cols-12' : ''} gap-4 items-start">
          <div class="${hasImg ? 'md:col-span-7' : ''} space-y-3">
            <p class="text-xs sm:text-sm text-[var(--foreground)] whitespace-pre-line leading-relaxed">${linkifyGlossary(localizedText)}</p>
            ${chips.length ? `
              <div class="pt-2 border-t border-[var(--card-border)] space-y-1.5">
                <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Komponenty &amp; pojmy v tomto kroku (klikni pre detail)</div>
                <div class="flex flex-wrap gap-1.5">
                  ${chips.map(c => `
                    <button type="button" class="glossary-link !inline-flex items-center gap-1.5 !pr-2.5 !pl-1 !py-1 !rounded-lg !border !border-[var(--border)] !bg-[var(--card)] hover:!border-[var(--primary)] text-xs !no-underline" data-glossary-id="${escapeHtml(c.gid)}">
                      <img src="${escapeHtml(c.img)}" alt="" class="w-6 h-6 object-contain rounded bg-[var(--secondary)] p-0.5 shrink-0" />
                      <span class="font-semibold">${escapeHtml(c.title)}</span>
                      ${c.en && c.en.toLowerCase() !== c.title.toLowerCase() ? `<span class="text-[10px] font-mono text-[var(--muted-foreground)]">(${escapeHtml(c.en)})</span>` : ""}
                    </button>
                  `).join("")}
                </div>
              </div>
            ` : ""}
          </div>
          ${hasImg ? `<div class="md:col-span-5">${figureCardHtml(step.imgKey, false)}</div>` : ""}
        </div>

        <!-- Step Navigation Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--card-border)]">
          <button id="coursePrevBtn" type="button" ${st.idx === 0 ? "disabled" : ""} class="text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] transition ${st.idx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--primary)] cursor-pointer'}">← Predchádzajúci krok</button>
          <div class="flex flex-wrap items-center gap-2">
            ${!isLast ? `
              <button id="courseNextBtn" type="button" class="text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition cursor-pointer">Zvládnuté &amp; Ďalší krok →</button>
            ` : `
              <button id="courseFinishBtn" type="button" class="text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg bg-[var(--success)] text-white hover:opacity-90 transition cursor-pointer">✓ Dokončiť &amp; Spustiť 1. kolo →</button>
            `}
          </div>
        </div>
      </div>
    </div>
  `;

  bindZoomButtons(root);
  const resetBtn = root.querySelector("#courseResetBtn");
  if (resetBtn) resetBtn.addEventListener("click", () => { st.idx = 0; st.done = []; saveCourseState(); renderRulesCourse(); });
  root.querySelectorAll("[data-course-jump]").forEach(btn => {
    btn.addEventListener("click", () => { st.idx = Number(btn.dataset.courseJump); saveCourseState(); renderRulesCourse(); });
  });
  const prevBtn = root.querySelector("#coursePrevBtn");
  if (prevBtn) prevBtn.addEventListener("click", () => { if (st.idx > 0) { st.idx--; saveCourseState(); renderRulesCourse(); } });
  const nextBtn = root.querySelector("#courseNextBtn");
  if (nextBtn) nextBtn.addEventListener("click", () => {
    if (!doneSet.has(step.id)) { doneSet.add(step.id); st.done = Array.from(doneSet); }
    if (st.idx < steps.length - 1) st.idx++;
    saveCourseState();
    renderRulesCourse();
  });
  const finBtn = root.querySelector("#courseFinishBtn");
  if (finBtn) finBtn.addEventListener("click", () => {
    if (!doneSet.has(step.id)) { doneSet.add(step.id); st.done = Array.from(doneSet); }
    saveCourseState();
    switchTab("walkthrough");
  });
}

// ============================================================================
// TAB 2: INTERACTIVE CLICKABLE BOARD MAP (Dune: Imperium – Uprising)
// ============================================================================
function renderBoardMap() {
  const root = document.getElementById("boardMapRoot");
  const bm = currentGame.boardMap;
  if (!bm || !bm.spaces || !bm.spaces.length) {
    root.innerHTML = `<div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 text-sm text-[var(--muted-foreground)]">Interaktívna mapa plánu nie je pre túto hru k dispozícii.</div>`;
    return;
  }

  const spaces = bm.spaces;
  if (!spaces.find(s => s.id === activeBoardSpaceId)) activeBoardSpaceId = spaces[0].id;
  const activeSpace = spaces.find(s => s.id === activeBoardSpaceId) || spaces[0];
  const boardImg = (currentLang === "cz" && bm.imageCz) ? bm.imageCz : bm.imageEn;

  const filters = [
    { id: "all", label: `Všetky polia (${spaces.length})` },
    { id: "combat", label: "Bojové polia ⚔" },
    { id: "req", label: "Vyžadujú 2 Vplyvu" },
    { id: "maker", label: "Maker polia (korenie)" },
    { id: "control", label: "Kontrola (Shield Wall)" }
  ];

  const matchesFilter = s => {
    if (activeBoardFilter === "combat") return s.combat;
    if (activeBoardFilter === "req") return Boolean(s.req && s.req.includes("Vplyvu"));
    if (activeBoardFilter === "maker") return s.maker;
    if (activeBoardFilter === "control") return s.control;
    return true;
  };

  const spaceDisplayName = s => (currentLang === "cz" && s.nameCz) ? s.nameCz : s.name;
  const altName = s => (currentLang === "cz" && s.nameCz && s.nameCz !== s.name) ? s.name : (s.nameCz && s.nameCz !== s.name ? s.nameCz : "");

  root.innerHTML = `
    <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 class="text-base sm:text-lg font-bold">${currentLang === "cz" ? "Interaktivní mapa herního plánu (22 polí)" : "Interaktívna mapa herného plánu (22 políčok)"}</h2>
          <p class="text-xs text-[var(--muted-foreground)]">Klikni na ľubovoľné číslo priamo na hernom pláne pre okamžitý náklad, požiadavku a efekt (červené body = bojové pole ⚔).</p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        ${filters.map(f => `
          <button type="button" data-bm-filter="${f.id}" data-active="${f.id === activeBoardFilter}" class="pill-btn shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] transition cursor-pointer whitespace-nowrap">${escapeHtml(f.label)}</button>
        `).join("")}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- Clickable Board Image with 22 Hotspot Pins -->
        <div class="lg:col-span-7 relative rounded-xl overflow-hidden border border-[var(--border)] bg-black select-none">
          <img src="${escapeHtml(boardImg)}" alt="Herný plán" class="w-full h-auto block" />
          ${spaces.map((s, idx) => {
            const match = matchesFilter(s);
            return `<button type="button" data-bm-space="${s.id}" data-combat="${s.combat}" data-active="${s.id === activeBoardSpaceId}" data-dim="${!match}" style="left:${s.x}%; top:${s.y}%;" class="board-pin" title="${escapeHtml(spaceDisplayName(s))}">${idx + 1}</button>`;
          }).join("")}
        </div>

        <!-- Live Space Inspector Card + Quick List -->
        <div class="lg:col-span-5 space-y-3">
          <div class="rounded-xl bg-[var(--secondary)] border border-[var(--border)] p-4 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">${escapeHtml(localizeText(activeSpace.icon))} · ${escapeHtml(activeSpace.group)}</div>
                <h3 class="text-lg font-bold">${escapeHtml(spaceDisplayName(activeSpace))}</h3>
                ${altName(activeSpace) ? `<div class="text-xs text-[var(--muted-foreground)]">${currentLang === "cz" ? "EN:" : "CZ:"} ${escapeHtml(altName(activeSpace))}</div>` : ""}
              </div>
              ${activeSpace.combat ? `<span class="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--error)]/15 text-[var(--error)] border border-[var(--error)]/40">Bojové pole ⚔</span>` : `<span class="shrink-0 text-xs px-2.5 py-1 rounded-full bg-[var(--card)] border border-[var(--border)]">Nebojové</span>`}
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="p-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[var(--muted-foreground)]">Náklad</div>
                <div class="font-bold mt-0.5">${escapeHtml(localizeText(activeSpace.cost))}</div>
              </div>
              <div class="p-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)]">
                <div class="text-[var(--muted-foreground)]">Podmienka</div>
                <div class="font-bold mt-0.5">${activeSpace.req ? escapeHtml(localizeText(activeSpace.req)) : "Žiadna"}</div>
              </div>
            </div>

            <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] p-3 space-y-1">
              <div class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Efekt políčka</div>
              <p class="text-sm leading-relaxed">${escapeHtml(localizeText(activeSpace.effect))}</p>
            </div>

            <div class="flex flex-wrap gap-1.5 text-xs">
              ${activeSpace.maker ? `<span class="px-2 py-0.5 rounded-full bg-[var(--warning)]/15 text-[var(--warning)] font-medium">Maker (+1 korenie ak prázdne)</span>` : ""}
              ${activeSpace.control ? `<span class="px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-medium">Kontrolovateľná lokácia · Shield Wall</span>` : ""}
            </div>
          </div>

          <!-- Compact Selectable List -->
          <div class="rounded-xl bg-[var(--background)] border border-[var(--border)] p-2.5 max-h-64 overflow-y-auto grid grid-cols-2 gap-1.5 text-xs">
            ${spaces.filter(matchesFilter).map(s => `
              <button type="button" data-bm-space="${s.id}" class="text-left px-2.5 py-1.5 rounded-lg border transition cursor-pointer truncate ${s.id === activeBoardSpaceId ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] font-semibold' : 'bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]'}">
                ${s.combat ? "⚔ " : ""}${escapeHtml(spaceDisplayName(s))}
              </button>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll("[data-bm-filter]").forEach(btn => {
    btn.addEventListener("click", () => { activeBoardFilter = btn.dataset.bmFilter; renderBoardMap(); });
  });
  root.querySelectorAll("[data-bm-space]").forEach(btn => {
    btn.addEventListener("click", () => { activeBoardSpaceId = btn.dataset.bmSpace; renderBoardMap(); });
  });
}

// ============================================================================
// TAB 3: INTERACTIVE COMPONENT GALLERY
// ============================================================================
function openComponentModal(compId) {
  const list = currentGame.components || [];
  const c = list.find(x => x.id === compId);
  if (!c) return;
  const name = (currentLang === "cz" && c.nameCz) ? c.nameCz : c.name;
  document.getElementById("compModalQty").textContent = c.qty;
  document.getElementById("compModalTitle").textContent = name;
  const img = document.getElementById("compModalImg");
  img.src = c.img;
  img.alt = name;
  document.getElementById("compModalDesc").innerHTML = linkifyGlossary(localizeText(c.desc));
  document.getElementById("compModalSetup").innerHTML = linkifyGlossary(localizeText(c.setup));
  document.getElementById("compModalCat").textContent = c.cat;
  activeCompModalSearch = c.search || name;
  document.getElementById("componentModal").classList.remove("hidden");
}

document.getElementById("closeCompModalBtn").addEventListener("click", () => document.getElementById("componentModal").classList.add("hidden"));
document.getElementById("componentModal").addEventListener("click", e => { if (e.target.id === "componentModal") document.getElementById("componentModal").classList.add("hidden"); });
document.getElementById("compModalSearchBtn").addEventListener("click", () => {
  document.getElementById("componentModal").classList.add("hidden");
  searchInput.value = activeCompModalSearch;
  runGlobalSearch(activeCompModalSearch);
  searchInput.focus();
});

function renderComponentsGallery() {
  const list = currentGame.components || [];
  document.getElementById("compCountBadge").textContent = String(list.length);
  const cats = ["Všetko", ...Array.from(new Set(list.map(c => c.cat)))];
  if (!cats.includes(activeCompCategory)) activeCompCategory = "Všetko";

  const pills = document.getElementById("compCategoryPills");
  pills.innerHTML = cats.map(c => `<button type="button" data-comp-cat="${escapeHtml(c)}" data-active="${c === activeCompCategory}" class="pill-btn shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] transition cursor-pointer whitespace-nowrap">${escapeHtml(c)}</button>`).join("");
  pills.querySelectorAll("[data-comp-cat]").forEach(btn => btn.addEventListener("click", () => { activeCompCategory = btn.dataset.compCat; renderComponentsGallery(); }));

  const q = document.getElementById("compFilterInput").value.trim();
  const qNorm = normalizeText(q);
  const filtered = list.filter(c => {
    if (activeCompCategory !== "Všetko" && c.cat !== activeCompCategory) return false;
    if (!qNorm) return true;
    const hay = normalizeText(`${c.name} ${c.nameCz || ""} ${c.desc} ${c.setup} ${c.cat}`);
    return qNorm.split(/\s+/).every(tok => hay.includes(tok));
  });

  const grid = document.getElementById("compGrid");
  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full p-6 text-center text-xs text-[var(--muted-foreground)] rounded-xl bg-[var(--card)] border border-[var(--border)]">Nenašiel sa žiadny komponent pre „${escapeHtml(q)}“.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(c => {
    const name = (currentLang === "cz" && c.nameCz) ? c.nameCz : c.name;
    return `
      <button type="button" data-open-comp="${escapeHtml(c.id)}" class="group text-left rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer flex flex-col">
        <div class="relative h-32 p-2.5 bg-[var(--secondary)]/45 flex items-center justify-center overflow-hidden">
          <img src="${escapeHtml(c.img)}" alt="${escapeHtml(name)}" loading="lazy" class="max-h-28 max-w-full object-contain transition-transform duration-200 group-hover:scale-105" />
          <span class="absolute top-2 right-2 text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--card)]/90 border border-[var(--border)]">${escapeHtml(c.qty)}</span>
        </div>
        <div class="p-3 border-t border-[var(--card-border)] space-y-1 flex-1 flex flex-col justify-between">
          <div>
            <div class="text-xs font-bold leading-snug line-clamp-2">${escapeHtml(name)}</div>
            <p class="text-xs text-[var(--muted-foreground)] line-clamp-2 mt-1">${escapeHtml(localizeText(c.desc))}</p>
          </div>
          <div class="pt-1.5 text-xs text-[var(--primary)] font-medium">Detail komponentu →</div>
        </div>
      </button>
    `;
  }).join("");
  grid.querySelectorAll("[data-open-comp]").forEach(btn => btn.addEventListener("click", () => openComponentModal(btn.dataset.openComp)));
}
document.getElementById("compFilterInput").addEventListener("input", renderComponentsGallery);

// ============================================================================
// TAB 4: LIVE COMPANION TOOLS + QUICK PLAY CHEAT SHEET
// ============================================================================
const ccTracker = {
  time: 0,
  suddenDeath: 8,
  vp: 0, // positive = Axis, negative = Allies
  initiative: "Axis",
  axisCas: 0,
  axisSurrender: 6,
  alliesCas: 0,
  alliesSurrender: 6,
  lastTimeNote: ""
};

const nemTracker = {
  players: 4,
  time: 15,
  selfDestruct: null,
  fire: 0,
  malfunction: 0,
  podsUnlocked: false,
  eggs: 5,
  bag: [],
  lastLog: ""
};

function resetNemesisBag(players) {
  nemTracker.players = players;
  nemTracker.bag = [
    { type: "blank", label: "Prázdny (Blank)", num: 0 },
    { type: "larva", label: "Larva", num: 1 },
    { type: "larva", label: "Larva", num: 1 },
    { type: "larva", label: "Larva", num: 1 },
    { type: "larva", label: "Larva", num: 1 },
    { type: "creeper", label: "Plazivec (Creeper)", num: 1 },
    { type: "queen", label: "Kráľovná (Queen)", num: 4 }
  ];
  const adultNums = [2, 2, 3, 3, 3, 4, 4, 4];
  for (let i = 0; i < 3 + players; i++) {
    nemTracker.bag.push({ type: "adult", label: "Dospelý (Adult)", num: adultNums[i % adultNums.length] });
  }
}
resetNemesisBag(4);

function renderCompanionTool() {
  const root = document.getElementById("companionToolRoot");
  if (currentGame.id === "nemesis") {
    renderNemesisShipTerminal(root);
  } else if (currentGame.id === "combat-commander") {
    renderCcTacticalTracker(root);
  } else if (currentGame.id === "dune-imperium-uprising") {
    renderDuneRivalTool(root);
  } else {
    renderKotTableTracker(root);
  }
}

function renderNemesisShipTerminal(root) {
  const counts = { blank: 0, larva: 0, creeper: 0, adult: 0, breeder: 0, queen: 0 };
  nemTracker.bag.forEach(t => { if (counts[t.type] !== undefined) counts[t.type]++; });
  const hibOpen = nemTracker.time <= 8 && nemTracker.time > 0;
  const sdCritical = nemTracker.selfDestruct !== null && nemTracker.selfDestruct <= 3 && nemTracker.selfDestruct > 0;
  const shipDead = nemTracker.fire >= 9 || nemTracker.malfunction >= 9 || nemTracker.selfDestruct === 0;

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Živá pomôcka pri stole · Lodný AI Terminál</div>
        <h2 class="text-base font-bold">Nemesis: Stupnica času, Autodeštrukcia &amp; Digitálny Vak votrelcov</h2>
        <p class="text-xs text-[var(--muted-foreground)]">Sleduj Čas, Hibernáciu, Oheň/Poruchy (max 8!) a ťahaj žetóny z Vaku pre Encounter aj Vývoj vaku jedným klikom.</p>
      </div>
      <div class="flex items-center gap-2">
        <select id="nemPlayersSel" class="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">
          ${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${nemTracker.players === n ? "selected" : ""}>${n} ${n === 1 ? "hráč" : n <= 4 ? "hráči" : "hráčov"}</option>`).join("")}
        </select>
        <button id="nemResetShipBtn" type="button" class="text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Nová hra</button>
      </div>
    </div>

    ${shipDead ? `<div class="p-3 rounded-xl bg-[var(--error)]/15 border border-[var(--error)] text-xs sm:text-sm font-bold text-[var(--error)]">KRITICKÉ ZLYHANIE: LOĎ NEMESIS VYBUCHLA! Všetci na palube (vrátane hibernovaných a votrelcov) zomreli.</div>` : ""}

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
      <!-- Time & Self-Destruct -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-bold text-sm">Čas &amp; Autodeštrukcia</span>
          <span class="font-mono font-black text-base ${nemTracker.time === 0 ? 'text-[var(--error)]' : hibOpen ? 'text-[var(--primary)]' : ''}">Čas: ${nemTracker.time}</span>
        </div>
        <div class="flex gap-1.5">
          <button id="nemNextTurnBtn" type="button" class="flex-1 text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Ďalšie kolo (−1 Čas)</button>
          <button id="nemSdToggleBtn" type="button" class="px-2.5 py-2 rounded-lg border font-semibold cursor-pointer ${nemTracker.selfDestruct !== null ? 'bg-[var(--error)]/15 border-[var(--error)] text-[var(--error)]' : 'bg-[var(--secondary)] border-[var(--border)]'}">${nemTracker.selfDestruct === null ? "Spustiť SD (6)" : `SD: ${nemTracker.selfDestruct}`}</button>
        </div>
        ${hibOpen ? `<div class="p-2 rounded bg-[var(--primary)]/15 border border-[var(--primary)]/40 font-semibold">Modré polia: Hibernatórium je OTVORENÉ!</div>` : ""}
        ${nemTracker.time === 0 ? `<div class="p-2 rounded bg-[var(--error)]/15 border border-[var(--error)]/40 font-semibold">HYPERSKOK! Nehibernovaní zomrú → Kontrola Motorov &amp; Súradníc!</div>` : ""}
        ${sdCritical ? `<div class="p-2 rounded bg-[var(--warning)]/15 border border-[var(--warning)]/40 font-semibold">Žlté pole SD: Nedá sa zastaviť &amp; všetky moduly ODOMKNUTÉ!</div>` : ""}
      </div>

      <!-- Digital Intruder Bag -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-bold text-sm">Vak votrelcov</span>
          <span class="font-mono font-bold text-[var(--primary)]">${nemTracker.bag.length} žetónov</span>
        </div>
        <div class="grid grid-cols-3 gap-1 text-center font-mono text-[11px]">
          <div class="p-1 rounded bg-[var(--secondary)]">Larva: <strong>${counts.larva}</strong></div>
          <div class="p-1 rounded bg-[var(--secondary)]">Plaz.: <strong>${counts.creeper}</strong></div>
          <div class="p-1 rounded bg-[var(--secondary)]">Dosp.: <strong>${counts.adult}</strong></div>
          <div class="p-1 rounded bg-[var(--secondary)]">Plod.: <strong>${counts.breeder}</strong></div>
          <div class="p-1 rounded bg-[var(--secondary)]">Kráľ.: <strong>${counts.queen}</strong></div>
          <div class="p-1 rounded bg-[var(--secondary)]">Blank: <strong>${counts.blank}</strong></div>
        </div>
        <div class="flex gap-1.5">
          <button id="nemDrawEncBtn" type="button" class="flex-1 text-xs font-semibold px-2.5 py-2 rounded-lg bg-[var(--error)] text-white hover:opacity-90 cursor-pointer">Encounter (Ťah)</button>
          <button id="nemBagDevBtn" type="button" class="flex-1 text-xs font-semibold px-2.5 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Vývoj vaku (Krok 8)</button>
        </div>
      </div>

      <!-- Ship Integrity: Fire, Malfunction, Pods, Eggs -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
        <div class="font-bold text-sm">Integrita lode (Max 8!)</div>
        ${[["fire", "Oheň (9. = výbuch)", 9], ["malfunction", "Poruchy (9. = výbuch)", 9], ["eggs", "Vajcia v Hniezde", 8]].map(([k, lbl, maxV]) => `
          <div class="flex items-center justify-between p-1.5 px-2 rounded-lg border ${k !== "eggs" && nemTracker[k] >= 7 ? 'bg-[var(--error)]/15 border-[var(--error)]' : 'bg-[var(--secondary)] border-[var(--border)]'}">
            <span><strong>${lbl}:</strong> ${nemTracker[k]}${k !== "eggs" ? " / 8" : ""}</span>
            <div class="flex gap-1">
              <button type="button" data-nem-adj="${k}:-1" class="w-6 h-6 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">−</button>
              <button type="button" data-nem-adj="${k}:1" class="w-6 h-6 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">+</button>
            </div>
          </div>
        `).join("")}
        <button id="nemPodsBtn" type="button" class="w-full py-1.5 rounded-lg border font-semibold cursor-pointer ${nemTracker.podsUnlocked ? 'bg-[var(--success)]/15 border-[var(--success)] text-[var(--success)]' : 'bg-[var(--secondary)] border-[var(--border)]'}">Záchranné moduly: ${nemTracker.podsUnlocked ? "ODOMKNUTÉ" : "ZAMKNUTÉ"}</button>
      </div>
    </div>

    ${nemTracker.lastLog ? `<div class="p-3 rounded-xl bg-[var(--secondary)] border border-[var(--border)] text-xs sm:text-sm leading-relaxed"><strong>Log Terminálu:</strong> ${escapeHtml(nemTracker.lastLog)}</div>` : ""}
  `;

  root.querySelector("#nemPlayersSel").addEventListener("change", e => {
    resetNemesisBag(Number(e.target.value));
    nemTracker.lastLog = `Vak inicializovaný pre ${nemTracker.players} hráčov (${nemTracker.bag.length} žetónov).`;
    renderNemesisShipTerminal(root);
  });
  root.querySelector("#nemResetShipBtn").addEventListener("click", () => {
    nemTracker.time = 15; nemTracker.selfDestruct = null; nemTracker.fire = 0; nemTracker.malfunction = 0; nemTracker.podsUnlocked = false; nemTracker.eggs = 5; nemTracker.lastLog = "Loď Nemesis resetovaná do štartovného stavu.";
    resetNemesisBag(nemTracker.players);
    renderNemesisShipTerminal(root);
  });
  root.querySelector("#nemNextTurnBtn").addEventListener("click", () => {
    if (nemTracker.time > 0) nemTracker.time--;
    if (nemTracker.selfDestruct !== null && nemTracker.selfDestruct > 0) {
      nemTracker.selfDestruct--;
      if (nemTracker.selfDestruct <= 3) nemTracker.podsUnlocked = true;
    }
    nemTracker.lastLog = `Fáza udalostí: Čas = ${nemTracker.time}${nemTracker.selfDestruct !== null ? `, Autodeštrukcia = ${nemTracker.selfDestruct}` : ""}. Nezabudni: Útok votrelcov → Oheň → Karta udalosti → Vývoj vaku!`;
    renderNemesisShipTerminal(root);
  });
  root.querySelector("#nemSdToggleBtn").addEventListener("click", () => {
    if (nemTracker.selfDestruct === null) {
      nemTracker.selfDestruct = 6;
      nemTracker.lastLog = "Autodeštrukcia SPUSTENÁ na poli 6! (Na poli 3 už nepôjde zastaviť.)";
    } else if (nemTracker.selfDestruct > 3) {
      nemTracker.selfDestruct = null;
      nemTracker.lastLog = "Autodeštrukcia úspešne ZASTAVENÁ.";
    } else {
      nemTracker.lastLog = "CHYBA: Autodeštrukcia je už na žltom poli (≤3) — nedá sa zastaviť!";
    }
    renderNemesisShipTerminal(root);
  });
  root.querySelector("#nemDrawEncBtn").addEventListener("click", () => {
    if (!nemTracker.bag.length) { nemTracker.lastLog = "Vak je prázdny!"; renderNemesisShipTerminal(root); return; }
    const idx = Math.floor(Math.random() * nemTracker.bag.length);
    const tok = nemTracker.bag.splice(idx, 1)[0];
    if (tok.type === "blank") {
      if (nemTracker.bag.length === 0) nemTracker.bag.push({ type: "adult", label: "Dospelý (Adult)", num: 3 });
      nemTracker.bag.push(tok);
      nemTracker.lastLog = "ENCOUNTER → Prázdny žetón (Blank)! Polož Hluk do KAŽDEJ chodby pri miestnosti. Blank vrátený do vaku.";
    } else {
      nemTracker.lastLog = `ENCOUNTER → ${tok.label} (číslo Prekvapenia: ${tok.num})! Zmaž Hluk pri miestnosti, polož figúrku. Ak máš v ruke < ${tok.num} kariet → PREKVAPIVÝ ÚTOK!`;
    }
    renderNemesisShipTerminal(root);
  });
  root.querySelector("#nemBagDevBtn").addEventListener("click", () => {
    if (!nemTracker.bag.length) { nemTracker.lastLog = "Vak je prázdny!"; renderNemesisShipTerminal(root); return; }
    const idx = Math.floor(Math.random() * nemTracker.bag.length);
    const tok = nemTracker.bag.splice(idx, 1)[0];
    if (tok.type === "larva") {
      nemTracker.bag.push({ type: "adult", label: "Dospelý (Adult)", num: 3 });
      nemTracker.lastLog = "VÝVOJ VAKU → Larva vyradená, do vaku pridaný 1 Dospelý (Adult)!";
    } else if (tok.type === "creeper") {
      nemTracker.bag.push({ type: "breeder", label: "Ploditeľ (Breeder)", num: 4 });
      nemTracker.lastLog = "VÝVOJ VAKU → Plazivec vyradený, do vaku pridaný 1 Ploditeľ (Breeder)!";
    } else if (tok.type === "adult" || tok.type === "breeder") {
      nemTracker.bag.push(tok);
      nemTracker.lastLog = `VÝVOJ VAKU → ${tok.label}: VŠETCI hráči mimo boja hádžu v poradí na Hluk! Žetón vrátený do vaku.`;
    } else if (tok.type === "queen") {
      nemTracker.bag.push(tok);
      nemTracker.eggs = Math.min(8, nemTracker.eggs + 1);
      nemTracker.lastLog = "VÝVOJ VAKU → Kráľovná: ak je niekto v Hniezde → Encounter s Kráľovnou! Inak pridané +1 Vajce na Dosku votrelcov. Žetón vrátený.";
    } else {
      nemTracker.bag.push(tok);
      nemTracker.bag.push({ type: "adult", label: "Dospelý (Adult)", num: 3 });
      nemTracker.lastLog = "VÝVOJ VAKU → Prázdny (Blank): Do vaku pridaný 1 Dospelý (Adult) a Blank vrátený späť!";
    }
    renderNemesisShipTerminal(root);
  });
  root.querySelectorAll("[data-nem-adj]").forEach(btn => btn.addEventListener("click", () => {
    const [k, d] = btn.dataset.nemAdj.split(":");
    nemTracker[k] = Math.max(0, Math.min(9, nemTracker[k] + Number(d)));
    renderNemesisShipTerminal(root);
  }));
  root.querySelector("#nemPodsBtn").addEventListener("click", () => {
    nemTracker.podsUnlocked = !nemTracker.podsUnlocked;
    renderNemesisShipTerminal(root);
  });
}

function renderCcTacticalTracker(root) {
  const sdActive = ccTracker.time >= ccTracker.suddenDeath;
  const vpLeader = ccTracker.vp > 0 ? `Os (Axis) +${ccTracker.vp}` : ccTracker.vp < 0 ? `Spojenci (Allies) +${Math.abs(ccTracker.vp)}` : `Remíza 0 (vyhráva ${ccTracker.initiative})`;

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Živá pomôcka pri stole · Track Display</div>
        <h2 class="text-base font-bold">Taktický Tracker: Čas (Time!), Sudden Death, VP &amp; Iniciatíva</h2>
        <p class="text-xs text-[var(--muted-foreground)]">Sleduj Time Track, automatickú kontrolu Sudden Death, preťahovanie VP a držiteľa karty Iniciatívy.</p>
      </div>
      <button id="ccResetTrackBtn" type="button" class="self-start sm:self-auto text-xs font-medium px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Nový scenár</button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
      <!-- Time & Sudden Death -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-bold text-sm">Time Track</span>
          <span class="font-mono font-black text-base ${sdActive ? 'text-[var(--error)]' : 'text-[var(--primary)]'}">Čas: ${ccTracker.time} (SD: ${ccTracker.suddenDeath})</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button id="ccTimeAdvBtn" type="button" class="flex-1 text-xs font-semibold px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">+1 Time! (6 krokov)</button>
          <button id="ccSdMinusBtn" type="button" class="px-2 py-1 rounded bg-[var(--secondary)] border border-[var(--border)] cursor-pointer" title="Znížiť Sudden Death">SD−</button>
          <button id="ccSdPlusBtn" type="button" class="px-2 py-1 rounded bg-[var(--secondary)] border border-[var(--border)] cursor-pointer" title="Zvýšiť Sudden Death">SD+</button>
        </div>
        ${sdActive ? `<div class="p-2 rounded bg-[var(--error)]/15 border border-[var(--error)]/40 font-semibold">Sudden Death AKTÍVNY! Hod &lt; ${ccTracker.time} ukončí hru!</div>` : ""}
        ${ccTracker.lastTimeNote ? `<div class="p-2 rounded bg-[var(--secondary)] border border-[var(--border)] leading-relaxed">${escapeHtml(ccTracker.lastTimeNote)}</div>` : ""}
      </div>

      <!-- VP Tug-of-War & Initiative -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-bold text-sm">VP &amp; Iniciatíva</span>
          <span class="font-mono font-bold text-[var(--warning)]">${vpLeader}</span>
        </div>
        <div class="flex items-center justify-between gap-1.5">
          <button id="ccVpAlliesBtn" type="button" class="flex-1 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] font-semibold cursor-pointer">← Allies +1 VP</button>
          <button id="ccVpAxisBtn" type="button" class="flex-1 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] font-semibold cursor-pointer">Axis +1 VP →</button>
        </div>
        <div class="flex items-center justify-between p-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)]">
          <span>Iniciatíva: <strong>${ccTracker.initiative}</strong></span>
          <button id="ccPassInitBtn" type="button" class="px-2.5 py-1 rounded bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">Podať (Reroll)</button>
        </div>
      </div>

      <!-- Casualty / Surrender Track -->
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2.5">
        <div class="font-bold text-sm">Straty (Casualty / Surrender)</div>
        ${[["axis", "Os (Axis)", "axisCas", "axisSurrender"], ["allies", "Spojenci (Allies)", "alliesCas", "alliesSurrender"]].map(([id, lbl, ck, sk]) => `
          <div class="flex items-center justify-between p-2 rounded-lg border ${ccTracker[ck] >= ccTracker[sk] ? 'bg-[var(--error)]/15 border-[var(--error)]' : 'bg-[var(--secondary)] border-[var(--border)]'}">
            <span><strong>${lbl}:</strong> ${ccTracker[ck]} / ${ccTracker[sk]}${ccTracker[ck] >= ccTracker[sk] ? " (SURRENDER!)" : ""}</span>
            <div class="flex gap-1">
              <button type="button" data-cc-cas="${ck}:-1" class="w-6 h-6 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">−</button>
              <button type="button" data-cc-cas="${ck}:1" class="w-6 h-6 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">+</button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  root.querySelector("#ccResetTrackBtn").addEventListener("click", () => {
    Object.assign(ccTracker, { time: 0, suddenDeath: 8, vp: 0, initiative: "Axis", axisCas: 0, alliesCas: 0, lastTimeNote: "" });
    renderCcTacticalTracker(root);
  });
  root.querySelector("#ccTimeAdvBtn").addEventListener("click", () => {
    ccTracker.time++;
    let note = `Čas posunutý na ${ccTracker.time}: 1) Zamiešaj balíček · 2) `;
    if (ccTracker.time >= ccTracker.suddenDeath) {
      const sdRoll = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 2;
      note += `SD hod = ${sdRoll} (${sdRoll < ccTracker.time ? "KONIEC HRY!" : "hra pokračuje"}) · `;
    } else {
      note += "SD ešte neaktívny · ";
    }
    note += "3) Obranca +1 VP · 4) Zmaž 1 Smoke · 5) Posily · 6) Dig In.";
    ccTracker.lastTimeNote = note;
    renderCcTacticalTracker(root);
  });
  root.querySelector("#ccSdMinusBtn").addEventListener("click", () => { ccTracker.suddenDeath = Math.max(1, ccTracker.suddenDeath - 1); renderCcTacticalTracker(root); });
  root.querySelector("#ccSdPlusBtn").addEventListener("click", () => { ccTracker.suddenDeath = Math.min(15, ccTracker.suddenDeath + 1); renderCcTacticalTracker(root); });
  root.querySelector("#ccVpAlliesBtn").addEventListener("click", () => { ccTracker.vp--; renderCcTacticalTracker(root); });
  root.querySelector("#ccVpAxisBtn").addEventListener("click", () => { ccTracker.vp++; renderCcTacticalTracker(root); });
  root.querySelector("#ccPassInitBtn").addEventListener("click", () => { ccTracker.initiative = ccTracker.initiative === "Axis" ? "Allies" : "Axis"; renderCcTacticalTracker(root); });
  root.querySelectorAll("[data-cc-cas]").forEach(btn => btn.addEventListener("click", () => {
    const [k, d] = btn.dataset.ccCas.split(":");
    ccTracker[k] = Math.max(0, ccTracker[k] + Number(d));
    renderCcTacticalTracker(root);
  }));
}

function drawHouseHagalCard() {
  if (!rivalToolState.deck.length) resetHagalDeck();
  const card = rivalToolState.deck.pop();
  rivalToolState.discard.push(card);
  if (card.reshuffle) {
    resetHagalDeck();
  }
  return card;
}

function autoSpendRival(rival) {
  const actions = [];
  if (!rival.hasSm) {
    const total = rival.solari + rival.spice + rival.intrigue + rival.water;
    if (total >= rival.smValue) {
      let need = rival.smValue;
      for (const k of ["solari", "spice", "intrigue", "water"]) {
        const take = Math.min(rival[k], need);
        rival[k] -= take;
        need -= take;
      }
      rival.hasSm = true;
      actions.push(localizeText(`Získal Swordmastera (minul ${rival.smValue} zdrojov)!`));
    }
  }
  if (rival.hasSm) {
    while (rival.solari >= 7) { rival.solari -= 7; rival.vp++; actions.push("+1★ (7 Solari)"); }
    while (rival.spice >= 7) { rival.spice -= 7; rival.vp++; actions.push(localizeText("+1★ (7 Korenia)")); }
    while (rival.intrigue >= 3) { rival.intrigue -= 3; rival.vp++; actions.push("+1★ (3 Intrigy)"); }
    while (rival.water >= 3) { rival.water -= 3; rival.vp++; actions.push("+1★ (3 Vody)"); }
  }
  rival.log = actions.length ? actions.join(" · ") : (rival.hasSm ? "Zatiaľ nemá dosť na 1★ (7 Solari / 7 Korenia / 3 Intrigy / 3 Vody)." : `Chýba ešte ${Math.max(0, rival.smValue - (rival.solari + rival.spice + rival.intrigue + rival.water))} zdrojov na Swordmastera.`);
}

function renderDuneRivalTool(root) {
  const activeRivals = rivalToolState.mode === "1p" ? rivalToolState.rivals : [rivalToolState.rivals[0]];
  const drawn = rivalToolState.lastDrawn;
  const cFlip = rivalToolState.lastCombatFlip;

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Živá pomôcka pri stole · 1–2 hráči (Rivals)</div>
        <h2 class="text-base font-bold">Digitálny House Hagal &amp; Tracker Rivalov</h2>
        <p class="text-xs text-[var(--muted-foreground)]">Otáčaj karty House Hagal, počítaj bojové meče a automaticky míňaj zdroje Rivala na Swordmastera a body (★).</p>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <div class="inline-flex p-0.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs">
          <button type="button" data-rival-mode="2p" data-active="${rivalToolState.mode === "2p"}" class="pill-btn px-2.5 py-1 rounded-md font-medium cursor-pointer">2 hráči (1 Rival)</button>
          <button type="button" data-rival-mode="1p" data-active="${rivalToolState.mode === "1p"}" class="pill-btn px-2.5 py-1 rounded-md font-medium cursor-pointer">1 hráč (2 Rivali)</button>
        </div>
        <label class="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] px-2 cursor-pointer">
          <input id="brutalCb" type="checkbox" ${rivalToolState.brutalEscalation ? "checked" : ""} class="accent-[var(--primary)]" />
          Brutal Escalation (2 karty v III)
        </label>
      </div>
    </div>

    <!-- House Hagal Deck Controls -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
      <div class="md:col-span-7 rounded-xl bg-[var(--background)] border border-[var(--border)] p-3.5 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button id="drawHagalBtn" type="button" class="text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Otočiť kartu House Hagal</button>
            <button id="reshuffleHagalBtn" type="button" class="text-xs font-medium px-2.5 py-2 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Zamiešať (${rivalToolState.deck.length})</button>
          </div>
          <span class="text-xs font-mono text-[var(--muted-foreground)]">Zostáva: ${rivalToolState.deck.length} kariet</span>
        </div>
        ${drawn ? `
          <div class="p-3 rounded-lg border ${drawn.placeSpy || drawn.reshuffle ? 'bg-[var(--warning)]/10 border-[var(--warning)]/40' : 'bg-[var(--secondary)] border-[var(--border)]'} space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm">${escapeHtml(currentLang === "cz" ? drawn.spaceCz : drawn.space)}</span>
              ${drawn.combat ? `<span class="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--error)]/15 text-[var(--error)]">Combat ⚔</span>` : ""}
            </div>
            <p class="text-xs text-[var(--foreground)]">${escapeHtml(localizeText(drawn.effect))}</p>
          </div>
        ` : `<div class="text-xs text-[var(--muted-foreground)] p-2">Klikni na „Otočiť kartu House Hagal“ pre ťah Rivala.</div>`}
      </div>

      <div class="md:col-span-5 rounded-xl bg-[var(--background)] border border-[var(--border)] p-3.5 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Fáza 3 · Combat bonus</span>
          <button id="flipCombatSwordsBtn" type="button" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">⚔ Otočiť meče (${rivalToolState.brutalEscalation ? "2 karty" : "1 karta"})</button>
        </div>
        ${cFlip ? `
          <div class="p-3 rounded-lg bg-[var(--secondary)] border border-[var(--border)] flex items-center justify-between">
            <div class="text-xs text-[var(--muted-foreground)]">${cFlip.cards.map(c => `${c.swords}⚔`).join(" + ")}</div>
            <div class="text-lg font-black text-[var(--error)]">+${cFlip.total} sily</div>
          </div>
        ` : `<div class="text-xs text-[var(--muted-foreground)] p-2">Na začiatku Fázy 3 otoč za bojujúceho Rivala bonusové meče.</div>`}
      </div>
    </div>

    <!-- Rival Resource & VP Auto-Trackers -->
    <div class="grid grid-cols-1 ${activeRivals.length > 1 ? 'md:grid-cols-2' : ''} gap-3">
      ${activeRivals.map((r, idx) => {
        const totalRes = r.solari + r.spice + r.intrigue + r.water;
        return `
          <div class="rounded-xl bg-[var(--background)] border border-[var(--border)] p-3.5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="font-bold text-sm">${escapeHtml(r.name)}</span>
                <span class="text-xs px-2 py-0.5 rounded-full ${r.hasSm ? 'bg-[var(--success)]/15 text-[var(--success)]' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'}">${r.hasSm ? localizeText("Má Swordmastera") : `SM hodnota: ${r.smValue} (${totalRes}/${r.smValue})`}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" data-r-adj="${idx}:vp:-1" class="w-6 h-6 rounded bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold cursor-pointer">−</button>
                <span class="text-sm font-black text-[var(--warning)] font-mono px-1">${r.vp}★</span>
                <button type="button" data-r-adj="${idx}:vp:1" class="w-6 h-6 rounded bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold cursor-pointer">+</button>
              </div>
            </div>

            <div class="grid grid-cols-5 gap-1.5 text-center text-xs">
              ${[["solari", "Solari"], ["spice", localizeText("Korenie")], ["intrigue", "Intrigy"], ["water", "Voda"], ["spies", localizeText("Špióni")]].map(([k, lbl]) => `
                <div class="p-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] space-y-1">
                  <div class="text-[var(--muted-foreground)] truncate">${escapeHtml(lbl)}</div>
                  <div class="font-mono font-bold text-sm">${r[k]}</div>
                  <div class="flex justify-center gap-1">
                    <button type="button" data-r-adj="${idx}:${k}:-1" class="w-5 h-5 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">−</button>
                    <button type="button" data-r-adj="${idx}:${k}:1" class="w-5 h-5 rounded bg-[var(--card)] border border-[var(--border)] cursor-pointer">+</button>
                  </div>
                </div>
              `).join("")}
            </div>

            ${r.spies >= 3 ? `
              <div class="p-2.5 rounded-lg bg-[var(--warning)]/15 border border-[var(--warning)]/40 flex items-center justify-between gap-2 text-xs">
                <span><strong>3. Špión!</strong> Spusti <strong>${escapeHtml(localizeText("Scheme"))}</strong> a odvolaj 2 Špiónov!</span>
                <button type="button" data-r-scheme="${idx}" class="shrink-0 px-2.5 py-1 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">Odvolať 2</button>
              </div>
            ` : ""}

            <div class="flex flex-wrap items-center justify-between gap-2">
              <button type="button" data-r-autospend="${idx}" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 cursor-pointer">Auto-minúť na SM / ★</button>
              <button type="button" data-r-reset="${idx}" class="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Reset</button>
            </div>
            ${r.log ? `<div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(r.log)}</div>` : ""}
          </div>
        `;
      }).join("")}
    </div>
  `;

  root.querySelectorAll("[data-rival-mode]").forEach(b => b.addEventListener("click", () => { rivalToolState.mode = b.dataset.rivalMode; resetHagalDeck(); rivalToolState.lastDrawn = null; renderDuneRivalTool(root); }));
  root.querySelector("#brutalCb").addEventListener("change", e => { rivalToolState.brutalEscalation = e.target.checked; renderDuneRivalTool(root); });
  root.querySelector("#drawHagalBtn").addEventListener("click", () => { rivalToolState.lastDrawn = drawHouseHagalCard(); renderDuneRivalTool(root); });
  root.querySelector("#reshuffleHagalBtn").addEventListener("click", () => { resetHagalDeck(); rivalToolState.lastDrawn = null; renderDuneRivalTool(root); });
  root.querySelector("#flipCombatSwordsBtn").addEventListener("click", () => {
    const n = rivalToolState.brutalEscalation ? 2 : 1;
    const cards = [];
    for (let i = 0; i < n; i++) {
      let c = drawHouseHagalCard();
      if (c.reshuffle) c = drawHouseHagalCard();
      cards.push(c);
    }
    rivalToolState.lastCombatFlip = { cards, total: cards.reduce((s, c) => s + (c.swords || 0), 0) };
    renderDuneRivalTool(root);
  });
  root.querySelectorAll("[data-r-adj]").forEach(btn => btn.addEventListener("click", () => {
    const [idx, k, d] = btn.dataset.rAdj.split(":");
    const r = rivalToolState.rivals[Number(idx)];
    const maxVal = k === "spies" ? 3 : 30;
    r[k] = Math.max(0, Math.min(maxVal, r[k] + Number(d)));
    renderDuneRivalTool(root);
  }));
  root.querySelectorAll("[data-r-scheme]").forEach(btn => btn.addEventListener("click", () => {
    const r = rivalToolState.rivals[Number(btn.dataset.rScheme)];
    r.spies = Math.max(0, r.spies - 2);
    r.log = localizeText("Scheme spustené — 2 Špióni vrátení do zásoby.");
    renderDuneRivalTool(root);
  }));
  root.querySelectorAll("[data-r-autospend]").forEach(btn => btn.addEventListener("click", () => {
    autoSpendRival(rivalToolState.rivals[Number(btn.dataset.rAutospend)]);
    renderDuneRivalTool(root);
  }));
  root.querySelectorAll("[data-r-reset]").forEach(btn => btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.rReset);
    rivalToolState.rivals[idx] = { name: `Rival ${idx + 1}`, vp: 0, smValue: idx === 0 ? 8 : 9, hasSm: false, solari: 0, spice: 0, intrigue: 0, water: 1, spies: 0, log: "" };
    renderDuneRivalTool(root);
  }));
}

function renderKotTableTracker(root) {
  const activeMonsters = kotTracker.filter(m => m.active);
  const aliveMonsters = activeMonsters.filter(m => m.hp > 0);
  const bayOpen = aliveMonsters.length >= 5;
  // Auto-evict Tokyo Bay if alive count drops below 5!
  if (!bayOpen) {
    kotTracker.forEach(m => { if (m.zone === "bay") m.zone = "outside"; });
  }
  const winner = aliveMonsters.find(m => m.vp >= 20) || (activeMonsters.length >= 2 && aliveMonsters.length === 1 ? aliveMonsters[0] : null);

  root.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--card-border)] pb-3">
      <div>
        <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Živá pomôcka pri stole · 2–6 hráčov</div>
        <h2 class="text-base font-bold">Počítadlo životov (♥), bodov (★), energie (⚡) a Tokia</h2>
        <p class="text-xs text-[var(--muted-foreground)]">Tokyo Bay sa automaticky odomkne pre 5–6 živých príšer a pri poklese na ≤4 príšeru vykáže.</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-xs px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)]">${bayOpen ? "Tokyo City + Bay aktívne" : "Len Tokyo City (≤4 živých)"}</span>
        <button id="resetKotTrackerBtn" type="button" class="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Nová hra</button>
      </div>
    </div>

    ${winner ? `<div class="p-3 rounded-xl bg-[var(--success)]/15 border border-[var(--success)] font-bold text-sm">🏆 Víťaz hry: ${escapeHtml(winner.name)} (${winner.vp >= 20 ? "20★!" : "Posledná preživšia príšera!"})</div>` : ""}

    <div class="flex flex-wrap gap-1.5 text-xs">
      <span class="text-[var(--muted-foreground)] self-center mr-1">Hráči v hre:</span>
      ${kotTracker.map((m, i) => `
        <button type="button" data-kot-toggle="${i}" data-active="${m.active}" class="pill-btn px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] cursor-pointer">${escapeHtml(m.name)}</button>
      `).join("")}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      ${kotTracker.map((m, i) => {
        if (!m.active) return "";
        const dead = m.hp <= 0;
        const inTokyo = m.zone === "city" || m.zone === "bay";
        return `
          <div class="rounded-xl p-3.5 border space-y-2.5 ${dead ? 'opacity-50 bg-[var(--secondary)] border-[var(--border)]' : inTokyo ? 'bg-[var(--primary)]/10 border-[var(--primary)]' : 'bg-[var(--background)] border-[var(--border)]'}">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm">${escapeHtml(m.name)}</span>
              <span class="text-xs px-2 py-0.5 rounded-full ${dead ? 'bg-[var(--error)]/15 text-[var(--error)]' : inTokyo ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'}">${dead ? "Vyradený" : m.zone === "city" ? "Tokyo City" : m.zone === "bay" ? "Tokyo Bay" : "Mimo Tokia"}</span>
            </div>

            <div class="grid grid-cols-3 gap-1.5 text-center text-xs">
              ${[["hp", "♥", "text-[var(--error)]"], ["vp", "★", "text-[var(--warning)]"], ["energy", "⚡", "text-[var(--success)]"]].map(([k, sym, cls]) => `
                <div class="p-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] space-y-1">
                  <div class="font-bold ${cls}">${sym}</div>
                  <div class="font-mono font-black text-base">${m[k]}</div>
                  <div class="flex justify-center gap-1">
                    <button type="button" data-kot-adj="${i}:${k}:-1" class="w-6 h-6 rounded bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">−</button>
                    <button type="button" data-kot-adj="${i}:${k}:1" class="w-6 h-6 rounded bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">+</button>
                  </div>
                </div>
              `).join("")}
            </div>

            ${!dead ? `
              <div class="flex flex-wrap gap-1.5 text-xs">
                ${m.zone !== "city" ? `<button type="button" data-kot-zone="${i}:city" class="px-2 py-1 rounded-md bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Do City (+1★)</button>` : ""}
                ${bayOpen && m.zone !== "bay" ? `<button type="button" data-kot-zone="${i}:bay" class="px-2 py-1 rounded-md bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer">Do Bay (+1★)</button>` : ""}
                ${inTokyo ? `<button type="button" data-kot-start="${i}" class="px-2 py-1 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold cursor-pointer">Štart (+2★)</button><button type="button" data-kot-zone="${i}:outside" class="px-2 py-1 rounded-md bg-[var(--secondary)] border border-[var(--border)] cursor-pointer">Ústup</button>` : ""}
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}
    </div>
  `;

  root.querySelector("#resetKotTrackerBtn").addEventListener("click", () => {
    kotTracker = JSON.parse(JSON.stringify(KOT_DEFAULT_MONSTERS));
    saveKotTracker();
    renderKotTableTracker(root);
  });
  root.querySelectorAll("[data-kot-toggle]").forEach(btn => btn.addEventListener("click", () => {
    const m = kotTracker[Number(btn.dataset.kotToggle)];
    m.active = !m.active;
    if (!m.active) m.zone = "outside";
    saveKotTracker();
    renderKotTableTracker(root);
  }));
  root.querySelectorAll("[data-kot-adj]").forEach(btn => btn.addEventListener("click", () => {
    const [i, k, d] = btn.dataset.kotAdj.split(":");
    const m = kotTracker[Number(i)];
    const maxV = k === "hp" ? 12 : k === "vp" ? 20 : 30;
    m[k] = Math.max(0, Math.min(maxV, m[k] + Number(d)));
    if (m.hp === 0) m.zone = "outside";
    saveKotTracker();
    renderKotTableTracker(root);
  }));
  root.querySelectorAll("[data-kot-zone]").forEach(btn => btn.addEventListener("click", () => {
    const [i, z] = btn.dataset.kotZone.split(":");
    const idx = Number(i);
    if (z === "city" || z === "bay") {
      kotTracker.forEach(x => { if (x.zone === z) x.zone = "outside"; });
      kotTracker[idx].zone = z;
      kotTracker[idx].vp = Math.min(20, kotTracker[idx].vp + 1);
    } else {
      kotTracker[idx].zone = "outside";
    }
    saveKotTracker();
    renderKotTableTracker(root);
  }));
  root.querySelectorAll("[data-kot-start]").forEach(btn => btn.addEventListener("click", () => {
    const m = kotTracker[Number(btn.dataset.kotStart)];
    m.vp = Math.min(20, m.vp + 2);
    saveKotTracker();
    renderKotTableTracker(root);
  }));
}

function renderQuickPlay() {
  const qt = currentGame.quickTurn;
  document.getElementById("quickTurnStrip").innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-base font-bold">${escapeHtml(localizeText(qt.title))}</h2>
      <span class="text-xs text-[var(--muted-foreground)]">${escapeHtml(localizeText(qt.note))}</span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
      ${qt.steps.map(s => `
        <div class="p-3 rounded-lg bg-[var(--secondary)] border border-[var(--border)] space-y-1">
          <div class="text-xs font-bold text-[var(--primary)]">${escapeHtml(localizeText(s.tag))}</div>
          <div class="font-semibold text-sm">${escapeHtml(localizeText(s.title))}</div>
          <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${linkifyGlossary(localizeText(s.desc))}</p>
        </div>
      `).join("")}
    </div>
  `;

  document.getElementById("quickReferenceGrid").innerHTML = (currentGame.quickCards || []).map(card => `
    <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 space-y-3">
      <h2 class="text-base font-bold">${escapeHtml(localizeText(card.title))}</h2>
      <div class="space-y-2 text-xs">
        ${card.items.map(it => `
          <div class="flex items-start gap-3 p-2.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)]">
            <span class="font-mono font-bold text-xs px-2 py-1 rounded bg-[var(--card)] border border-[var(--border)] shrink-0 ${it.badgeClass || ''}">${escapeHtml(it.badge)}</span>
            <div class="min-w-0">
              <div class="font-semibold text-sm">${escapeHtml(localizeText(it.title))}</div>
              <p class="text-[var(--muted-foreground)] leading-relaxed">${linkifyGlossary(localizeText(it.text), true)}</p>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");

  renderQuickVisualStrip();
  renderScenarios();
}

function renderQuickVisualStrip() {
  const box = document.getElementById("quickVisualStrip");
  const keys = (currentGame.mediaMap || {}).quickVisuals || [];
  if (!keys.length) { box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  box.innerHTML = `
    <div>
      <h2 class="text-base font-bold">${escapeHtml(t("visualCheatTitle"))}</h2>
      <p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(t("visualCheatDesc"))}</p>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">${keys.map(k => figureCardHtml(k, true)).join("")}</div>
  `;
  bindZoomButtons(box);
}

function renderScenarios() {
  const btns = document.getElementById("scenarioButtons");
  const list = currentGame.scenarios || [];
  if (!list.find(s => s.id === activeScenarioId) && list.length) activeScenarioId = list[0].id;
  btns.innerHTML = list.map(sc => `<button type="button" data-sc-id="${sc.id}" data-active="${sc.id === activeScenarioId}" class="pill-btn text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] transition cursor-pointer text-left">${escapeHtml(localizeText(sc.label))}</button>`).join("");
  btns.querySelectorAll("[data-sc-id]").forEach(b => b.addEventListener("click", () => { activeScenarioId = b.dataset.scId; renderScenarios(); }));
  const cur = list.find(s => s.id === activeScenarioId) || list[0];
  if (!cur) return;
  document.getElementById("scenarioOutput").innerHTML = `
    <div class="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Verdikt pravidiel</div>
    <div class="text-sm sm:text-base font-bold">${linkifyGlossary(localizeText(cur.verdict))}</div>
    <p class="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">${linkifyGlossary(localizeText(cur.detail))}</p>
    <div class="text-xs text-[var(--muted-foreground)] pt-1 border-t border-[var(--card-border)]">Zdroj: ${escapeHtml(cur.ref)}</div>
  `;
}

// ============================================================================
// TAB 5 & 6: FULL RULES & FAQ
// ============================================================================
function renderRules(openAll = null) {
  document.getElementById("rulesTitleHeader").textContent = `Kompletné pravidlá — ${currentGame.id === "dune-imperium-uprising" ? t("duneTitle") : currentGame.title}`;
  document.getElementById("rulesSourceHeader").textContent = `Spracované priamo podľa oficiálneho rulebooku (${currentGame.source}).`;
  const container = document.getElementById("rulesAccordionList");
  const chMedia = (currentGame.mediaMap || {}).chapters || {};
  container.innerHTML = currentGame.chapters.map((ch, idx) => `
    <details id="${ch.id}" ${openAll === true || (openAll === null && idx === 0) ? "open" : ""} class="group rounded-xl bg-[var(--card)] border border-[var(--border)] overflow-hidden">
      <summary class="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-[var(--secondary)]/60 transition list-none">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-xs font-mono px-2 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] shrink-0">${escapeHtml(ch.page)}</span>
          <span class="font-bold text-sm sm:text-base truncate">${escapeHtml(localizeText(ch.title))}</span>
        </div>
        <svg class="w-4 h-4 text-[var(--muted-foreground)] shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </summary>
      <div class="px-4 pb-4 pt-2 border-t border-[var(--card-border)] space-y-3">
        ${ch.blocks.map(b => `<div class="space-y-1"><h3 class="text-xs sm:text-sm font-bold text-[var(--primary)]">${escapeHtml(localizeText(b.heading))}</h3><p class="text-xs sm:text-sm text-[var(--foreground)] whitespace-pre-line leading-relaxed">${linkifyGlossary(localizeText(b.text))}</p></div>`).join("")}
        ${(chMedia[ch.id] && chMedia[ch.id].length) ? `<div class="pt-2 grid grid-cols-1 ${chMedia[ch.id].length > 1 ? 'sm:grid-cols-2' : ''} gap-3">${chMedia[ch.id].map(k => figureCardHtml(k, false)).join("")}</div>` : ""}
      </div>
    </details>
  `).join("");
  bindZoomButtons(container);
}
document.getElementById("expandAllRulesBtn").addEventListener("click", () => renderRules(true));
document.getElementById("collapseAllRulesBtn").addEventListener("click", () => renderRules(false));

function renderFaqVisualRefBar() {
  const bar = document.getElementById("faqVisualRefBar");
  const keys = (currentGame.mediaMap || {}).faqRefs || [];
  if (!keys.length) { bar.innerHTML = ""; return; }
  bar.innerHTML = `
    <span class="text-xs text-[var(--muted-foreground)] self-center mr-1">${escapeHtml(t("faqRefsLabel"))}</span>
    ${keys.map(k => { const img = getImageObj(k); return img ? `<button type="button" data-zoom-img="${escapeHtml(k)}" class="text-xs px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition cursor-pointer">${escapeHtml(img.title)}</button>` : ""; }).join("")}
  `;
  bindZoomButtons(bar);
}

function renderFaqCategories() {
  document.getElementById("faqTitleHeader").textContent = `FAQ & Oficiálne výklady — ${currentGame.id === "dune-imperium-uprising" ? t("duneTitle") : currentGame.title}`;
  document.getElementById("faqSubtitleHeader").textContent = `Najčastejšie otázky počas hry a oficiálne výklady z pravidiel (${currentGame.faqs.length} položiek).`;
  const cats = ["Všetko", ...Array.from(new Set(currentGame.faqs.map(f => f.category)))];
  const container = document.getElementById("faqCategoryPills");
  container.innerHTML = cats.map(c => `<button type="button" data-faq-cat="${escapeHtml(c)}" data-active="${c === activeFaqCategory}" class="pill-btn shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] transition cursor-pointer whitespace-nowrap">${escapeHtml(c)}</button>`).join("");
  container.querySelectorAll("[data-faq-cat]").forEach(btn => btn.addEventListener("click", () => { activeFaqCategory = btn.dataset.faqCat; renderFaqCategories(); renderFaqList(); }));
}

function renderFaqList() {
  const q = document.getElementById("faqFilterInput").value.trim();
  const qNorm = normalizeText(q);
  const filtered = currentGame.faqs.filter(f => {
    if (activeFaqCategory !== "Všetko" && f.category !== activeFaqCategory) return false;
    if (!qNorm) return true;
    const hay = normalizeText(`${f.q} ${f.a} ${localizeText(f.q)} ${localizeText(f.a)} ${(f.keywords || []).join(" ")} ${f.badge || ""}`);
    return qNorm.split(/\s+/).every(tok => hay.includes(tok));
  });
  document.getElementById("faqCountBadge").textContent = String(currentGame.faqs.length);
  const container = document.getElementById("faqList");
  if (!filtered.length) {
    container.innerHTML = `<div class="p-6 text-center text-xs text-[var(--muted-foreground)] rounded-xl bg-[var(--card)] border border-[var(--border)]">Nenašli sa žiadne FAQ položky pre „${escapeHtml(q)}“.</div>`;
    return;
  }
  container.innerHTML = filtered.map(f => `
    <details id="${f.id}" ${qNorm ? "open" : ""} class="group rounded-xl bg-[var(--card)] border border-[var(--border)] overflow-hidden">
      <summary class="flex items-start justify-between gap-3 px-4 py-3 cursor-pointer select-none hover:bg-[var(--secondary)]/60 transition list-none">
        <div class="space-y-1 min-w-0">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]">${escapeHtml(f.category)}</span>
            ${f.badge ? `<span class="text-xs px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-medium">${escapeHtml(f.badge)}</span>` : ""}
          </div>
          <div class="text-xs sm:text-sm font-semibold">${highlightMatch(localizeText(f.q), q)}</div>
        </div>
        <svg class="w-4 h-4 text-[var(--muted-foreground)] shrink-0 mt-1 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
      </summary>
      <div class="px-4 pb-3.5 pt-2 border-t border-[var(--card-border)] text-xs sm:text-sm text-[var(--foreground)] whitespace-pre-line leading-relaxed">${q ? highlightMatch(localizeText(f.a), q) : linkifyGlossary(localizeText(f.a))}</div>
    </details>
  `).join("");
}
document.getElementById("faqFilterInput").addEventListener("input", renderFaqList);

// ============================================================================
// GLOBAL INSTANT SEARCH (Rules + FAQ + Scenarios + Components + Board Spaces)
// ============================================================================
const searchInput = document.getElementById("globalSearchInput");
const searchPanel = document.getElementById("searchResultsPanel");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchKbdHint = document.getElementById("searchKbdHint");

function buildSearchIndex() {
  const entries = [];
  if (currentGame.boardMap && currentGame.boardMap.spaces) {
    currentGame.boardMap.spaces.forEach(s => {
      const name = (currentLang === "cz" && s.nameCz) ? s.nameCz : s.name;
      entries.push({
        type: s.combat ? "Pole plánu ⚔" : "Pole plánu",
        tab: "board",
        targetId: s.id,
        title: `${name} (${s.cost})`,
        body: `${s.effect}`,
        haystack: normalizeText(`${s.name} ${s.nameCz || ""} ${s.icon} ${s.cost} ${s.req} ${s.effect}`)
      });
    });
  }
  (currentGame.components || []).forEach(c => {
    const name = (currentLang === "cz" && c.nameCz) ? c.nameCz : c.name;
    entries.push({
      type: `Komponent (${c.qty})`,
      tab: "components",
      targetId: c.id,
      title: `${name} (${c.qty})`,
      body: `${c.desc} Setup: ${c.setup}`,
      haystack: normalizeText(`${c.name} ${c.nameCz || ""} ${c.desc} ${c.setup} ${c.cat} ${c.search || ""}`)
    });
  });
  currentGame.faqs.forEach(f => {
    entries.push({
      type: f.badge ? "Výklad" : "FAQ",
      tab: "faq",
      targetId: f.id,
      title: localizeText(f.q),
      body: localizeText(f.a),
      haystack: normalizeText(`${f.q} ${f.a} ${localizeText(f.q)} ${localizeText(f.a)} ${f.category} ${f.badge || ""} ${(f.keywords || []).join(" ")}`)
    });
  });
  currentGame.scenarios.forEach(s => {
    entries.push({
      type: "Situácia",
      tab: "play",
      targetId: s.id,
      title: localizeText(s.label),
      body: localizeText(`${s.verdict} ${s.detail}`),
      haystack: normalizeText(`${s.label} ${s.verdict} ${s.detail} ${s.ref}`)
    });
  });
  currentGame.chapters.forEach(ch => {
    ch.blocks.forEach(b => {
      entries.push({
        type: `Pravidlá (${ch.page})`,
        tab: "rules",
        targetId: ch.id,
        title: `${localizeText(ch.title)} — ${localizeText(b.heading)}`,
        body: localizeText(b.text),
        haystack: normalizeText(`${ch.title} ${b.heading} ${b.text} ${localizeText(b.heading)} ${localizeText(b.text)} ${(ch.tags || []).join(" ")}`)
      });
    });
  });
  return entries;
}

function runGlobalSearch(query) {
  const q = query.trim();
  const qNorm = normalizeText(q);
  clearSearchBtn.classList.toggle("hidden", !q);
  searchKbdHint.classList.toggle("hidden", !!q);
  if (!qNorm) { searchPanel.classList.add("hidden"); return; }

  const tokens = qNorm.split(/\s+/).filter(Boolean);
  const hits = buildSearchIndex()
    .map(item => {
      if (!tokens.every(tok => item.haystack.includes(tok))) return null;
      let score = 0;
      const titleNorm = normalizeText(item.title);
      tokens.forEach(tok => { if (titleNorm.includes(tok)) score += 3; if (item.haystack.includes(tok)) score += 1; });
      if (item.tab === "board" || item.tab === "faq") score += 1;
      return { ...item, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  searchPanel.classList.remove("hidden");
  if (!hits.length) {
    searchPanel.innerHTML = `<div class="p-4 text-center text-xs text-[var(--muted-foreground)]">Pre „${escapeHtml(q)}“ sa nenašla zhoda.</div>`;
    return;
  }

  searchPanel.innerHTML = `
    <div class="px-2 py-1 text-xs text-[var(--muted-foreground)] flex justify-between"><span>Výsledkov: <strong>${hits.length}</strong></span><span>Kliknutím otvoríš detail</span></div>
    ${hits.map((h, i) => `
      <button type="button" data-hit-idx="${i}" class="w-full text-left p-2.5 rounded-lg hover:bg-[var(--secondary)] border border-transparent hover:border-[var(--border)] transition cursor-pointer space-y-1">
        <div class="flex items-center gap-2">
          <span class="text-xs px-1.5 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-medium shrink-0">${escapeHtml(h.type)}</span>
          <span class="text-xs sm:text-sm font-semibold truncate">${highlightMatch(h.title, q)}</span>
        </div>
        <p class="text-xs text-[var(--muted-foreground)] line-clamp-2">${highlightMatch(h.body.slice(0, 180) + (h.body.length > 180 ? "…" : ""), q)}</p>
      </button>
    `).join("")}
  `;

  searchPanel.querySelectorAll("[data-hit-idx]").forEach(btn => {
    btn.addEventListener("click", () => {
      const hit = hits[Number(btn.dataset.hitIdx)];
      searchPanel.classList.add("hidden");
      if (hit.tab === "components") { openComponentModal(hit.targetId); return; }
      if (hit.tab === "board") { activeBoardSpaceId = hit.targetId; activeBoardFilter = "all"; switchTab("board"); renderBoardMap(); return; }
      switchTab(hit.tab);
      if (hit.tab === "play") { activeScenarioId = hit.targetId; renderScenarios(); }
      else if (hit.tab === "faq") { activeFaqCategory = "Všetko"; document.getElementById("faqFilterInput").value = ""; renderFaqCategories(); renderFaqList(); }
      setTimeout(() => {
        const el = document.getElementById(hit.targetId);
        if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      }, 40);
    });
  });
}

searchInput.addEventListener("input", e => runGlobalSearch(e.target.value));
clearSearchBtn.addEventListener("click", () => { searchInput.value = ""; runGlobalSearch(""); searchInput.focus(); });
document.addEventListener("keydown", e => {
  if (e.key === "/" && document.activeElement !== searchInput && document.activeElement.tagName !== "INPUT") { e.preventDefault(); searchInput.focus(); }
  else if (e.key === "Escape") { searchPanel.classList.add("hidden"); document.getElementById("libraryModal").classList.add("hidden"); document.getElementById("componentModal").classList.add("hidden"); closeGlossaryModal(); closeLightbox(); }
});
document.addEventListener("click", e => {
  if (!searchPanel.contains(e.target) && e.target !== searchInput && !e.target.closest("[data-quick-search]")) searchPanel.classList.add("hidden");
});

// ============================================================================
// LIBRARY MODAL (EXPORT / IMPORT JSON)
// ============================================================================
function renderLibrary() {
  const list = document.getElementById("gameLibraryList");
  list.innerHTML = gamesLibrary.map(g => `
    <button type="button" data-select-game="${escapeHtml(g.id)}" class="w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${g.id === currentGame.id ? 'bg-[var(--primary)]/10 border-[var(--primary)]' : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]'}">
      <div><div class="font-bold text-sm">${escapeHtml(g.title)}</div><div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(g.meta)} · ${escapeHtml(g.subtitle)}</div></div>
      <span class="text-xs px-2 py-0.5 rounded-full shrink-0 ${g.id === currentGame.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--secondary)]'}">${g.id === currentGame.id ? "Aktívna" : "Otvoriť"}</span>
    </button>
  `).join("");
  list.querySelectorAll("[data-select-game]").forEach(btn => btn.addEventListener("click", () => { selectGame(btn.dataset.selectGame); document.getElementById("libraryModal").classList.add("hidden"); }));
}
document.getElementById("openLibraryBtn").addEventListener("click", () => { renderLibrary(); document.getElementById("libraryModal").classList.remove("hidden"); });
document.getElementById("closeLibraryBtn").addEventListener("click", () => document.getElementById("libraryModal").classList.add("hidden"));
document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(currentGame, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${currentGame.id}-rulebook.json`; a.click(); URL.revokeObjectURL(url);
});
document.getElementById("importJsonInput").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const status = document.getElementById("importStatus"); status.classList.remove("hidden");
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed.id || !parsed.title || !Array.isArray(parsed.chapters) || !Array.isArray(parsed.faqs)) throw new Error("JSON musí obsahovať id, title, chapters a faqs.");
      gamesLibrary.push(parsed); selectGame(parsed.id); renderLibrary();
      status.textContent = `Hra „${parsed.title}“ bola pridaná!`;
    } catch (err) { status.textContent = `Chyba: ${err.message}`; }
  };
  reader.readAsText(file);
});

// ============================================================================
// INIT & BOOTSTRAP (ASYNC JSON LOADING)
// ============================================================================
function initAll() {
  buildGlossaryIndex();
  syncLanguageUI();
  renderHeaderAndSwitcher();
  renderWalkthrough();
  renderGoalBanner();
  renderRulesCourse();
  renderSetup();
  renderSetupFigure();
  renderSimulator(false);
  renderBoardMap();
  renderComponentsGallery();
  renderCompanionTool();
  renderQuickPlay();
  renderRules(null);
  renderFaqCategories();
  renderFaqVisualRefBar();
  renderFaqList();
}

async function bootstrap() {
  try {
    const regResp = await fetch("./data/games.json", { cache: "no-store" });
    const registry = await regResp.json();
    const packs = await Promise.all(registry.map(entry => fetch(entry.file, { cache: "no-store" }).then(r => r.json())));
    gamesLibrary = packs;
    selectGame(gamesLibrary[0].id);
  } catch (err) {
    console.error("Failed to load game packs:", err);
    document.getElementById("walkthroughRoot").innerHTML = `<div class="p-4 rounded-xl bg-[var(--error)]/15 border border-[var(--error)] text-sm">Nepodarilo sa načítať dáta hier (${escapeHtml(err.message)}). Ak spúšťaš lokálne, použi HTTP server (napr. <code>python3 -m http.server</code>).</div>`;
  }
}

bootstrap();
