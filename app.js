// Word dictionary
const WORDS_POOL = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
    "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
    "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
    "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
    "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
    "right", "still", "place", "find", "here", "thing", "many", "tell", "very", "through", "life", "child", "down",
    "may", "should", "call", "world", "school", "try", "last", "ask", "need", "too", "feel", "three", "state", "never", "become", "between", "high", "really",
    "something", "another", "much", "family", "own", "leave", "put", "old", "while", "mean", "keep", "student", "why", "let", "great", "same", "big", "group"
];

const KEYBR_LEVELS = [
    { level: 1, chars: ["e", "n", "i", "t", "r"] },
    { level: 2, chars: ["e", "n", "i", "t", "r", "l", "a", "o"] },
    { level: 3, chars: ["e", "n", "i", "t", "r", "l", "a", "o", "s", "d", "c"] },
    { level: 4, chars: ["e", "n", "i", "t", "r", "l", "a", "o", "s", "d", "c", "u", "m", "f", "p", "g"] },
    { level: 5, chars: ["e", "n", "i", "t", "r", "l", "a", "o", "s", "d", "c", "u", "m", "f", "p", "g", "w", "y", "b", "v", "k"] },
    { level: 6, chars: ["e", "n", "i", "t", "r", "l", "a", "o", "s", "d", "c", "u", "m", "f", "p", "g", "w", "y", "b", "v", "k", "j", "x", "q", "z"] }
];

const KEYBOARD_LAYOUTS = {
    qwerty: [
        ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "backspace"],
        ["tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
        ["caps", "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "enter"],
        ["shift", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "shift"],
        ["space"]
    ],
    colemak: [
        ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "backspace"],
        ["tab", "q", "w", "f", "p", "g", "j", "l", "u", "y", ";", "[", "]", "\\"],
        ["caps", "a", "r", "s", "t", "d", "h", "n", "e", "i", "o", "'", "enter"],
        ["shift", "z", "x", "c", "v", "b", "k", "m", ",", ".", "/", "shift"],
        ["space"]
    ],
    dvorak: [
        ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "[", "]", "backspace"],
        ["tab", "'", ",", ".", "p", "y", "f", "g", "c", "r", "l", "/", "=", "\\"],
        ["caps", "a", "o", "e", "u", "i", "d", "h", "t", "n", "s", "-", "enter"],
        ["shift", ";", "q", "j", "k", "x", "b", "m", "w", "v", "z", "shift"],
        ["space"]
    ]
};

// Web Audio API Synthesizer
let audioCtx = null;
function playKeySound(type) {
    if (!document.getElementById("sound-toggle").checked) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (type === "space") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(350, now);
            filter.Q.setValueAtTime(3, now);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.085);
        } else if (type === "error") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(120, now);
            osc.frequency.linearRampToValueAtTime(60, now + 0.12);
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(300, now);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.13);
        } else {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(2000, now + 0.015);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
            osc.start(now);
            osc.stop(now + 0.03);
        }
    } catch (e) {
        console.warn("Audio Context error", e);
    }
}

// App State
const state = {
    mode: "standard",
    limitType: "time",
    limit: 15,
    layout: "qwerty",
    theme: "default",
    sound: true,
    difficulty: "normal",
    caretStyle: "line",
    customText: "The quick brown fox jumps over the lazy dog. Writing clean and responsive applications with beautiful carets makes learning fun.",
    
    // Dynamic values
    words: [],
    activeWordIdx: 0,
    activeLetterIdx: 0,
    typedCharsCount: 0,
    correctCharsCount: 0,
    errorCount: 0,
    streak: 0,
    totalTextLength: 0,

    wpmHistory: [],
    timeElapsed: 0,
    isStarted: false,
    isCompleted: false,
    lastKeyTime: 0,
    keyStats: {},
    keybrLevel: 1
};

