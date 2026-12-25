(() => {
  const STORAGE_KEY = "gemini_notebook_immersive_teacher_v1";
  const CUSTOM_PRESETS_KEY = "gemini_notebook_immersive_custom_presets_v1";
  const THEME_KEY = "gemini_notebook_immersive_theme_v1";
  const MAX_CHARS = 10000;

  const PRESET_CATEGORY_MAP = {
    "explain-new": "teach",
    "quick-review": "teach",
    "maturita": "teach",
    "lab-protocol": "teach",
    "compare-show": "teach",
    "synthesis-panel": "teach",
    "flipped-prep": "teach",
    "news-briefing": "story",
    "documentary": "story",
    "debate": "story",
    "tour": "story",
    "interview": "story",
    "courtroom": "story",
    "time-travel": "story",
    "book-club": "story",
    "ethics-dilemma": "story",
    "mystery": "games",
    "trivia": "games",
    "escape-room": "games",
    "myths-vs-facts": "games",
    "language-lesson": "lang",
    "primary-story": "support",
    "study-coach": "support",
    "parents-brief": "support",
  };

  let activePresetCategory = "all";

  const DEFAULT_STATE = {
    presetId: "explain-new",
    topic: "",
    audience: "highSchool",
    priorKnowledge: "none",
    goal: "explain",
    duration: "10",
    spokenLang: "cs",
    addressStyle: "informal",
    cefr: "B1",
    bilingualHelp: false,
    chipMusic: "No music",
    chipSpeed: "Natural",
    chipVoice: "Favourite lecturer",
    chipFormat: "Concept explainer",
    chipHosts: "Host + expert guest",
    chipTone: "Clear and engaging",
    speakerCount: 2,
    sfxStyle: "dividers",
    customRoles: "Trpělivý vyučující + zvídavý žák, který klade běžné otázky",
    grounding: "strict",
    openingStyle: "everyday",
    closingStyle: "recap5",
    numbersMode: "balanced",
    keyTerms: "",
    focusNotes: "",
    avoidNotes: "",
    accent: "default",
    speakerBalance: "balanced",
    musicGenre: "",
    customSfx: "",
    primarySource: "",
    chapterOutline: "",
    optAntiHype: true,
    optExamples: true,
    optMiniRecaps: true,
    optCheckQuestions: true,
    optPauseCues: false,
    optMyths: false,
    optDefineTerms: true,
    optClearChapters: true,
    optVerbatimQuotes: false,
    optAccessible: false,
    customAdjustments: [],
    viewMode: "en",
  };

  let state = loadState();
  let customPresets = loadCustomPresets();

  const $ = (id) => document.getElementById(id);

  // Dictionaries for CZ + EN prompt rendering
  const LANG_MAP = {
    cs: { cs: "čeština", csAcc: "češtinu", csIn: "v češtině", en: "Czech" },
    en: { cs: "angličtina", csAcc: "angličtinu", csIn: "v angličtině", en: "English" },
    de: { cs: "němčina", csAcc: "němčinu", csIn: "v němčině", en: "German" },
    es: { cs: "španělština", csAcc: "španělštinu", csIn: "ve španělštině", en: "Spanish" },
    fr: { cs: "francouzština", csAcc: "francouzštinu", csIn: "ve francouzštině", en: "French" },
    sk: { cs: "slovenština", csAcc: "slovenštinu", csIn: "ve slovenštině", en: "Slovak" },
    pl: { cs: "polština", csAcc: "polštinu", csIn: "v polštině", en: "Polish" },
    uk: { cs: "ukrajinština", csAcc: "ukrajinštinu", csIn: "v ukrajinštině", en: "Ukrainian" },
  };

  const AUDIENCE_MAP = {
    primary: {
      cs: "žáci 1. stupně ZŠ (6–11 let); používej velmi krátké, hravé a srozumitelné věty",
      en: "elementary school pupils (ages 6–11); use very short, vivid, age-appropriate sentences",
    },
    lowerSec: {
      cs: "žáci 2. stupně ZŠ (11–15 let); jasný, přístupný jazyk bez zbytečné vědecké mluvy",
      en: "lower-secondary students (ages 11–15); clear, relatable language without unnecessary jargon",
    },
    highSchool: {
      cs: "studenti střední školy (15–19 let); věcný, ale srozumitelný a poutavý výklad",
      en: "high school students (ages 15–19); clear, structured, and engaging explanations",
    },
    university: {
      cs: "vysokoškolští studenti; odbornější přesnost, logické návaznosti a kritický kontext",
      en: "university-level learners; preserve conceptual precision, structure, and analytical depth",
    },
    teachers: {
      cs: "učitelé a pedagogický sbor; prakticky využitelný a věcný přehled",
      en: "teachers and educators; practical, collegial, and concise synthesis",
    },
    parents: {
      cs: "rodiče žáků; přátelský, uklidňující a srozumitelný projev bez školního žargonu",
      en: "parents; warm, reassuring, plain-language explanation free of educational jargon",
    },
  };

  const PRIOR_MAP = {
    none: {
      cs: "nemají žádné předchozí znalosti tématu – začni od úplných základů a postupuj od snadného ke složitějšímu",
      en: "have no prior background in this topic—start from the fundamentals and build up step by step",
    },
    basic: {
      cs: "mají základní povědomí – stručně ho připomeň a rychle navaž na nové souvislosti",
      en: "have basic familiarity—briefly activate prior knowledge, then build into deeper connections",
    },
    advanced: {
      cs: "jsou pokročilí – nezdržuj se úplnými základy a soustřeď se na nuance, důkazy a souvislosti",
      en: "are already comfortable with the basics—skip elementary definitions and focus on nuance and connections",
    },
  };

  const GOAL_MAP = {
    introduce: {
      cs: "motivovat k novému tématu a vzbudit zvědavost",
      en: "spark curiosity and introduce the topic intuitively",
    },
    explain: {
      cs: "srozumitelně vysvětlit klíčové principy a souvislosti",
      en: "clearly explain the core concepts and how they connect",
    },
    review: {
      cs: "efektivně zopakovat a upevnit nejdůležitější poznatky před testem",
      en: "reinforce and review the essential takeaways before a test",
    },
    exam: {
      cs: "poskytnout hloubkovou a systematickou přípravu na maturitu či zkoušku",
      en: "provide thorough, exam-ready preparation covering key details and traps",
    },
    critical: {
      cs: "podpořit kritické myšlení, porovnání argumentů a vlastní úsudek",
      en: "encourage critical thinking by weighing perspectives and evidence",
    },
    flipped: {
      cs: "připravit žáky na následující hodinu (převrácená třída) s jasným přehledem",
      en: "prepare students ahead of class (flipped classroom) so they arrive ready to discuss",
    },
    practice: {
      cs: "procvičit látku a ukázat její praktické použití na konkrétních příkladech a úlohách",
      en: "practice applying the topic through concrete examples, scenarios, and quick mental exercises",
    },
    misconceptions: {
      cs: "odhalit a srozumitelně opravit časté chyby, omyly a mýty, které žáci v tématu dělají",
      en: "identify and clearly correct common student mistakes, misconceptions, and myths",
    },
    compare: {
      cs: "přehledně porovnat dva či více pojmů, jevů, teorií nebo období a zdůraznit jejich shody i rozdíly",
      en: "clearly compare and contrast concepts, phenomena, theories, or historical periods",
    },
    inquiry: {
      cs: "vést žáky badatelsky po stopách důkazů ze zdrojů k vyřešení problému nebo vysvětlení příčiny",
      en: "guide students like investigators through evidence from the sources to solve a problem or mystery",
    },
    storytelling: {
      cs: "zprostředkovat téma přes příběhovou rekonstrukci a kontext, aby si ho žáci snadno zapamatovali",
      en: "bring the topic to life through narrative reconstruction and context to make it memorable",
    },
    synthesis: {
      cs: "propojit informace z více nahraných zdrojů do jednoho uceleného přehledu a vyvodit hlavní závěry",
      en: "synthesize information across multiple sources into one coherent picture and clear conclusions",
    },
    listening: {
      cs: "procvičit poslech s porozuměním s důrazem na zřetelnou výslovnost, klíčová slova a hlavní myšlenku",
      en: "train listening comprehension with clear articulation, key vocabulary, and easy-to-follow phrasing",
    },
    remediation: {
      cs: "trpělivě doučit základy krok za krokem bez spěchu a bez přetěžování slabších žáků",
      en: "provide patient, step-by-step scaffolding for struggling learners without overwhelming them",
    },
  };

  const ADDRESS_MAP = {
    informal: {
      cs: "oslovení neformální (tykání, přátelský tón)",
      en: "informal, friendly second-person address (Czech tykání where applicable)",
    },
    formal: {
      cs: "oslovení formální (vykání, respektující tón)",
      en: "polite, formal address (Czech vykání where applicable)",
    },
    classPlural: {
      cs: "oslovení celé třídy v množném čísle (např. „představte si“, „zamyslete se“)",
      en: "address the whole classroom collectively (plural form, e.g. 'imagine you all...')",
    },
  };

  const SFX_MAP = {
    none: {
      cs: "Bez jakýchkoli zvukových efektů a ruchů na pozadí (maximální soustředění pro žáky).",
      en: "No background sound effects or foley (maximize clarity and focus).",
    },
    dividers: {
      cs: "Pouze velmi jemné krátké znělky jako oddělovače kapitol, při mluveném slovu naprosté ticho.",
      en: "Use only brief, subtle audio stings between sections; keep speech completely clean.",
    },
    ambient: {
      cs: "Nenápadný klidný ambientní podkres, který nikdy nepřehluší hlas, a jemné přechody.",
      en: "Soft, unobtrusive ambient bed well beneath speech, with gentle transitions.",
    },
    rich: {
      cs: "Bohatší dokumentární / filmová atmosféra a přirozené zvukové efekty (SFX) odpovídající ději.",
      en: "Rich documentary-style atmosphere and subtle, relevant sound effects (SFX) supporting the scene.",
    },
    news: {
      cs: "Krátké dynamické rozhlasové znělky pro úvod, předěly a závěr ve stylu zpravodajství.",
      en: "Crisp, broadcast-style news bumpers for intro, section transitions, and outro.",
    },
    historical: {
      cs: "Jemná dobová atmosféra a autentické zvukové podkresy dokreslující historický kontext.",
      en: "Subtle period-appropriate ambience and understated sound cues evoking the historical setting.",
    },
  };

  const OPENING_MAP = {
    direct: {
      cs: "Začni rovnou k věci: ve 2–3 větách jasně řekni, o čem pořad je a proč to stojí za pozornost.",
      en: "Open directly: in 2–3 sentences, state what the topic is and why it matters.",
    },
    story: {
      cs: "Začni krátkým příběhem, záhadou nebo překvapivou otázkou vycházející ze zdrojů.",
      en: "Open with a brief story hook, mystery, or intriguing question grounded in the sources.",
    },
    everyday: {
      cs: "Začni konkrétní situací z běžného života žáků, která téma okamžitě přiblíží.",
      en: "Open with an everyday real-life scenario students can immediately relate to.",
    },
  };

  const CLOSING_MAP = {
    recap5: {
      cs: "Zakonči přehledným shrnutím v 5 jasných bodech k zapamatování.",
      en: "End with a crisp 5-point recap of the key takeaways.",
    },
    quiz: {
      cs: "Zakonči krátkým ústním mini-kvízem (3 rychlé otázky z probírané látky, s krátkou pauzou na přemýšlení před odpovědí).",
      en: "End with a short 3-question oral mini-quiz, pausing briefly for thought before revealing each answer.",
    },
    activity: {
      cs: "Zakonči jednou praktickou výzvou nebo otázkou do diskuze, na kterou může učitel hned navázat ve třídě.",
      en: "End with one concrete discussion prompt or mini-task the teacher can pick up right after listening.",
    },
    checklist: {
      cs: "Zakonči rychlým „tahákem do sešitu / k testu“ (co určitě znát a na co si dát pozor).",
      en: "End with a quick study checklist: what must be remembered and what commonly trips students up.",
    },
  };

  const NUMBERS_MAP = {
    balanced: {
      cs: "Uváděj jen nejdůležitější čísla, data či vzorce a vždy jednoduše vysvětli, co znamenají.",
      en: "Mention only the most important numbers, dates, or formulas, and always explain their meaning simply.",
    },
    simple: {
      cs: "Vyhni se zahlcování přesnými čísly a daty; zaměř se především na principy a souvislosti.",
      en: "Avoid overloading listeners with exact dates and statistics; prioritize core principles and cause-and-effect.",
    },
    exact: {
      cs: "S čísly, letopočty, pojmy a vzorci ze zdrojů pracuj přesně a nepřekrucuj je.",
      en: "Handle figures, dates, terminology, and formulas from the sources precisely and accurately.",
    },
  };

  const ACCENT_MAP = {
    default: null,
    cs_standard: {
      cs: "spisovná čeština s čistou a zřetelnou výslovností",
      en: "standard Czech with crisp, clear articulation",
    },
    cs_conversational: {
      cs: "přirozená hovorová čeština (ne knižní, ale slušná a srozumitelná)",
      en: "natural conversational Czech (never stiff or overly bookish, yet respectful and clear)",
    },
    en_uk: {
      cs: "britský anglický přízvuk (UK)",
      en: "British English accent (UK)",
    },
    en_us: {
      cs: "americký anglický přízvuk (US)",
      en: "American English accent (US)",
    },
    en_au: {
      cs: "australský anglický přízvuk (AU)",
      en: "Australian English accent (AU)",
    },
    de_standard: {
      cs: "spisovná němčina (Hochdeutsch)",
      en: "Standard German (Hochdeutsch)",
    },
    de_at: {
      cs: "rakouský přízvuk němčiny",
      en: "Austrian German accent",
    },
  };

  const BALANCE_MAP = {
    balanced: {
      cs: "vyvážená diskuze s rovnoměrným prostorem pro všechny mluvčí",
      en: "balanced conversation with roughly equal speaking time",
    },
    lead: {
      cs: "jeden hlavní lektor vede výklad, ostatní mluvčí vstupují jen krátkými otázkami a reakcemi",
      en: "one primary instructor leads the explanation while the other speaker(s) interject briefly with questions",
    },
    debate: {
      cs: "dynamické střídání dvou rovnocenných a odlišných pohledů",
      en: "even back-and-forth between contrasting viewpoints",
    },
    narrator_quotes: {
      cs: "hlavní vypravěč nese příběh a další hlas předčítá krátké citace či vstupy",
      en: "primary narrator drives the story while secondary voice reads brief quotes or highlights",
    },
  };

  const MUSIC_GENRE_MAP = {
    "": null,
    piano: {
      cs: "klidný klavír / minimalistická instrumentálka",
      en: "calm solo piano / minimalist instrumental",
    },
    lofi: {
      cs: "jemné lo-fi / klidný studijní podkres",
      en: "gentle lo-fi / mellow study beat",
    },
    orchestral: {
      cs: "filmová orchestrální dokumentární hudba",
      en: "subtle cinematic orchestral documentary score",
    },
    acoustic: {
      cs: "teplá akustická kytara",
      en: "warm acoustic guitar",
    },
    tension: {
      cs: "napínavý vyšetřovací / záhadný podkres",
      en: "understated investigative / mysterious underscore",
    },
    upbeat: {
      cs: "veselá a energická znělka",
      en: "upbeat, energetic broadcast jingle",
    },
    electronic: {
      cs: "moderní jemná elektronika (vhodná pro vědu a technologie)",
      en: "subtle modern ambient electronics (science/tech vibe)",
    },
  };

  function getOptionLabelCs(group, enValue) {
    const found = (window.TRY_OUT_OPTIONS[group] || []).find((o) => o.en === enValue);
    return found ? found.cs.replace(/\s*\([^)]*\)$/, "") : enValue;
  }

  function populateSelect(id, options, selected) {
    const sel = $(id);
    sel.innerHTML = "";
    options.forEach((opt) => {
      const el = document.createElement("option");
      el.value = opt.en;
      el.textContent = opt.cs;
      if (opt.en === selected) el.selected = true;
      sel.appendChild(el);
    });
  }

  function renderPresetFilters() {
    const wrap = $("presetFilters");
    if (!wrap || !window.PRESET_CATEGORIES) return;
    wrap.innerHTML = "";
    window.PRESET_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (activePresetCategory === cat.id ? " active" : "");
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        activePresetCategory = cat.id;
        renderPresetFilters();
        renderPresets();
      });
      wrap.appendChild(btn);
    });
  }

  function renderPresets() {
    const grid = $("presetGrid");
    grid.innerHTML = "";
    const list = window.TEACHER_PRESETS.filter((preset) => {
      if (activePresetCategory === "all") return true;
      return (PRESET_CATEGORY_MAP[preset.id] || "teach") === activePresetCategory;
    });
    list.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn" + (state.presetId === preset.id ? " active" : "");
      btn.innerHTML = `
        <span class="preset-icon" aria-hidden="true">${preset.icon}</span>
        <span class="preset-body">
          <span class="preset-title">${preset.title}</span>
          <span class="preset-desc">${preset.desc}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        applyPreset(preset);
      });
      grid.appendChild(btn);
    });
  }

  function applyPreset(preset) {
    state = {
      ...state,
      presetId: preset.id,
      ...preset.settings,
    };
    syncFormFromState();
    saveAndRender();
    showToast(`Načten scénář: ${preset.title}`);
  }

  function renderQuickFixes() {
    const wrap = $("quickFixes");
    wrap.innerHTML = "";
    window.QUICK_FIXES.forEach((fix) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fix-chip";
      btn.textContent = fix.label;
      btn.addEventListener("click", () => {
        const msg = fix.apply(state);
        state.presetId = "";
        syncFormFromState();
        saveAndRender();
        setRefineFeedback(msg);
      });
      wrap.appendChild(btn);
    });
  }

  function setRefineFeedback(text) {
    const el = $("refineFeedback");
    el.textContent = text;
    clearTimeout(setRefineFeedback._t);
    setRefineFeedback._t = setTimeout(() => {
      el.textContent = "";
    }, 4500);
  }

  function interpretCustomFix(raw) {
    const text = raw.trim();
    if (!text) return;
    const low = text.toLowerCase();
    const notes = [];

    if (low.includes("bez hudb") || low.includes("žádná hudb") || low.includes("méně hudb") || low.includes("vypnout hudb")) {
      state.chipMusic = "No music";
      state.sfxStyle = "none";
      notes.push("hudba/SFX vypnuty");
    }
    if (low.includes("pomaleji") || low.includes("pomalu") || low.includes("pomal")) {
      state.chipSpeed = "Slow";
      notes.push("tempo nastaveno na pomalé");
    }
    if (low.includes("rychleji") || low.includes("svižn")) {
      state.chipSpeed = "Fast";
      notes.push("tempo nastaveno na rychlé");
    }
    if (low.includes("nadšen") || low.includes("hype") || low.includes("klidn") || low.includes("vážn")) {
      state.optAntiHype = true;
      state.chipTone = "Calm and authoritative";
      notes.push("ubráno nadšení, zklidněn tón");
    }
    if (low.includes("vtip") || low.includes("hrav") || low.includes("zábav")) {
      state.chipTone = "Playful and energetic";
      notes.push("tón upraven na hravý a energický");
    }
    if (low.includes("jeden") || low.includes("sám") || low.includes("solo")) {
      state.chipHosts = "Solo host";
      state.speakerCount = 1;
      notes.push("nastaven 1 mluvčí");
    }
    if (low.includes("příklad")) {
      state.optExamples = true;
      state.grounding = "analogies";
      notes.push("přidány příklady");
    }
    if (low.includes("otáz")) {
      state.optCheckQuestions = true;
      notes.push("přidány kontrolní otázky");
    }
    if (low.includes("zjednoduš") || low.includes("jednoduch")) {
      state.priorKnowledge = "none";
      state.numbersMode = "simple";
      state.optDefineTerms = true;
      notes.push("zjednodušen výklad");
    }

    // Vždy přidáme i doslovnou uživatelovu poznámku, aby se v promptech nic neztratilo
    if (!state.customAdjustments.includes(text)) {
      state.customAdjustments.push(text);
    }

    $("customFixInput").value = "";
    syncFormFromState();
    saveAndRender();
    setRefineFeedback(
      notes.length ? `Upraveno (${notes.join(", ")}) + přidána vaše instrukce.` : "Instrukce přidána do obou promptů."
    );
  }

  function renderActiveFixes() {
    const wrap = $("activeFixesWrap");
    const list = $("activeFixesList");
    if (!state.customAdjustments.length) {
      wrap.classList.add("hidden");
      list.innerHTML = "";
      return;
    }
    wrap.classList.remove("hidden");
    list.innerHTML = "";
    state.customAdjustments.forEach((adj, idx) => {
      const tag = document.createElement("span");
      tag.className = "active-fix-tag";
      tag.textContent = adj + " ";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.title = "Odstranit úpravu";
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        state.customAdjustments.splice(idx, 1);
        saveAndRender();
      });
      tag.appendChild(rm);
      list.appendChild(tag);
    });
  }

  function getChapterPlan(duration) {
    const d = Number(duration);
    if (d <= 5) {
      return {
        cs: "1) Krátký úvod (30 s) → 2) Hlavní jádro (3,5 min) → 3) Závěrečné shrnutí (1 min).",
        en: "1) Brief opening (30s) → 2) Core takeaways (3.5 min) → 3) Clear wrap-up (1 min).",
      };
    }
    if (d <= 10) {
      return {
        cs: "1) Úvod a kontext (1–1,5 min) → 2) Hlavní body a vysvětlení (6–7 min) → 3) Závěr a upevnění (1,5–2 min).",
        en: "1) Opening & context (1–1.5 min) → 2) Main explanation in clear blocks (6–7 min) → 3) Wrap-up & reinforcement (1.5–2 min).",
      };
    }
    if (d <= 20) {
      return {
        cs: "1) Úvod a proč je téma důležité (2 min) → 2) 3–4 logické kapitoly do hloubky (14 min) → 3) Souvislosti / časté chyby (2 min) → 4) Závěrečné shrnutí (2 min).",
        en: "1) Opening & why it matters (2 min) → 2) 3–4 structured core sections (14 min) → 3) Connections & common pitfalls (2 min) → 4) Final recap (2 min).",
      };
    }
    return {
      cs: `1) Úvod a mapa tématu (2–3 min) → 2) Podrobné rozpracování hlavních částí (${d - 9} min) → 3) Kritické souvislosti a aplikace (3–4 min) → 4) Závěrečné shrnutí (2–3 min).`,
      en: `1) Opening & roadmap (2–3 min) → 2) Detailed walkthrough of all core sections (${d - 9} min) → 3) Critical analysis & applications (3–4 min) → 4) Final recap (2–3 min).`,
    };
  }

  function buildPrompts() {
    const lang = LANG_MAP[state.spokenLang] || LANG_MAP.cs;
    const aud = AUDIENCE_MAP[state.audience];
    const prior = PRIOR_MAP[state.priorKnowledge];
    const goal = GOAL_MAP[state.goal];
    const addr = ADDRESS_MAP[state.addressStyle];
    const sfx = SFX_MAP[state.sfxStyle];
    const opening = OPENING_MAP[state.openingStyle];
    const closing = CLOSING_MAP[state.closingStyle];
    const numbers = NUMBERS_MAP[state.numbersMode];
    const plan = getChapterPlan(state.duration);

    const count = Math.max(1, Math.min(10, Number(state.speakerCount) || 1));
    const isForeign = state.spokenLang !== "cs";

    // ----- ENGLISH PROMPT (RECOMMENDED) -----
    const enLines = [];
    if (isForeign && state.bilingualHelp) {
      enLines.push(`LANGUAGE REQUIREMENT: The primary spoken audio output MUST be in ${lang.en}, with brief exceptions in Czech only to clarify tricky terms or summarize key takeaways.`);
    } else {
      enLines.push(`LANGUAGE REQUIREMENT: The ENTIRE spoken audio output MUST be in ${lang.en}.`);
    }
    enLines.push("");
    enLines.push("SHOW SETUP (Immersive Audio):");
    enLines.push(`- Format: ${state.chipFormat}`);
    enLines.push(`- Hosts: ${state.chipHosts} (target ${count} ${count === 1 ? "speaker" : "speakers"})`);
    enLines.push(`- Voice style: ${state.chipVoice}`);
    enLines.push(`- Tone: ${state.chipTone}`);
    enLines.push(`- Speed: ${state.chipSpeed}`);
    const isNoMusic = state.chipMusic === "No music" || state.optAccessible;
    const effectiveMusicEn = state.optAccessible ? "No music" : state.chipMusic;
    const effectiveMusicCs = state.optAccessible ? "Bez hudby (No music)" : `${getOptionLabelCs("music", state.chipMusic)} (${state.chipMusic})`;

    let effectiveSfxEn = sfx.en;
    let effectiveSfxCs = sfx.cs;
    if (state.optAccessible) {
      effectiveSfxEn = "No background music or distracting sound effects (clean speech only for SEN / ADHD accessibility).";
      effectiveSfxCs = "Bez hudby na pozadí a bez rušivých zvukových efektů (čisté mluvené slovo pro šetrný režim SVP / ADHD).";
    } else if (state.chipMusic === "No music" && ["dividers", "ambient", "news"].includes(state.sfxStyle)) {
      effectiveSfxEn = "No background music or musical stings; keep speech clean (use brief natural pauses between sections).";
      effectiveSfxCs = "Bez hudby na pozadí a bez hudebních znělek; držet čisté mluvené slovo (kapitoly oddělit krátkou přirozenou pauzou).";
    }

    enLines.push(`- Music: ${effectiveMusicEn}`);
    enLines.push(`- Target duration: ~${state.duration} minutes`);
    if (state.customRoles.trim()) {
      enLines.push(`- Speaker roles & dynamics: ${state.customRoles.trim()}`);
    }
    const accent = ACCENT_MAP[state.accent];
    if (accent) {
      enLines.push(`- Accent / register: ${accent.en}`);
    }
    const balance = BALANCE_MAP[state.speakerBalance];
    if (balance) {
      enLines.push(`- Speaking balance: ${balance.en}`);
    }
    const genre = MUSIC_GENRE_MAP[state.musicGenre];
    if (genre && !isNoMusic) {
      enLines.push(`- Music style: ${genre.en}`);
    }
    enLines.push(`- Sound design: ${effectiveSfxEn}`);
    if (state.customSfx.trim() && !state.optAccessible) {
      enLines.push(`- Specific sound effects (SFX): ${state.customSfx.trim()}`);
    }

    enLines.push("");
    enLines.push("AUDIENCE & TEACHING GOAL:");
    if (state.topic.trim()) {
      enLines.push(`- Lesson topic: ${state.topic.trim()}`);
    }
    enLines.push(`- Listeners: ${aud.en}.`);
    enLines.push(`- Prior knowledge: They ${prior.en}.`);
    enLines.push(`- Learning goal: ${goal.en}.`);
    enLines.push(`- Addressing style: Use ${addr.en}.`);
    if (isForeign && state.cefr) {
      enLines.push(`- Foreign language level: Strictly match CEFR ${state.cefr} vocabulary and sentence complexity.`);
    }
    if (isForeign && state.bilingualHelp) {
      enLines.push("- Bilingual support: Briefly clarify tricky terms or summarize key takeaways in Czech for Czech-speaking learners.");
    }

    enLines.push("");
    enLines.push("STRUCTURE & PACING:");
    enLines.push(`- ${opening.en}`);
    enLines.push(`- Pacing arc: ${plan.en}`);
    const outlineItems = state.chapterOutline
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (outlineItems.length) {
      const perMin = Math.max(1, Math.round((Number(state.duration) / outlineItems.length) * 10) / 10);
      enLines.push(`- Required chapter outline (~${perMin} min each):`);
      outlineItems.forEach((item) => enLines.push(`  • ${item}`));
    }
    enLines.push(`- ${closing.en}`);

    enLines.push("");
    enLines.push("SOURCE GROUNDING & CONTENT RULES:");
    if (state.grounding === "strict") {
      enLines.push("- Strictly rely ONLY on the uploaded notebook sources. Do not invent facts or speculate outside them.");
    } else {
      enLines.push("- Ground all core facts in the uploaded sources, but you may add simple everyday analogies to aid comprehension.");
    }
    if (state.primarySource.trim()) {
      enLines.push(`- Primary source to prioritize: ${state.primarySource.trim()}.`);
    }
    enLines.push(`- Numbers & dates: ${numbers.en}`);
    if (state.keyTerms.trim()) {
      enLines.push(`- Must-cover key terms (explain each clearly): ${state.keyTerms.trim()}.`);
    }
    if (state.focusNotes.trim()) {
      enLines.push(`- Extra emphasis: ${state.focusNotes.trim()}.`);
    }
    if (state.avoidNotes.trim()) {
      enLines.push(`- Skip / omit: ${state.avoidNotes.trim()}.`);
    }

    const enRules = [];
    if (state.optAntiHype) {
      enRules.push("- Avoid exaggerated AI hype, melodrama, or calling everything 'mind-blowing' or 'incredible'. Stay grounded and natural.");
    }
    if (state.optDefineTerms) {
      enRules.push("- The first time any technical term appears, pause and define it in plain words.");
    }
    if (state.optExamples) {
      enRules.push("- Support every main idea with one concrete example from the sources.");
    }
    if (state.optMiniRecaps) {
      enRules.push("- Include brief mid-show mini-recaps ('remember these key points').");
    }
    if (state.optCheckQuestions) {
      enRules.push("- Include occasional quick check-for-understanding questions for students.");
    }
    if (state.optPauseCues) {
      enRules.push("- Add gentle classroom cues where the teacher can pause the audio for brief student discussion.");
    }
    if (state.optMyths) {
      enRules.push("- Explicitly address common student misconceptions or 'myth vs. fact' traps.");
    }
    if (state.optClearChapters) {
      enRules.push("- Clearly signpost transitions between sections so teachers can easily pause or jump to a chapter.");
    }
    if (state.optVerbatimQuotes) {
      enRules.push("- Weave in short, accurate verbatim quotes directly from the uploaded sources where relevant.");
    }
    if (state.optAccessible) {
      enRules.push("- Accessibility mode (SEN / ADHD-friendly): no overlapping speech, keep sentences short and clear, leave brief pauses between key ideas, and avoid distracting audio clutter.");
    }
    if (enRules.length) {
      enLines.push("");
      enLines.push("PEDAGOGICAL & QUALITY RULES:");
      enLines.push(...enRules);
    }

    if (state.customAdjustments.length) {
      enLines.push("");
      enLines.push("ADDITIONAL CUSTOM ADJUSTMENTS:");
      state.customAdjustments.forEach((adj) => {
        enLines.push(`- ${adj}`);
      });
    }

    // ----- CZECH PROMPT (FOR VERIFICATION) -----
    const csLines = [];
    if (isForeign && state.bilingualHelp) {
      csLines.push(`JAZYK VÝSTUPU: Hlavní mluvený zvukový pořad MUSÍ být ${lang.csIn}, s krátkými výjimkami v češtině pouze pro vysvětlení těžších slov nebo shrnutí hlavních bodů.`);
    } else {
      csLines.push(`JAZYK VÝSTUPU: Celý mluvený zvukový pořad MUSÍ být ${lang.csIn}.`);
    }
    csLines.push("");
    csLines.push("NASTAVENÍ POŘADU (Immersive Audio):");
    csLines.push(`- Formát: ${getOptionLabelCs("format", state.chipFormat)} (${state.chipFormat})`);
    csLines.push(`- Moderátoři: ${getOptionLabelCs("hosts", state.chipHosts)} (${count} ${count === 1 ? "mluvčí" : count < 5 ? "mluvčí" : "mluvčích"})`);
    csLines.push(`- Styl hlasu: ${getOptionLabelCs("voice", state.chipVoice)} (${state.chipVoice})`);
    csLines.push(`- Tón: ${getOptionLabelCs("tone", state.chipTone)} (${state.chipTone})`);
    csLines.push(`- Rychlost: ${getOptionLabelCs("speed", state.chipSpeed)} (${state.chipSpeed})`);
    csLines.push(`- Hudba: ${effectiveMusicCs}`);
    csLines.push(`- Cílová délka: cca ${state.duration} minut`);
    if (state.customRoles.trim()) {
      csLines.push(`- Role a dynamika mluvčích: ${state.customRoles.trim()}`);
    }
    if (accent) {
      csLines.push(`- Přízvuk / varianta jazyka: ${accent.cs}`);
    }
    if (balance) {
      csLines.push(`- Vyváženost řeči: ${balance.cs}`);
    }
    if (genre && !isNoMusic) {
      csLines.push(`- Styl hudby: ${genre.cs}`);
    }
    csLines.push(`- Zvukový design: ${effectiveSfxCs}`);
    if (state.customSfx.trim() && !state.optAccessible) {
      csLines.push(`- Konkrétní zvukové efekty (SFX): ${state.customSfx.trim()}`);
    }

    csLines.push("");
    csLines.push("CÍLOVÁ SKUPINA A DIDAKTICKÝ CÍL:");
    if (state.topic.trim()) {
      csLines.push(`- Téma hodiny: ${state.topic.trim()}`);
    }
    csLines.push(`- Posluchači: ${aud.cs}.`);
    csLines.push(`- Vstupní znalosti: ${prior.cs}.`);
    csLines.push(`- Cíl lekce: ${goal.cs}.`);
    csLines.push(`- Styl oslovení: ${addr.cs}.`);
    if (isForeign && state.cefr) {
      csLines.push(`- Jazyková úroveň: striktně přizpůsob slovní zásobu i délku vět úrovni CEFR ${state.cefr}.`);
    }
    if (isForeign && state.bilingualHelp) {
      csLines.push("- Bilingvní podpora: obtížnější výrazy nebo krátké shrnutí vysvětli česky.");
    }

    csLines.push("");
    csLines.push("STRUKTURA A TEMPO:");
    csLines.push(`- ${opening.cs}`);
    csLines.push(`- Časový plán: ${plan.cs}`);
    if (outlineItems.length) {
      const perMin = Math.max(1, Math.round((Number(state.duration) / outlineItems.length) * 10) / 10);
      csLines.push(`- Povinná osnova kapitol (cca ${perMin} min na bod):`);
      outlineItems.forEach((item) => csLines.push(`  • ${item}`));
    }
    csLines.push(`- ${closing.cs}`);

    csLines.push("");
    csLines.push("PRÁCE SE ZDROJI A OBSAH:");
    if (state.grounding === "strict") {
      csLines.push("- Drž se striktně jen nahraných zdrojů. Nevymýšlej si vlastní fakta ani spekulace.");
    } else {
      csLines.push("- Vycházej z nahraných zdrojů, pro lepší pochopení ale můžeš doplnit jednoduché analogie z běžného života.");
    }
    if (state.primarySource.trim()) {
      csLines.push(`- Hlavní zdroj, na který se zaměřit nejvíc: ${state.primarySource.trim()}.`);
    }
    csLines.push(`- Čísla a data: ${numbers.cs}`);
    if (state.keyTerms.trim()) {
      csLines.push(`- Povinné pojmy (každý srozumitelně vysvětlit): ${state.keyTerms.trim()}.`);
    }
    if (state.focusNotes.trim()) {
      csLines.push(`- Zvláštní důraz na: ${state.focusNotes.trim()}.`);
    }
    if (state.avoidNotes.trim()) {
      csLines.push(`- Přeskočit / vynechat: ${state.avoidNotes.trim()}.`);
    }

    const csRules = [];
    if (state.optAntiHype) {
      csRules.push("- Vyhni se přehnanému AI nadšení a frázím jako „naprosto úžasné“ nebo „mind-blowing“. Mluv věcně a přirozeně.");
    }
    if (state.optDefineTerms) {
      csRules.push("- Při prvním výskytu odborného pojmu ho ihned vysvětli běžnými slovy.");
    }
    if (state.optExamples) {
      csRules.push("- Každou hlavní myšlenku podpoř jedním konkrétním příkladem ze zdrojů.");
    }
    if (state.optMiniRecaps) {
      csRules.push("- Zařazuj krátké průběžné mini-rekapitulace („zapamatujte si tyto body“).");
    }
    if (state.optCheckQuestions) {
      csRules.push("- Průběžně pokládej krátké kontrolní otázky pro třídu.");
    }
    if (state.optPauseCues) {
      csRules.push("- Přidej jemné signály, kdy může učitel nahrávku zastavit pro krátkou diskuzi.");
    }
    if (state.optMyths) {
      csRules.push("- Výslovně upozorni na časté chyby žáků a omyly („mýtus vs. fakt“).");
    }
    if (state.optClearChapters) {
      csRules.push("- Jasně odděluj jednotlivé části pořadu, aby se nahrávka dobře zastavovala ve třídě.");
    }
    if (state.optVerbatimQuotes) {
      csRules.push("- Zařazuj krátké přesné doslovné citace přímo z nahraných zdrojů, kde to dává smysl.");
    }
    if (state.optAccessible) {
      csRules.push("- Režim přístupnosti (SVP / ADHD): žádné překrývání hlasů, krátké jasné věty, krátké pauzy mezi myšlenkami a minimum rušivých zvuků.");
    }
    if (csRules.length) {
      csLines.push("");
      csLines.push("PEDAGOGICKÁ PRAVIDLA:");
      csLines.push(...csRules);
    }

    if (state.customAdjustments.length) {
      csLines.push("");
      csLines.push("VAŠE DALŠÍ ÚPRAVY:");
      state.customAdjustments.forEach((adj) => {
        csLines.push(`- ${adj}`);
      });
    }

    return { en: enLines.join("\n"), cs: csLines.join("\n") };
  }

  function renderChipSummary() {
    const lang = LANG_MAP[state.spokenLang] || LANG_MAP.cs;
    const lines = [
      state.topic.trim() ? `Téma: ${state.topic.trim()}` : null,
      `Nastavení v Gemini Notebooku (Studio → Audio Overview → Immersive):`,
      `- Jazyk audia: ${lang.cs}`,
      `- Cílová délka: ${state.duration} minut`,
      ``,
      `Štítky Try out (nastavit ručně):`,
      `- Music (Hudba): ${getOptionLabelCs("music", state.chipMusic)} [${state.chipMusic}]`,
      `- Speed (Rychlost): ${getOptionLabelCs("speed", state.chipSpeed)} [${state.chipSpeed}]`,
      `- Voice (Hlas): ${getOptionLabelCs("voice", state.chipVoice)} [${state.chipVoice}]`,
      `- Format (Formát): ${getOptionLabelCs("format", state.chipFormat)} [${state.chipFormat}]`,
      `- Hosts (Moderátoři): ${getOptionLabelCs("hosts", state.chipHosts)} [${state.chipHosts}] (${Math.max(1, Math.min(10, Number(state.speakerCount) || 1))} mluvčích)`,
      `- Tone (Tón): ${getOptionLabelCs("tone", state.chipTone)} [${state.chipTone}]`,
    ].filter((l) => l !== null);

    $("cheatSheetBlock").value = lines.join("\n");
  }

  function renderGoalRecommendations() {
    const rec = window.GOAL_CHIP_RECOMMENDATIONS?.[state.goal];
    if (!rec) return;
    $("goalRecTitle").textContent = rec.label;
    $("goalRecReason").textContent = rec.reason;

    const map = [
      { key: "music", stateKey: "chipMusic", hintId: "hintMusic" },
      { key: "speed", stateKey: "chipSpeed", hintId: "hintSpeed" },
      { key: "voice", stateKey: "chipVoice", hintId: "hintVoice" },
      { key: "format", stateKey: "chipFormat", hintId: "hintFormat" },
      { key: "hosts", stateKey: "chipHosts", hintId: "hintHosts" },
      { key: "tone", stateKey: "chipTone", hintId: "hintTone" },
    ];

    let allMatched = true;
    map.forEach(({ key, stateKey, hintId }) => {
      const btn = $(hintId);
      const recVal = rec.chips[key];
      const recLabel = getOptionLabelCs(key, recVal);
      const matched = state[stateKey] === recVal;
      if (!matched) allMatched = false;
      btn.classList.toggle("matched", matched);
      btn.textContent = matched
        ? `✓ Doporučeno pro tento cíl`
        : `Doporučeno: ${recLabel} (klikněte pro použití)`;
    });

    const applyBtn = $("applyGoalChipsBtn");
    applyBtn.disabled = allMatched;
    applyBtn.textContent = allMatched ? "✓ Doporučené štítky jsou nastaveny" : "✨ Použít doporučené štítky";
  }

  function updateViewTabs() {
    document.querySelectorAll(".tab").forEach((t) => {
      const active = t.dataset.view === state.viewMode;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    const enWrap = $("promptEnWrap");
    const csWrap = $("promptCsWrap");
    if (state.viewMode === "en") {
      enWrap.classList.remove("hidden");
      csWrap.classList.add("hidden");
    } else if (state.viewMode === "cs") {
      enWrap.classList.add("hidden");
      csWrap.classList.remove("hidden");
    } else {
      enWrap.classList.remove("hidden");
      csWrap.classList.remove("hidden");
    }
  }

  function render() {
    const { en, cs } = buildPrompts();
    $("promptEn").value = en;
    $("promptCs").value = cs;

    const len = en.length;
    const counter = $("charCounter");
    counter.textContent = `${len.toLocaleString("cs-CZ")} / ${MAX_CHARS.toLocaleString("cs-CZ")} znaků (EN)`;
    counter.classList.toggle("over", len > MAX_CHARS);

    const fill = $("charBarFill");
    if (fill) {
      const pct = Math.min(100, Math.round((len / MAX_CHARS) * 100));
      fill.style.width = `${pct}%`;
      fill.classList.toggle("warn", len > MAX_CHARS * 0.8 && len <= MAX_CHARS);
      fill.classList.toggle("over", len > MAX_CHARS);
    }

    renderTimeline();

    const lang = LANG_MAP[state.spokenLang] || LANG_MAP.cs;
    $("recSpokenLangLabel").textContent = lang.csAcc;
    $("checkLang").textContent = lang.cs;
    $("checkDuration").textContent = `${state.duration} min`;

    $("langExtras").classList.toggle("hidden", state.spokenLang === "cs");

    renderPresetFilters();
    renderPresets();
    renderCustomPresets();
    renderGoalRecommendations();
    renderChipSummary();
    renderActiveFixes();
    updateViewTabs();
  }

  function renderTimeline() {
    const d = Number(state.duration) || 10;
    $("timelineDurationLabel").textContent = `${d} min`;
    let segments;
    if (d <= 5) {
      segments = [
        { label: "Úvod (0,5 min)", pct: 10, cls: "tl-intro", color: "#6366f1" },
        { label: "Hlavní jádro (3,5 min)", pct: 70, cls: "tl-core", color: "#0d9488" },
        { label: "Shrnutí (1 min)", pct: 20, cls: "tl-outro", color: "#8b5cf6" },
      ];
    } else if (d <= 10) {
      segments = [
        { label: "Úvod (1,5 min)", pct: 15, cls: "tl-intro", color: "#6366f1" },
        { label: "Hlavní body (6,5 min)", pct: 65, cls: "tl-core", color: "#0d9488" },
        { label: "Závěr (2 min)", pct: 20, cls: "tl-outro", color: "#8b5cf6" },
      ];
    } else if (d <= 20) {
      segments = [
        { label: "Úvod (2 min)", pct: 10, cls: "tl-intro", color: "#6366f1" },
        { label: "3–4 kapitoly (14 min)", pct: 70, cls: "tl-core", color: "#0d9488" },
        { label: "Chyby (2 min)", pct: 10, cls: "tl-pitfalls", color: "#f59e0b" },
        { label: "Shrnutí (2 min)", pct: 10, cls: "tl-outro", color: "#8b5cf6" },
      ];
    } else {
      const core = d - 9;
      segments = [
        { label: "Úvod (3 min)", pct: Math.round((3 / d) * 100), cls: "tl-intro", color: "#6366f1" },
        { label: `Hlavní části (${core} min)`, pct: Math.round((core / d) * 100), cls: "tl-core", color: "#0d9488" },
        { label: "Souvislosti (3,5 min)", pct: Math.round((3.5 / d) * 100), cls: "tl-pitfalls", color: "#f59e0b" },
        { label: "Závěr (2,5 min)", pct: Math.round((2.5 / d) * 100), cls: "tl-outro", color: "#8b5cf6" },
      ];
    }

    const track = $("timelineTrack");
    const legend = $("timelineLegend");
    track.innerHTML = segments
      .map((s) => `<div class="tl-seg ${s.cls}" style="width:${s.pct}%" title="${s.label}"></div>`)
      .join("");
    legend.innerHTML = segments
      .map((s) => `<span class="tl-legend-item"><span class="tl-dot" style="background:${s.color}"></span>${s.label}</span>`)
      .join("");
  }

  function renderCustomPresets() {
    const list = $("customPresetsList");
    if (!customPresets.length) {
      list.classList.add("hidden");
      list.innerHTML = "";
      return;
    }
    list.classList.remove("hidden");
    list.innerHTML = "";
    customPresets.forEach((p, idx) => {
      const pill = document.createElement("span");
      pill.className = "custom-preset-pill";
      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.textContent = p.name;
      loadBtn.title = "Načíst uloženou šablonu";
      loadBtn.addEventListener("click", () => {
        state = { ...DEFAULT_STATE, ...p.settings, presetId: "" };
        syncFormFromState();
        saveAndRender();
        showToast(`Načtena vaše šablona: ${p.name}`);
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "del-preset";
      delBtn.textContent = "×";
      delBtn.title = "Smazat šablonu";
      delBtn.addEventListener("click", () => {
        customPresets.splice(idx, 1);
        saveCustomPresets();
        renderCustomPresets();
        showToast(`Smazána šablona: ${p.name}`);
      });
      pill.appendChild(loadBtn);
      pill.appendChild(delBtn);
      list.appendChild(pill);
    });
  }

  function saveCustomPresets() {
    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      // ignore storage errors
    }
  }

  function loadCustomPresets() {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOM_PRESETS_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function syncFormFromState() {
    const fields = [
      "topic", "audience", "priorKnowledge", "goal", "duration", "spokenLang",
      "addressStyle", "cefr", "chipMusic", "chipSpeed", "chipVoice", "chipFormat",
      "chipHosts", "chipTone", "speakerCount", "sfxStyle", "customRoles",
      "grounding", "openingStyle", "closingStyle", "numbersMode", "keyTerms",
      "focusNotes", "avoidNotes", "accent", "speakerBalance", "musicGenre",
      "customSfx", "primarySource", "chapterOutline",
    ];
    fields.forEach((id) => {
      if ($(id)) $(id).value = state[id];
    });
    const checks = [
      "bilingualHelp", "optAntiHype", "optExamples", "optMiniRecaps",
      "optCheckQuestions", "optPauseCues", "optMyths", "optDefineTerms",
      "optClearChapters", "optVerbatimQuotes", "optAccessible",
    ];
    checks.forEach((id) => {
      if ($(id)) $(id).checked = Boolean(state[id]);
    });
  }

  function bindInputs() {
    const fields = [
      "topic", "audience", "priorKnowledge", "goal", "duration", "spokenLang",
      "addressStyle", "cefr", "chipMusic", "chipSpeed", "chipVoice", "chipFormat",
      "chipHosts", "chipTone", "speakerCount", "sfxStyle", "customRoles",
      "grounding", "openingStyle", "closingStyle", "numbersMode", "keyTerms",
      "focusNotes", "avoidNotes", "accent", "speakerBalance", "musicGenre",
      "customSfx", "primarySource", "chapterOutline",
    ];
    fields.forEach((id) => {
      const el = $(id);
      if (!el) return;
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, () => {
        state[id] = el.type === "number" ? Number(el.value) : el.value;
        if (["chipMusic", "chipSpeed", "chipVoice", "chipFormat", "chipHosts", "chipTone"].includes(id)) {
          state.presetId = "";
        }
        saveAndRender();
      });
    });

    const checks = [
      "bilingualHelp", "optAntiHype", "optExamples", "optMiniRecaps",
      "optCheckQuestions", "optPauseCues", "optMyths", "optDefineTerms",
      "optClearChapters", "optVerbatimQuotes", "optAccessible",
    ];
    checks.forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state[id] = el.checked;
        saveAndRender();
      });
    });

    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.viewMode = tab.dataset.view;
        saveAndRender();
      });
    });

    $("copyEnBtn").addEventListener("click", () => {
      copyText($("promptEn").value, "Anglický prompt zkopírován ✓");
    });

    $("copyCsBtn").addEventListener("click", () => {
      copyText($("promptCs").value, "Český prompt zkopírován ✓");
    });

    $("copyCheatSheetBtn").addEventListener("click", () => {
      copyText($("cheatSheetBlock").value, "Celý tahák zkopírován ✓");
    });

    $("saveCustomPresetBtn").addEventListener("click", () => {
      const name = $("customPresetName").value.trim();
      if (!name) {
        showToast("Zadejte prosím název šablony.");
        $("customPresetName").focus();
        return;
      }
      const snapshot = { ...state, customAdjustments: [...state.customAdjustments] };
      const existing = customPresets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
      if (existing >= 0) {
        customPresets[existing] = { name, settings: snapshot };
      } else {
        customPresets.push({ name, settings: snapshot });
      }
      saveCustomPresets();
      $("customPresetName").value = "";
      renderCustomPresets();
      showToast(`Šablona „${name}“ uložena ✓`);
    });

    $("applyGoalChipsBtn").addEventListener("click", () => {
      const rec = window.GOAL_CHIP_RECOMMENDATIONS?.[state.goal];
      if (!rec) return;
      state.chipMusic = rec.chips.music;
      state.chipSpeed = rec.chips.speed;
      state.chipVoice = rec.chips.voice;
      state.chipFormat = rec.chips.format;
      state.chipHosts = rec.chips.hosts;
      state.chipTone = rec.chips.tone;
      state.presetId = "";
      syncFormFromState();
      saveAndRender();
      showToast(`Nastaveny doporučené štítky pro cíl: ${rec.label}`);
    });

    document.querySelectorAll(".chip-hint").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = window.GOAL_CHIP_RECOMMENDATIONS?.[state.goal];
        const key = btn.dataset.chip;
        if (!rec || !key) return;
        const stateKey = "chip" + key.charAt(0).toUpperCase() + key.slice(1);
        if (state[stateKey] === rec.chips[key]) return;
        state[stateKey] = rec.chips[key];
        state.presetId = "";
        syncFormFromState();
        saveAndRender();
      });
    });

    $("applyCustomFixBtn").addEventListener("click", () => {
      interpretCustomFix($("customFixInput").value);
    });

    $("customFixInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        interpretCustomFix($("customFixInput").value);
      }
    });

    $("resetBtn").addEventListener("click", () => {
      state = { ...DEFAULT_STATE, customAdjustments: [] };
      localStorage.removeItem(STORAGE_KEY);
      syncFormFromState();
      render();
      showToast("Nastavení obnoveno na výchozí hodnoty");
    });

    const themeBtn = $("themeToggleBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // ignore
        }
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = $("themeToggleBtn");
    if (btn) {
      btn.textContent = theme === "dark" ? "☀️ Světlý režim" : "🌙 Tmavý režim";
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Kopírování se nezdařilo – označte text ručně.");
    }
    document.body.removeChild(ta);
  }

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function saveAndRender() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
    render();
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") {
        return {
          ...DEFAULT_STATE,
          ...saved,
          customAdjustments: Array.isArray(saved.customAdjustments) ? saved.customAdjustments : [],
        };
      }
    } catch {
      // ignore parse errors
    }
    return { ...DEFAULT_STATE, customAdjustments: [] };
  }

  // Init
  try {
    applyTheme(localStorage.getItem(THEME_KEY) || "light");
  } catch {
    applyTheme("light");
  }
  populateSelect("chipMusic", window.TRY_OUT_OPTIONS.music, state.chipMusic);
  populateSelect("chipSpeed", window.TRY_OUT_OPTIONS.speed, state.chipSpeed);
  populateSelect("chipVoice", window.TRY_OUT_OPTIONS.voice, state.chipVoice);
  populateSelect("chipFormat", window.TRY_OUT_OPTIONS.format, state.chipFormat);
  populateSelect("chipHosts", window.TRY_OUT_OPTIONS.hosts, state.chipHosts);
  populateSelect("chipTone", window.TRY_OUT_OPTIONS.tone, state.chipTone);

  renderQuickFixes();
  syncFormFromState();
  bindInputs();
  render();
})();
