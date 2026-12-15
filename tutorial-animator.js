/**
 * TutorialAnimator — Declarative board-space & token animation engine
 * for Rulebook Companion walkthroughs.
 *
 * Supports moving, spawning, highlighting, and removing SVG token models
 * directly over the game's boardMap using percentage (x, y) anchor coordinates.
 */
(function (global) {
  "use strict";

  const RESOURCE_TOKENS = new Set([
    "water", "solari-1", "solari-5", "spice-1", "spice-5"
  ]);

  const SPECIAL_TOKENS = new Set([
    "sandworm", "shield-wall", "maker-hook", "first-player", "feyd-token",
    "alliance-emperor", "alliance-spacing-guild", "alliance-bene-gesserit",
    "alliance-fremen", "swordmaster", "high-council-seat"
  ]);

  // Extra logical anchors on the Dune: Imperium – Uprising board (percentage coords)
  const BUILTIN_ANCHORS = {
    "player-supply":         { x: 10, y: 92 },
    "player-supply-2":       { x: 16, y: 92 },
    "bank":                  { x: 92, y: 88 },
    "conflict-zone":         { x: 58, y: 78 },
    "conflict-zone-2":       { x: 64, y: 78 },
    "conflict-zone-3":       { x: 52, y: 80 },
    "garrison":              { x: 76, y: 83 },
    "garrison-2":            { x: 81, y: 83 },
    "combat-track":          { x: 56, y: 93 },
    "combat-track-high":     { x: 72, y: 93 },
    "vp-track":              { x: 94, y: 66 },
    "vp-track-up":           { x: 94, y: 52 },
    "faction-emperor":       { x: 8,  y: 19 },
    "faction-emperor-up":    { x: 8,  y: 13 },
    "faction-emperor-ally":  { x: 12, y: 11 },
    "faction-guild":         { x: 8,  y: 42 },
    "faction-guild-up":      { x: 8,  y: 36 },
    "faction-bg":            { x: 8,  y: 67 },
    "faction-bg-up":         { x: 8,  y: 61 },
    "faction-fremen":        { x: 8,  y: 90 },
    "faction-fremen-up":     { x: 8,  y: 84 },
    "faction-fremen-ally":   { x: 12, y: 82 },
    "shield-wall-pos":       { x: 65, y: 47 },
    "spy-post-hagga":        { x: 48, y: 52 },
    "spy-post-landsraad":    { x: 46, y: 15 },
    "spy-post-cities":       { x: 73, y: 36 },
    "high-council-seat-pos": { x: 45, y: 8  },
    "swordmaster-pos":       { x: 55, y: 18 },
    "first-player-pos":      { x: 10, y: 86 }
  };

  function resolveTokenUrl(gameId, tokenKey) {
    if (!tokenKey) return "";
    if (tokenKey.includes("/") || tokenKey.endsWith(".svg") || tokenKey.endsWith(".webp") || tokenKey.endsWith(".png")) {
      return tokenKey;
    }
    const base = `./assets/${gameId}/tokens`;
    if (RESOURCE_TOKENS.has(tokenKey)) return `${base}/resources/${tokenKey}.svg`;
    if (SPECIAL_TOKENS.has(tokenKey)) return `${base}/special/${tokenKey}.svg`;
    return `${base}/player-pieces/${tokenKey}.svg`;
  }

  function buildAnchorMap(game) {
    const map = Object.assign({}, BUILTIN_ANCHORS);
    if (game && game.boardMap && Array.isArray(game.boardMap.spaces)) {
      game.boardMap.spaces.forEach((s) => {
        if (s && s.id && typeof s.x === "number" && typeof s.y === "number") {
          map[s.id] = { x: s.x, y: s.y, name: s.name };
        }
      });
    }
    if (game && game.boardMap && game.boardMap.anchors) {
      Object.assign(map, game.boardMap.anchors);
    }
    return map;
  }

  function resolvePoint(ref, anchorMap) {
    if (!ref) return { x: 50, y: 50 };
    if (typeof ref === "string") {
      return anchorMap[ref] || { x: 50, y: 50 };
    }
    if (typeof ref === "object") {
      if (ref.anchor && anchorMap[ref.anchor]) {
        const base = anchorMap[ref.anchor];
        return {
          x: base.x + (ref.dx || 0),
          y: base.y + (ref.dy || 0)
        };
      }
      if (typeof ref.x === "number" && typeof ref.y === "number") {
        return { x: ref.x, y: ref.y };
      }
    }
    return { x: 50, y: 50 };
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mount(containerEl, opts) {
    if (!containerEl || !opts || !opts.scene) return null;

    const { game, lang, scene, localizeFn } = opts;
    const loc = typeof localizeFn === "function" ? localizeFn : (s) => s;
    const anchorMap = buildAnchorMap(game);
    const bm = game.boardMap || {};
    const boardImg = (lang === "cz" && bm.imageCz) ? bm.imageCz : (bm.imageEn || bm.imageCz || "");

    const steps = Array.isArray(scene.steps) ? scene.steps : [];
    const totalSteps = steps.length;
    const prefersReduced = Boolean(
      global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );

    let speed = 1;
    let isPlaying = false;
    let destroyed = false;
    let activeFocus = scene.focus || null;
    let zoomed = Boolean(activeFocus && activeFocus.scale && activeFocus.scale > 1);
    let currentStepIdx = -1;
    let timers = [];
    const tokens = new Map();

    // Build stage DOM
    const sceneTitle = loc(scene.title || "Animovaná ukážka ťahu");
    const defaultCaption = loc(scene.caption || "Sleduj presun žetónov na hracej doske.");
    const hasAnyFocus = Boolean(scene.focus || steps.some((s) => s && s.focus));

    containerEl.innerHTML = `
      <div class="ta-card rounded-xl bg-[var(--background)] border border-[var(--border)] overflow-hidden">
        <div class="ta-header flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--card-border)] bg-[var(--secondary)]/60">
          <div class="flex items-center gap-2 min-w-0">
            <span class="ta-live-dot"></span>
            <span class="text-xs font-bold truncate">${escapeHtml(sceneTitle)}</span>
            <span class="ta-step-pill text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] shrink-0">0 / ${totalSteps}</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" class="ta-btn ta-next-btn bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]" title="Prehrať ďalší krok animácie">▶ Krok 1</button>
            <button type="button" class="ta-btn ta-play-btn" title="Automatické prehrávanie všetkých krokov">⏩ Auto</button>
            <button type="button" class="ta-btn ta-replay-btn" title="Resetovať na začiatok">↻</button>
            <button type="button" class="ta-btn ta-speed-btn" title="Rýchlosť animácie">1×</button>
            ${hasAnyFocus ? `<button type="button" class="ta-btn ta-zoom-btn" title="Priblížiť / Celá doska">${zoomed ? "🔍 Celá doska" : "🔍 Detail"}</button>` : ""}
          </div>
        </div>

        <div class="ta-viewport relative w-full overflow-hidden select-none bg-[#120e0b] cursor-pointer" title="Klikni pre ďalší krok animácie">
          <div class="ta-camera relative w-full">
            ${boardImg ? `<img src="${escapeHtml(boardImg)}" alt="${escapeHtml(sceneTitle)}" class="ta-board-img w-full h-auto block" draggable="false" />` : `<div class="h-56 w-full bg-[#1d1611]"></div>`}
            <div class="ta-overlay absolute inset-0 pointer-events-none"></div>
          </div>
          <div class="ta-progress-track">
            <div class="ta-progress-fill" style="width: 0%"></div>
          </div>
        </div>

        <div class="ta-caption-bar px-3 py-2 border-t border-[var(--card-border)] bg-[var(--card)] flex flex-wrap items-center gap-2">
          <span class="ta-phase-pill hidden text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] shrink-0"></span>
          <span class="text-xs font-semibold text-[var(--primary)] shrink-0">▶</span>
          <span class="ta-caption-text text-xs sm:text-sm text-[var(--foreground)] leading-snug flex-1 min-w-[160px]">${escapeHtml(defaultCaption)}</span>
        </div>
      </div>
    `;

    const cameraEl = containerEl.querySelector(".ta-camera");
    const overlayEl = containerEl.querySelector(".ta-overlay");
    const captionEl = containerEl.querySelector(".ta-caption-text");
    const phasePillEl = containerEl.querySelector(".ta-phase-pill");
    const stepPillEl = containerEl.querySelector(".ta-step-pill");
    const progressEl = containerEl.querySelector(".ta-progress-fill");
    const playBtn = containerEl.querySelector(".ta-play-btn");
    const nextBtn = containerEl.querySelector(".ta-next-btn");
    const replayBtn = containerEl.querySelector(".ta-replay-btn");
    const speedBtn = containerEl.querySelector(".ta-speed-btn");
    const zoomBtn = containerEl.querySelector(".ta-zoom-btn");
    const liveDot = containerEl.querySelector(".ta-live-dot");

    function applyCamera() {
      if (!cameraEl) return;
      if (zoomed && activeFocus && activeFocus.scale > 1) {
        const fx = Math.max(0, Math.min(100, activeFocus.x ?? 50));
        const fy = Math.max(0, Math.min(100, activeFocus.y ?? 50));
        const sc = activeFocus.scale;
        cameraEl.style.transformOrigin = `${fx}% ${fy}%`;
        cameraEl.style.transform = `scale(${sc})`;
      } else {
        cameraEl.style.transformOrigin = "50% 50%";
        cameraEl.style.transform = "scale(1)";
      }
      if (zoomBtn) {
        zoomBtn.textContent = zoomed ? "🔍 Celá doska" : "🔍 Detail";
      }
    }

    function schedule(fn, ms) {
      const delay = prefersReduced ? Math.min(ms, 80) : Math.round(ms / speed);
      const tid = setTimeout(() => {
        timers = timers.filter((t) => t !== tid);
        if (!destroyed) fn();
      }, Math.max(0, delay));
      timers.push(tid);
      return tid;
    }

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function createTokenEl(id, tokenKey, pt, sizePct) {
      const el = document.createElement("div");
      el.className = "ta-token";
      el.dataset.tokenId = id;
      const w = sizePct || 6.2;
      el.style.width = `${w}%`;
      el.style.left = `${pt.x}%`;
      el.style.top = `${pt.y}%`;
      el.innerHTML = `<img src="${escapeHtml(resolveTokenUrl(game.id, tokenKey))}" alt="${escapeHtml(tokenKey)}" draggable="false" />`;
      overlayEl.appendChild(el);
      tokens.set(id, { el, tokenKey, x: pt.x, y: pt.y, size: w });
      return el;
    }

    function spawnRipple(pt, color) {
      const r = document.createElement("div");
      r.className = "ta-ripple";
      r.style.left = `${pt.x}%`;
      r.style.top = `${pt.y}%`;
      if (color) r.style.borderColor = color;
      overlayEl.appendChild(r);
      schedule(() => r.remove(), 1100);
    }

    function spawnBadge(pt, text, color) {
      if (!text) return;
      const b = document.createElement("div");
      b.className = "ta-badge";
      b.style.left = `${pt.x}%`;
      b.style.top = `${Math.max(6, pt.y - 5)}%`;
      if (color) b.style.borderColor = color;
      b.textContent = loc(text);
      overlayEl.appendChild(b);
      schedule(() => b.remove(), 1900);
    }

    function resetStage() {
      clearTimers();
      overlayEl.innerHTML = "";
      tokens.clear();
      currentStepIdx = -1;
      activeFocus = scene.focus || null;
      zoomed = Boolean(activeFocus && activeFocus.scale && activeFocus.scale > 1);
      stepPillEl.textContent = `0 / ${totalSteps}`;
      progressEl.style.width = "0%";
      captionEl.textContent = defaultCaption;
      if (phasePillEl) {
        phasePillEl.textContent = "";
        phasePillEl.classList.add("hidden");
      }
      applyCamera();

      // Place initial tokens
      const initial = Array.isArray(scene.initial) ? scene.initial : [];
      initial.forEach((item) => {
        const pt = resolvePoint(item.at, anchorMap);
        const el = createTokenEl(item.id, item.token, pt, item.size);
        el.classList.add("ta-visible");
      });
    }

    function runStep(idx, singleStepOnly) {
      if (destroyed) return;
      if (!singleStepOnly && !isPlaying) return;
      if (idx >= totalSteps) {
        isPlaying = false;
        playBtn.textContent = "⏩ Auto";
        liveDot.classList.remove("ta-playing");
        progressEl.style.width = "100%";
        updateStepButtonLabel();
        return;
      }

      currentStepIdx = idx;
      updateStepButtonLabel();
      const step = steps[idx];
      stepPillEl.textContent = `${idx + 1} / ${totalSteps}`;
      progressEl.style.width = `${Math.round(((idx + 1) / Math.max(1, totalSteps)) * 100)}%`;

      if (step.phaseLabel && phasePillEl) {
        phasePillEl.textContent = loc(step.phaseLabel);
        phasePillEl.classList.remove("hidden");
      }
      if (step.caption) {
        captionEl.textContent = loc(step.caption);
      }
      if (Object.prototype.hasOwnProperty.call(step, "focus")) {
        activeFocus = step.focus;
        zoomed = Boolean(activeFocus && activeFocus.scale && activeFocus.scale > 1);
        applyCamera();
      }

      const dur = step.duration || 950;
      const act = step.action || "move";
      const nextCall = () => {
        if (!singleStepOnly) runStep(idx + 1, false);
      };

      if (act === "spawn") {
        const pt = resolvePoint(step.at, anchorMap);
        const el = createTokenEl(step.id, step.token, pt, step.size);
        requestAnimationFrame(() => {
          el.classList.add("ta-visible", "ta-pop");
          spawnRipple(pt, step.color);
          if (step.badge) spawnBadge(pt, step.badge, step.color);
        });
        schedule(nextCall, dur);
      } else if (act === "move") {
        let rec = tokens.get(step.id);
        const toPt = resolvePoint(step.to, anchorMap);
        if (!rec) {
          const fromPt = resolvePoint(step.from || "player-supply", anchorMap);
          const el = createTokenEl(step.id, step.token || "agent-red", fromPt, step.size);
          el.classList.add("ta-visible");
          rec = tokens.get(step.id);
        }
        const el = rec.el;
        const moveMs = prefersReduced ? 60 : Math.round(dur / speed);
        el.style.transitionDuration = `${moveMs}ms`;
        // Force reflow before moving
        void el.offsetWidth;
        el.classList.add("ta-flying");
        el.style.left = `${toPt.x}%`;
        el.style.top = `${toPt.y}%`;
        rec.x = toPt.x;
        rec.y = toPt.y;

        schedule(() => {
          el.classList.remove("ta-flying");
          el.classList.add("ta-landed");
          spawnRipple(toPt, step.color);
          if (step.badge) spawnBadge(toPt, step.badge, step.color);
          schedule(() => {
            el.classList.remove("ta-landed");
            nextCall();
          }, step.pauseAfter || 420);
        }, dur);
      } else if (act === "highlight") {
        const pt = resolvePoint(step.at, anchorMap);
        spawnRipple(pt, step.color || "#fde047");
        if (step.badge) spawnBadge(pt, step.badge, step.color || "#fde047");
        schedule(nextCall, dur);
      } else if (act === "remove") {
        const rec = tokens.get(step.id);
        if (rec) {
          const el = rec.el;
          if (step.to) {
            const toPt = resolvePoint(step.to, anchorMap);
            const moveMs = prefersReduced ? 60 : Math.round((dur * 0.7) / speed);
            el.style.transitionDuration = `${moveMs}ms`;
            el.style.left = `${toPt.x}%`;
            el.style.top = `${toPt.y}%`;
          }
          schedule(() => {
            el.classList.remove("ta-visible");
            el.classList.add("ta-exit");
          }, step.to ? Math.round(dur * 0.55) : 50);
          schedule(() => {
            el.remove();
            tokens.delete(step.id);
            nextCall();
          }, dur);
        } else {
          schedule(nextCall, 150);
        }
      } else if (act === "wait") {
        schedule(nextCall, dur);
      } else {
        schedule(nextCall, 200);
      }
    }

    const viewportEl = containerEl.querySelector(".ta-viewport");

    function updateStepButtonLabel() {
      if (!nextBtn) return;
      if (totalSteps === 0) {
        nextBtn.textContent = "Hotovo ✓";
      } else if (currentStepIdx < 0) {
        nextBtn.textContent = `▶ Krok 1 / ${totalSteps}`;
      } else if (currentStepIdx >= totalSteps - 1) {
        nextBtn.textContent = "↻ Od začiatku";
      } else {
        nextBtn.textContent = `▶ Ďalší krok (${currentStepIdx + 2}/${totalSteps})`;
      }
    }

    function play() {
      if (destroyed) return;
      if (currentStepIdx >= totalSteps - 1) {
        resetStage();
      }
      isPlaying = true;
      playBtn.textContent = "⏸ Stop";
      liveDot.classList.add("ta-playing");
      runStep(currentStepIdx + 1, false);
    }

    function pause() {
      isPlaying = false;
      clearTimers();
      playBtn.textContent = "⏩ Auto";
      liveDot.classList.remove("ta-playing");
    }

    function stepNext() {
      if (destroyed) return;
      pause();
      if (currentStepIdx >= totalSteps - 1) {
        resetStage();
        updateStepButtonLabel();
        return;
      }
      runStep(currentStepIdx + 1, true);
      updateStepButtonLabel();
    }

    function replay() {
      if (destroyed) return;
      pause();
      resetStage();
      updateStepButtonLabel();
    }

    function destroy() {
      destroyed = true;
      isPlaying = false;
      clearTimers();
      tokens.clear();
    }

    // Event bindings
    playBtn.addEventListener("click", () => {
      if (isPlaying) pause();
      else play();
    });
    if (nextBtn) {
      nextBtn.addEventListener("click", () => stepNext());
    }
    if (viewportEl) {
      viewportEl.addEventListener("click", () => stepNext());
    }
    replayBtn.addEventListener("click", () => replay());
    speedBtn.addEventListener("click", () => {
      speed = speed === 1 ? 0.65 : 1;
      speedBtn.textContent = speed === 1 ? "1×" : "0.65×";
    });
    if (zoomBtn) {
      zoomBtn.addEventListener("click", () => {
        zoomed = !zoomed;
        applyCamera();
      });
    }

    resetStage();
    updateStepButtonLabel();
    if (scene.autoPlay === true) {
      isPlaying = true;
      playBtn.textContent = "⏸ Stop";
      liveDot.classList.add("ta-playing");
      schedule(() => runStep(0, false), 380);
    }

    return { play, pause, stepNext, replay, destroy };
  }

  global.TutorialAnimator = { mount, resolveTokenUrl, BUILTIN_ANCHORS };
})(window);