// Elements cache
const ui = {
    themeBtn: document.getElementById("theme-btn"),
    themeMenu: document.getElementById("theme-menu"),
    themeActiveName: document.getElementById("theme-active-name"),
    
    modeSelector: document.getElementById("mode-selector"),
    limitSelector: document.getElementById("limit-selector"),
    limitLabel: document.getElementById("limit-label"),
    timeOptions: document.getElementById("time-options"),
    wordsOptions: document.getElementById("words-options"),
    keybrOptions: document.getElementById("keybr-options"),
    customOptions: document.getElementById("custom-options"),
    changeCustomBtn: document.getElementById("change-custom-btn"),
    keybrLevelInfo: document.getElementById("keybr-level-info"),
    difficultySelector: document.getElementById("difficulty-selector"),
    caretSelector: document.getElementById("caret-selector"),
    layoutSelector: document.getElementById("layout-selector"),
    soundToggle: document.getElementById("sound-toggle"),
    
    timerVal: document.getElementById("timer-val"),
    timerUnit: document.getElementById("timer-unit"),
    wpmLive: document.getElementById("wpm-live"),
    wpmVal: document.getElementById("wpm-val"),
    accLive: document.getElementById("acc-live"),
    accVal: document.getElementById("acc-val"),
    streakLive: document.getElementById("streak-live"),
    streakVal: document.getElementById("streak-val"),
    
    progressWrap: document.getElementById("progress-wrap"),
    progressFill: document.getElementById("progress-fill"),
    capsWarning: document.getElementById("caps-warning"),
    keybrFocusPanel: document.getElementById("keybr-focus-panel"),
    focusKeysList: document.getElementById("focus-keys-list"),
    
    typingContainer: document.getElementById("typing-container"),
    typingArena: document.getElementById("typing-arena"),
    wordsWrapper: document.getElementById("words-wrapper"),
    typingInput: document.getElementById("typing-input"),
    caret: document.getElementById("caret"),
    focusOverlay: document.getElementById("focus-overlay"),
    
    virtualKeyboard: document.getElementById("virtual-keyboard"),
    restartBtn: document.getElementById("restart-btn"),
    
    resultsModal: document.getElementById("results-modal"),
    resWpm: document.getElementById("res-wpm"),
    resRawWpm: document.getElementById("res-raw-wpm"),
    resAcc: document.getElementById("res-acc"),
    resErrCount: document.getElementById("res-err-count"),
    resType: document.getElementById("res-type"),
    resLayoutName: document.getElementById("res-layout-name"),
    resPb: document.getElementById("res-pb"),
    resPbLabel: document.getElementById("res-pb-label"),
    resRestartBtn: document.getElementById("res-restart-btn"),
    statsChart: document.getElementById("stats-chart"),
    
    customTextModal: document.getElementById("custom-text-modal"),
    customTextInput: document.getElementById("custom-text-input"),
    customTextCancel: document.getElementById("custom-text-cancel"),
    customTextSave: document.getElementById("custom-text-save")
};

function loadPreferences() {
    state.theme = localStorage.getItem("sk_theme") || "default";
    applyTheme(state.theme);
    
    state.layout = localStorage.getItem("sk_layout") || "qwerty";
    updateLayoutSelector(state.layout);
    
    const savedSound = localStorage.getItem("sk_sound");
    state.sound = savedSound !== "false";
    ui.soundToggle.checked = state.sound;
    
    state.mode = localStorage.getItem("sk_mode") || "standard";
    state.limitType = localStorage.getItem("sk_limit_type") || "time";
    state.limit = parseInt(localStorage.getItem("sk_limit") || "15");
    
    state.keybrLevel = parseInt(localStorage.getItem("sk_keybr_level") || "1");
    state.difficulty = localStorage.getItem("sk_difficulty") || "normal";
    state.caretStyle = localStorage.getItem("sk_caret") || "line";
    state.customText = localStorage.getItem("sk_custom_text") || state.customText;
    
    try {
        state.keyStats = JSON.parse(localStorage.getItem("sk_keystats") || "{}");
    } catch (e) {
        state.keyStats = {};
    }
    
    updateDifficultySelector(state.difficulty);
    updateCaretSelector(state.caretStyle);
    updateModeSelector(state.mode);
    updateLimitSelector();
}

function savePreferences() {
    localStorage.setItem("sk_theme", state.theme);
    localStorage.setItem("sk_layout", state.layout);
    localStorage.setItem("sk_sound", state.sound);
    localStorage.setItem("sk_mode", state.mode);
    localStorage.setItem("sk_limit_type", state.limitType);
    localStorage.setItem("sk_limit", state.limit);
    localStorage.setItem("sk_keybr_level", state.keybrLevel);
    localStorage.setItem("sk_difficulty", state.difficulty);
    localStorage.setItem("sk_caret", state.caretStyle);
    localStorage.setItem("sk_custom_text", state.customText);
    localStorage.setItem("sk_keystats", JSON.stringify(state.keyStats));
}

function applyTheme(name) {
    document.body.className = "";
    if (name !== "default") {
        document.body.classList.add(`theme-${name}`);
    }
    ui.themeActiveName.textContent = name;
    document.querySelectorAll(".theme-menu-item").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.theme === name);
    });
    state.theme = name;
}

function updateLayoutSelector(name) {
    document.querySelectorAll("#layout-selector button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.layout === name);
    });
    state.layout = name;
    renderVirtualKeyboard();
}

function updateDifficultySelector(diff) {
    document.querySelectorAll("#difficulty-selector button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.difficulty === diff);
    });
    state.difficulty = diff;
}

function updateCaretSelector(style) {
    document.querySelectorAll("#caret-selector button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.caret === style);
    });
    state.caretStyle = style;
    ui.caret.className = `caret style-${style}`;
    positionCaret();
}

function updateModeSelector(modeName) {
    document.querySelectorAll("#mode-selector button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.mode === modeName);
    });
    state.mode = modeName;
    
    // Hide subsets
    ui.timeOptions.classList.add("hidden");
    ui.wordsOptions.classList.add("hidden");
    ui.keybrOptions.classList.add("hidden");
    ui.customOptions.classList.add("hidden");
    ui.keybrFocusPanel.classList.add("hidden");

    if (modeName === "standard") {
        ui.limitLabel.textContent = state.limitType;
        ui.limitLabel.classList.add("clickable");
        if (state.limitType === "time") {
            ui.timeOptions.classList.remove("hidden");
        } else {
            ui.wordsOptions.classList.remove("hidden");
        }
    } else if (modeName === "keybr") {
        ui.limitLabel.textContent = "level";
        ui.limitLabel.classList.remove("clickable");
        ui.keybrOptions.classList.remove("hidden");
        
        // Highlight active Keybr level button
        document.querySelectorAll("#keybr-options button").forEach(btn => {
            btn.classList.toggle("active", parseInt(btn.dataset.level) === state.keybrLevel);
        });
        
        const chars = KEYBR_LEVELS[state.keybrLevel - 1].chars.join(", ");
        ui.keybrLevelInfo.textContent = `(${chars})`;
        
        ui.keybrFocusPanel.classList.remove("hidden");
        updateKeybrFocusPanel();
    } else {
        ui.limitLabel.textContent = "custom";
        ui.limitLabel.classList.remove("clickable");
        ui.customOptions.classList.remove("hidden");
    }
}

function updateLimitSelector() {
    if (state.mode === "standard") {
        const parent = state.limitType === "time" ? ui.timeOptions : ui.wordsOptions;
        parent.querySelectorAll("button").forEach(btn => {
            btn.classList.toggle("active", parseInt(btn.dataset.limit) === state.limit);
        });
    }
}

function updateKeybrFocusPanel() {
    if (state.mode !== "keybr") return;
    const chars = KEYBR_LEVELS[state.keybrLevel - 1].chars;
    let worst = [];
    
    chars.forEach(c => {
        const keyData = state.keyStats[c];
        if (keyData && keyData.total > 0) {
            const errorRate = keyData.errors / keyData.total;
            const avgLat = keyData.latencies.reduce((a, b) => a + b, 0) / keyData.latencies.length;
            if (errorRate > 0.1 || avgLat > 250) {
                worst.push({ c, score: avgLat + (errorRate * 600) });
            }
        }
    });
    
    ui.focusKeysList.innerHTML = "";
    if (worst.length > 0) {
        worst.sort((a, b) => b.score - a.score).slice(0, 3).forEach(x => {
            const span = document.createElement("span");
            span.className = "focus-key-tag";
            span.textContent = x.c;
            ui.focusKeysList.appendChild(span);
        });
    } else {
        // Show current level new keys
        const current = KEYBR_LEVELS[state.keybrLevel - 1].chars;
        const prev = state.keybrLevel > 1 ? KEYBR_LEVELS[state.keybrLevel - 2].chars : [];
        const diff = current.filter(x => !prev.includes(x));
        const showList = diff.length > 0 ? diff : current.slice(0, 3);
        
        showList.forEach(x => {
            const span = document.createElement("span");
            span.className = "focus-key-tag";
            span.textContent = x;
            ui.focusKeysList.appendChild(span);
        });
    }
}

function generateText() {
    state.words = [];
    if (state.mode === "standard") {
        const count = state.limitType === "words" ? state.limit : 40;
        for (let i = 0; i < count; i++) {
            state.words.push(WORDS_POOL[Math.floor(Math.random() * WORDS_POOL.length)]);
        }
    } else if (state.mode === "keybr") {
        const count = 30; // lessons are exactly 30 words
        const chars = KEYBR_LEVELS[state.keybrLevel - 1].chars;
        const vowels = chars.filter(c => ["e", "a", "o", "i", "u", "y"].includes(c));
        const cons = chars.filter(c => !vowels.includes(c));
        
        for (let i = 0; i < count; i++) {
            const len = 3 + Math.floor(Math.random() * 4);
            let w = "";
            let useVowel = Math.random() > 0.5;
            for (let j = 0; j < len; j++) {
                if (useVowel && vowels.length > 0) {
                    w += vowels[Math.floor(Math.random() * vowels.length)];
                } else if (cons.length > 0) {
                    w += cons[Math.floor(Math.random() * cons.length)];
                } else {
                    w += chars[Math.floor(Math.random() * chars.length)];
                }
                useVowel = !useVowel;
            }
            state.words.push(w);
        }
    } else {
        const clean = state.customText.trim().replace(/\s+/g, ' ');
        state.words = clean ? clean.split(" ") : ["empty"];
    }
    
    // Calculate total character length for accurate progress bar fill
    state.totalTextLength = state.words.reduce((sum, word) => sum + word.length + 1, 0) - 1;
    renderArena();
}

function renderArena() {
    ui.wordsWrapper.innerHTML = "";
    ui.wordsWrapper.style.transform = "translateY(0px)";
    
    state.words.forEach((wordText, wordIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.className = "word";
        if (wordIdx === 0) wordSpan.classList.add("active-word");
        
        for (let i = 0; i < wordText.length; i++) {
            const letter = document.createElement("span");
            letter.className = "letter";
            letter.textContent = wordText[i];
            wordSpan.appendChild(letter);
        }
        ui.wordsWrapper.appendChild(wordSpan);
    });
    
    state.activeWordIdx = 0;
    state.activeLetterIdx = 0;
    setTimeout(positionCaret, 25);
}

// POSITIONS CARET RELATIVE TO TYPING ARENA BOX (Transforms safe)
function positionCaret() {
    const activeWordEl = ui.wordsWrapper.childNodes[state.activeWordIdx];
    if (!activeWordEl) return;
    
    const arenaRect = ui.typingArena.getBoundingClientRect();
    const isEndOfWord = state.activeLetterIdx >= activeWordEl.childNodes.length;
    let target = null;
    
    if (isEndOfWord) {
        target = activeWordEl.childNodes[activeWordEl.childNodes.length - 1];
        if (target) {
            const rect = target.getBoundingClientRect();
            ui.caret.style.left = (rect.right - arenaRect.left) + "px";
            ui.caret.style.top = (rect.top - arenaRect.top) + "px";
            ui.caret.style.height = rect.height + "px";
            if (state.caretStyle === "block" || state.caretStyle === "underline") {
                ui.caret.style.width = "12px";
            } else {
                ui.caret.style.width = "2.5px";
            }
        }
    } else {
        target = activeWordEl.childNodes[state.activeLetterIdx];
        if (target) {
            const rect = target.getBoundingClientRect();
            ui.caret.style.left = (rect.left - arenaRect.left) + "px";
            ui.caret.style.top = (rect.top - arenaRect.top) + "px";
            ui.caret.style.height = rect.height + "px";
            if (state.caretStyle === "block" || state.caretStyle === "underline") {
                ui.caret.style.width = rect.width + "px";
            } else {
                ui.caret.style.width = "2.5px";
            }
        }
    }
    
    // Auto-scroll logic
    if (target) {
        const topOffset = target.offsetTop;
        if (topOffset > 38) {
            ui.wordsWrapper.style.transform = `translateY(-${topOffset - 6}px)`;
        } else {
            ui.wordsWrapper.style.transform = "translateY(0px)";
        }
    }
}

function renderVirtualKeyboard() {
    ui.virtualKeyboard.innerHTML = "";
    const layout = KEYBOARD_LAYOUTS[state.layout];
    
    layout.forEach(row => {
        const rowEl = document.createElement("div");
        rowEl.className = "keyboard-row";
        
        row.forEach(k => {
            const keyEl = document.createElement("div");
            keyEl.className = "key";
            keyEl.textContent = k;
            
            if (k === "space") keyEl.classList.add("space");
            else if (k === "backspace") keyEl.classList.add("backspace");
            else if (k === "tab") keyEl.classList.add("tab");
            else if (k === "caps") keyEl.classList.add("caps");
            else if (k === "enter") keyEl.classList.add("enter");
            else if (k === "shift") keyEl.classList.add("shift");
            
            let val = k === "space" ? " " : k;
            keyEl.dataset.keyval = val;
            
            if (val.length === 1 && val.match(/[a-z]/i)) {
                const lower = val.toLowerCase();
                const data = state.keyStats[lower];
                if (data && data.total > 0) {
                    const avgLat = data.latencies.reduce((a,b)=>a+b,0)/data.latencies.length;
                    const errRate = data.errors / data.total;
                    const score = avgLat + (errRate * 600);
                    if (score < 180) keyEl.classList.add("heat-0");
                    else if (score < 260) keyEl.classList.add("heat-1");
                    else if (score < 340) keyEl.classList.add("heat-2");
                    else if (score < 450) keyEl.classList.add("heat-3");
                    else keyEl.classList.add("heat-4");
                }
            }
            rowEl.appendChild(keyEl);
        });
        ui.virtualKeyboard.appendChild(rowEl);
    });
}

function setKeyVisualActive(keyName, isActive) {
    let lower = keyName.toLowerCase();
    if (keyName === " ") lower = " ";
    
    ui.virtualKeyboard.querySelectorAll(".key").forEach(k => {
        if (k.dataset.keyval === lower) {
            k.classList.toggle("active", isActive);
        } else if (lower === "backspace" && k.classList.contains("backspace")) {
            k.classList.toggle("active", isActive);
        } else if (lower === "tab" && k.classList.contains("tab")) {
            k.classList.toggle("active", isActive);
        } else if (lower === "shift" && k.classList.contains("shift")) {
            k.classList.toggle("active", isActive);
        }
    });
}

function trackKeyStats(char, latencyMs, isError) {
    const lower = char.toLowerCase();
    if (!lower.match(/[a-z]/)) return;
    
    if (!state.keyStats[lower]) {
        state.keyStats[lower] = { latencies: [], errors: 0, total: 0 };
    }
    const data = state.keyStats[lower];
    data.total++;
    if (isError) data.errors++;
    data.latencies.push(latencyMs);
    if (data.latencies.length > 15) data.latencies.shift();
    savePreferences();
}

function updateProgressBar() {
    let pct = 0;
    if (state.mode === "standard" && state.limitType === "time") {
        pct = (state.timeElapsed / state.limit) * 100;
    } else {
        // Character count ratio
        let typedCount = 0;
        for (let i = 0; i < state.activeWordIdx; i++) {
            typedCount += state.words[i].length + 1; // plus space
        }
        typedCount += state.activeLetterIdx;
        pct = (typedCount / state.totalTextLength) * 100;
    }
    ui.progressFill.style.width = Math.min(100, Math.max(0, pct)) + "%";
}

function resetTest() {
    state.isStarted = false;
    state.isCompleted = false;
    state.activeWordIdx = 0;
    state.activeLetterIdx = 0;
    state.typedCharsCount = 0;
    state.correctCharsCount = 0;
    state.errorCount = 0;
    state.streak = 0;
    state.timeElapsed = 0;
    state.lastKeyTime = 0;
    state.wpmHistory = [];
    
    if (state.secondInterval) {
        clearInterval(state.secondInterval);
        state.secondInterval = null;
    }
    
    ui.resultsModal.classList.remove("show");
    updateModeSelector(state.mode);
    
    ui.streakLive.classList.add("hidden");
    ui.streakVal.textContent = "0";
    
    if (state.mode === "standard" && state.limitType === "time") {
        ui.timerVal.textContent = state.limit;
        ui.timerUnit.textContent = "s";
        ui.wpmLive.classList.add("hidden");
        ui.accLive.classList.add("hidden");
    } else {
        ui.timerVal.textContent = "0";
        ui.timerUnit.textContent = "s";
        ui.wpmLive.classList.remove("hidden");
        ui.wpmVal.textContent = "0";
        ui.accLive.classList.remove("hidden");
        ui.accVal.textContent = "100";
    }
    
    ui.progressFill.style.width = "0%";
    generateText();
    renderVirtualKeyboard();
    ui.typingInput.value = "";
    ui.typingInput.focus();
}

function startTimer() {
    state.isStarted = true;
    state.lastKeyTime = performance.now();
    
    state.secondInterval = setInterval(() => {
        state.timeElapsed++;
        
        const currentWpm = Math.round((state.correctCharsCount / 5) / (state.timeElapsed / 60)) || 0;
        state.wpmHistory.push(currentWpm);
        
        updateProgressBar();
        
        if (state.mode === "standard" && state.limitType === "time") {
            const left = state.limit - state.timeElapsed;
            ui.timerVal.textContent = left;
            if (left <= 0) completeTest();
        } else {
            ui.timerVal.textContent = state.timeElapsed;
            ui.wpmVal.textContent = currentWpm;
            
            const liveAcc = state.typedCharsCount > 0 ? Math.round((state.correctCharsCount / state.typedCharsCount) * 100) : 100;
            ui.accVal.textContent = liveAcc;
        }
    }, 1000);
}

function getPersonalBestKey() {
    if (state.mode === "standard") {
        return `sk_pb_standard_${state.limitType}_${state.limit}`;
    }
    return `sk_pb_${state.mode}`;
}

function completeTest() {
    state.isCompleted = true;
    if (state.secondInterval) {
        clearInterval(state.secondInterval);
        state.secondInterval = null;
    }
    
    const duration = state.timeElapsed || 1;
    const finalWpm = Math.round((state.correctCharsCount / 5) / (duration / 60));
    const finalRaw = Math.round((state.typedCharsCount / 5) / (duration / 60));
    const acc = state.typedCharsCount > 0 ? Math.round((state.correctCharsCount / state.typedCharsCount) * 100) : 100;
    
    // Keybr automatic progression logic
    if (state.mode === "keybr" && acc >= 96 && finalWpm >= 35 && state.keybrLevel < 6) {
        state.keybrLevel++;
        savePreferences();
    }
    
    // Personal Best logic
    const pbKey = getPersonalBestKey();
    const currentPb = parseInt(localStorage.getItem(pbKey) || "0");
    if (finalWpm > currentPb) {
        localStorage.setItem(pbKey, finalWpm.toString());
        ui.resPb.textContent = finalWpm;
        ui.resPbLabel.textContent = "NEW PB!";
        ui.resPbLabel.style.color = "var(--main)";
    } else {
        ui.resPb.textContent = currentPb || "—";
        ui.resPbLabel.textContent = "personal best";
        ui.resPbLabel.style.color = "var(--sub)";
    }
    
    ui.resWpm.textContent = finalWpm;
    ui.resRawWpm.textContent = `raw: ${finalRaw}`;
    ui.resAcc.textContent = `${acc}%`;
    ui.resErrCount.textContent = `errors: ${state.errorCount}`;
    
    let label = "";
    if (state.mode === "standard") {
        label = `standard ${state.limitType} ${state.limit}`;
    } else if (state.mode === "keybr") {
        label = `keybr level ${state.keybrLevel}`;
    } else {
        label = `custom text`;
    }
    ui.resType.textContent = label;
    ui.resLayoutName.textContent = `layout: ${state.layout}`;
    
    ui.progressFill.style.width = "100%";
    renderChart();
    ui.resultsModal.classList.add("show");
}

function renderChart() {
    const canvas = ui.statsChart;
    const ctx = canvas.getContext("2d");
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0,0,w,h);
    
    const history = state.wpmHistory.length > 0 ? state.wpmHistory : [0];
    const max = Math.max(...history, 50);
    const len = history.length;
    
    const css = getComputedStyle(document.body);
    const mainColor = css.getPropertyValue("--main").trim();
    const subColor = css.getPropertyValue("--sub").trim();
    
    // Draw background grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = 20 + (h - 50) * (i / 4);
        ctx.beginPath();
        ctx.moveTo(35, y);
        ctx.lineTo(w - 15, y);
        ctx.stroke();
        
        ctx.fillStyle = subColor;
        ctx.font = "9px monospace";
        ctx.fillText(Math.round(max - (max * (i / 4))), 8, y + 3);
    }
    
    // Draw WPM line
    if (len > 1) {
        ctx.beginPath();
        for (let i = 0; i < len; i++) {
            const x = 35 + (w - 50) * (i / (len - 1));
            const y = 20 + (h - 50) * (1 - (history[i] / max));
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 3.5;
        ctx.stroke();
    }
}

function triggerSuddenDeathFail() {
    playKeySound("error");
    ui.typingContainer.classList.add("sudden-death-flash");
    setTimeout(() => {
        ui.typingContainer.classList.remove("sudden-death-flash");
        resetTest();
    }, 200);
}

function handleTypingInput(e) {
    if (state.isCompleted) return;
    if (e.key === "Enter" || e.key === "Escape" || e.key === "Tab") return;
    
    if (!state.isStarted && e.key.length === 1) {
        startTimer();
    }
    
    const activeWordEl = ui.wordsWrapper.childNodes[state.activeWordIdx];
    if (!activeWordEl) return;
    
    const wordText = state.words[state.activeWordIdx];
    const now = performance.now();
    const latency = state.lastKeyTime > 0 ? (now - state.lastKeyTime) : 0;
    state.lastKeyTime = now;
    
    ui.caret.classList.add("typing");
    clearTimeout(ui.caret.timeoutId);
    ui.caret.timeoutId = setTimeout(() => ui.caret.classList.remove("typing"), 450);

    if (e.key === "Backspace") {
        if (state.activeLetterIdx > 0) {
            state.activeLetterIdx--;
            const letter = activeWordEl.childNodes[state.activeLetterIdx];
            if (letter.classList.contains("extra")) {
                letter.remove();
            } else {
                letter.className = "letter";
            }
            playKeySound("click");
            state.streak = Math.max(0, state.streak - 1);
            ui.streakVal.textContent = state.streak;
        } else if (state.activeWordIdx > 0) {
            const prev = ui.wordsWrapper.childNodes[state.activeWordIdx - 1];
            if (prev.classList.contains("error-word") || prev.querySelector(".incorrect, .extra")) {
                state.activeWordIdx--;
                state.activeLetterIdx = prev.childNodes.length;
                prev.classList.add("active-word");
                activeWordEl.classList.remove("active-word");
                playKeySound("click");
            }
        }
        positionCaret();
        return;
    }
    
    if (e.key === " ") {
        if (state.activeLetterIdx === 0) return;
        const currentTyped = Array.from(activeWordEl.childNodes).map(n => n.textContent).join("");
        
        if (wordText === currentTyped && state.activeLetterIdx === wordText.length) {
            activeWordEl.className = "word";
        } else {
            activeWordEl.className = "word error-word";
            state.streak = 0;
            ui.streakVal.textContent = "0";
            if (state.difficulty === "sudden") {
                triggerSuddenDeathFail();
                return;
            }
        }
        
        playKeySound("space");
        activeWordEl.classList.remove("active-word");
        state.activeWordIdx++;
        state.activeLetterIdx = 0;
        
        if (state.activeWordIdx >= state.words.length) {
            completeTest();
        } else {
            ui.wordsWrapper.childNodes[state.activeWordIdx].classList.add("active-word");
            positionCaret();
        }
        updateProgressBar();
        return;
    }
    
    if (e.key.length === 1) {
        state.typedCharsCount++;
        const target = wordText[state.activeLetterIdx];
        
        if (state.activeLetterIdx < wordText.length) {
            const letterEl = activeWordEl.childNodes[state.activeLetterIdx];
            if (e.key === target) {
                letterEl.classList.add("correct");
                state.correctCharsCount++;
                state.streak++;
                playKeySound("click");
                trackKeyStats(e.key, latency, false);
            } else {
                letterEl.classList.add("incorrect");
                state.errorCount++;
                state.streak = 0;
                trackKeyStats(target, latency, true);
                if (state.difficulty === "sudden") {
                    triggerSuddenDeathFail();
                    return;
                } else {
                    playKeySound("error");
                }
            }
            state.activeLetterIdx++;
        } else {
            // Extra letters
            const extra = document.createElement("span");
            extra.className = "letter extra";
            extra.textContent = e.key;
            activeWordEl.appendChild(extra);
            state.errorCount++;
            state.streak = 0;
            if (state.difficulty === "sudden") {
                triggerSuddenDeathFail();
                return;
            } else {
                playKeySound("error");
            }
            state.activeLetterIdx++;
        }
        
        // Update live stats & streak WPM/accuracy/streak UI
        ui.streakVal.textContent = state.streak;
        if (state.streak >= 5) {
            ui.streakLive.classList.remove("hidden");
        } else {
            ui.streakLive.classList.add("hidden");
        }
        
        positionCaret();
        updateProgressBar();
        
        // Completion triggers
        if (state.activeWordIdx >= state.words.length - 1 && state.activeLetterIdx >= wordText.length) {
            completeTest();
        }
    }
}

function initEvents() {
    ui.themeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        ui.themeMenu.classList.toggle("show");
    });
    
    document.addEventListener("click", () => ui.themeMenu.classList.remove("show"));
    
    ui.themeMenu.addEventListener("click", (e) => {
        const item = e.target.closest(".theme-menu-item");
        if (item) {
            applyTheme(item.dataset.theme);
            savePreferences();
            renderVirtualKeyboard();
        }
    });
    
    ui.modeSelector.addEventListener("click", (e) => {
        const btn = e.target.closest(".config-btn");
        if (!btn) return;
        const mode = btn.dataset.mode;
        
        state.mode = mode;
        updateModeSelector(mode);
        savePreferences();
        
        if (mode === "custom") {
            ui.customTextInput.value = state.customText;
            ui.customTextModal.classList.add("show");
        } else {
            resetTest();
        }
    });
    
    ui.limitSelector.addEventListener("click", (e) => {
        const btn = e.target.closest(".config-btn");
        if (!btn) return;
        
        // Level button click on Keybr Options panel
        if (btn.dataset.level) {
            state.keybrLevel = parseInt(btn.dataset.level);
            updateModeSelector("keybr");
            savePreferences();
            resetTest();
            return;
        }
        
        // Normal time/words selector limit buttons
        const limit = parseInt(btn.dataset.limit);
        if (limit) {
            state.limit = limit;
            updateLimitSelector();
            savePreferences();
            resetTest();
        }
    });
    
    ui.difficultySelector.addEventListener("click", (e) => {
        const btn = e.target.closest(".config-btn");
        if (!btn) return;
        updateDifficultySelector(btn.dataset.difficulty);
        savePreferences();
        resetTest();
    });
    
    ui.caretSelector.addEventListener("click", (e) => {
        const btn = e.target.closest(".config-btn");
        if (!btn) return;
        updateCaretSelector(btn.dataset.caret);
        savePreferences();
    });
    
    ui.layoutSelector.addEventListener("click", (e) => {
        const btn = e.target.closest(".config-btn");
        if (!btn) return;
        state.layout = btn.dataset.layout;
        updateLayoutSelector(state.layout);
        savePreferences();
        resetTest();
    });
    
    ui.soundToggle.addEventListener("change", (e) => {
        state.sound = e.target.checked;
        savePreferences();
    });
    
    document.getElementById("logo-btn").addEventListener("click", resetTest);
    ui.typingContainer.addEventListener("click", () => ui.typingInput.focus());
    ui.typingInput.addEventListener("focus", () => ui.typingContainer.classList.add("focused"));
    ui.typingInput.addEventListener("blur", () => ui.typingContainer.classList.remove("focused"));
    
    // Keydown hooks
    window.addEventListener("keydown", (e) => {
        // Detect Caps Lock Warning
        if (e.getModifierState && e.getModifierState("CapsLock")) {
            ui.capsWarning.classList.remove("hidden");
        } else {
            ui.capsWarning.classList.add("hidden");
        }
        
        if (ui.customTextModal.classList.contains("show")) return;
        
        setKeyVisualActive(e.key, true);
        
        if (e.key === "Escape" || e.key === "Tab") {
            e.preventDefault();
            resetTest();
            return;
        }
        
        if (e.key === "Enter" && document.activeElement !== ui.typingInput) {
            resetTest();
            return;
        }
        
        if (document.activeElement !== ui.typingInput && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            ui.typingInput.focus();
        }
    });
    
    window.addEventListener("keyup", (e) => {
        if (ui.customTextModal.classList.contains("show")) return;
        setKeyVisualActive(e.key, false);
    });
    
    ui.typingInput.addEventListener("keydown", handleTypingInput);
    ui.restartBtn.addEventListener("click", resetTest);
    ui.resRestartBtn.addEventListener("click", resetTest);
    
    ui.changeCustomBtn.addEventListener("click", () => {
        ui.customTextInput.value = state.customText;
        ui.customTextModal.classList.add("show");
    });
    
    ui.customTextCancel.addEventListener("click", () => {
        ui.customTextModal.classList.remove("show");
        if (state.words.length === 0) {
            state.mode = "standard";
            updateModeSelector("standard");
            resetTest();
        }
    });
    
    ui.customTextSave.addEventListener("click", () => {
        const val = ui.customTextInput.value.trim();
        if (val) {
            state.customText = val;
            savePreferences();
            ui.customTextModal.classList.remove("show");
            resetTest();
        }
    });
    
    ui.limitLabel.addEventListener("click", () => {
        if (state.mode !== "standard") return;
        state.limitType = state.limitType === "time" ? "words" : "time";
        state.limit = state.limitType === "time" ? 15 : 25;
        updateModeSelector(state.mode);
        updateLimitSelector();
        resetTest();
    });
    
    window.addEventListener("resize", () => {
        positionCaret();
        if (state.isCompleted) renderChart();
    });
}

function init() {
    loadPreferences();
    initEvents();
    resetTest();
}

window.addEventListener("DOMContentLoaded", init);
