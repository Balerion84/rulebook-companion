/**
 * SimulationPlayer — Interactive step-by-step 2-round game playthrough viewer
 * backed by TutorialAnimator and exact deck/board state snapshots.
 */
(function (global) {
  "use strict";

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const ACTOR_STYLES = {
    red:    { label: "Červený · Gurney", badge: "bg-red-500/15 text-red-400 border-red-500/40" },
    blue:   { label: "Modrý · Irulan",   badge: "bg-blue-500/15 text-blue-400 border-blue-500/40" },
    yellow: { label: "Rival · House Hagal", badge: "bg-amber-500/15 text-amber-400 border-amber-500/40" },
    setup:  { label: "Fáza hry",         badge: "bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/40" }
  };

  function mount(containerEl, opts) {
    if (!containerEl || !opts || !opts.simData) return null;

    const { game, lang, simData, localizeFn, openLightboxFn } = opts;
    const loc = typeof localizeFn === "function" ? localizeFn : (s) => s;
    const steps = simData.steps || [];
    const cards = simData.cards || {};

    let currentIdx = 0;
    let activeAnimator = null;
    let destroyed = false;
    let showDeckGuide = false;
    const checkedDecks = new Set();

    function destroyAnimator() {
      if (activeAnimator) {
        activeAnimator.destroy();
        activeAnimator = null;
      }
    }

    function renderDeckSetupPanel() {
      const ds = simData.deckSetup;
      if (!ds || !Array.isArray(ds.decks)) return "";
      const doneCount = checkedDecks.size;
      const totalDecks = ds.decks.length;
      const colorDot = (c) => ({
        red: "#ef4444",
        blue: "#3b82f6",
        yellow: "#eab308",
        amber: "#f59e0b",
        purple: "#a855f7"
      }[c] || "#f59e0b");

      return `
        <div class="rounded-xl bg-[var(--card)] border border-[var(--primary)]/45 p-4 space-y-3.5 fade-slide">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-2.5">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">Nauč sa hrou · Príprava fyzických balíčkov na stôl</div>
              <p class="text-xs text-[var(--muted-foreground)] mt-0.5">${escapeHtml(ds.intro)}</p>
            </div>
            <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)] shrink-0">${doneCount} / ${totalDecks} balíčkov hotovo</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${ds.decks.map((dk) => {
              const isDone = checkedDecks.has(dk.id);
              return `
                <div class="rounded-xl bg-[var(--background)] border ${isDone ? 'border-[var(--success)]/60 bg-[var(--success)]/5' : 'border-[var(--border)]'} p-3 space-y-2 transition">
                  <label class="flex items-start gap-2 cursor-pointer select-none">
                    <input type="checkbox" data-deck-check="${escapeHtml(dk.id)}" ${isDone ? "checked" : ""} class="mt-0.5 accent-[var(--success)] shrink-0 cursor-pointer" />
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${colorDot(dk.color)}"></span>
                        <span class="text-xs font-bold leading-snug ${isDone ? 'line-through opacity-75' : ''}">${escapeHtml(dk.title)}</span>
                      </div>
                      <p class="text-[11px] text-[var(--muted-foreground)] mt-0.5">${escapeHtml(dk.instruction)}</p>
                    </div>
                  </label>

                  <ol class="space-y-1 pl-1">
                    ${dk.cards.map((item) => `
                      <li class="flex items-center justify-between gap-2 text-[11px] px-2 py-1 rounded bg-[var(--card)] border border-[var(--card-border)]">
                        <div class="flex items-center gap-1.5 min-w-0">
                          <span class="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--primary)] shrink-0">${escapeHtml(item.pos)}</span>
                          ${item.cardId && cards[item.cardId]
                            ? `<button type="button" data-sim-card="${escapeHtml(item.cardId)}" class="font-semibold text-left truncate hover:text-[var(--primary)] underline decoration-dotted cursor-pointer">${escapeHtml(item.name)}</button>`
                            : `<span class="font-semibold truncate">${escapeHtml(item.name)}</span>`
                          }
                        </div>
                        ${item.note ? `<span class="text-[10px] text-[var(--muted-foreground)] shrink-0">${escapeHtml(item.note)}</span>` : ""}
                      </li>
                    `).join("")}
                  </ol>

                  ${dk.reshuffleTip ? `<div class="text-[10px] text-[var(--muted-foreground)] bg-[var(--warning)]/10 border border-[var(--warning)]/30 rounded-lg px-2.5 py-1.5"><strong>Tip pri premiešaní:</strong> ${escapeHtml(dk.reshuffleTip)}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    function renderPlayerCard(pkey, p, isActive, isFirst) {
      const borderCls = isActive
        ? "border-[var(--primary)] ring-1 ring-[var(--primary)]/40"
        : "border-[var(--border)]";
      const dotColor = pkey === "red" ? "#ef4444" : (pkey === "blue" ? "#3b82f6" : "#eab308");
      const inf = p.influence || {};
      const handHtml = pkey === "yellow"
        ? `<div class="text-[11px] text-[var(--muted-foreground)]">AI balíček: <strong>House Hagal</strong></div>`
        : `
          <div class="space-y-1 pt-1 border-t border-[var(--card-border)]">
            <div class="text-[11px] text-[var(--muted-foreground)]">
              <strong class="text-[var(--foreground)]">Ruka (${p.hand.length}):</strong>
              ${p.hand.length ? escapeHtml(p.hand.join(" · ")) : "—"}
            </div>
            <div class="text-[11px] text-[var(--muted-foreground)]">
              <strong class="text-[var(--foreground)]">Balíček (${p.deck.length}):</strong>
              ${p.deck.length ? escapeHtml(p.deck.slice(0, 3).join(", ") + (p.deck.length > 3 ? ` +${p.deck.length - 3}` : "")) : "prázdny"}
              · <strong class="text-[var(--foreground)]">Odhadzovací (${p.discard.length})</strong>
            </div>
          </div>
        `;

      return `
        <div class="rounded-xl bg-[var(--background)] border ${borderCls} p-3 space-y-2 transition">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${dotColor}"></span>
              <span class="text-xs font-bold truncate">${escapeHtml(p.name)}</span>
              ${isFirst ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">1. hráč</span>` : ""}
            </div>
            <span class="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] shrink-0">${p.vp} ★</span>
          </div>

          <div class="flex flex-wrap gap-1.5 text-[11px] font-mono">
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)]" title="Voda">💧 ${p.water}</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)]" title="Korenie">🟠 ${p.spice}</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)]" title="Solari">🟡 ${p.solari}</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)]" title="Posádka / Konflikt">⚔️ ${p.garrison}/${p.conflict} (sila ${p.combatStrength})</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)]" title="Agenti / Špióni">🕵️ Ag:${p.agentsLeft} · Šp:${p.spiesOnBoard}</span>
          </div>

          <div class="text-[10px] text-[var(--muted-foreground)] flex flex-wrap gap-2">
            <span>Cisár: <strong>${inf.emperor || 0}</strong></span>
            <span>Gilda: <strong>${inf.guild || 0}</strong></span>
            <span>BG: <strong>${inf.bg || 0}</strong></span>
            <span>Fremeni: <strong>${inf.fremen || 0}</strong></span>
          </div>

          ${handHtml}
        </div>
      `;
    }

    function renderStep() {
      if (destroyed) return;
      destroyAnimator();

      const step = steps[currentIdx] || steps[0];
      const st = step.state;
      const actorMeta = ACTOR_STYLES[step.actor] || ACTOR_STYLES.setup;
      const showChecklist = Boolean(step.isDeckSetupStep || showDeckGuide);

      const featuredHtml = (step.featuredCards || [])
        .map((cid) => cards[cid])
        .filter(Boolean)
        .map((c) => `
          <button type="button" data-sim-card="${escapeHtml(c.id)}" class="group text-left rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] p-1.5 transition cursor-pointer flex flex-col gap-1">
            <img src="${escapeHtml(c.img)}" alt="${escapeHtml(c.title)}" class="w-full h-28 object-contain rounded bg-black/30" loading="lazy" />
            <div class="text-[11px] font-bold leading-tight truncate group-hover:text-[var(--primary)]">${escapeHtml(c.title)}</div>
            <div class="text-[10px] text-[var(--muted-foreground)] leading-tight line-clamp-2">${escapeHtml(c.desc)}</div>
          </button>
        `).join("");

      const impRowHtml = (st.imperiumRow || [])
        .map((cid) => cards[cid])
        .filter(Boolean)
        .map((c) => `
          <button type="button" data-sim-card="${escapeHtml(c.id)}" class="shrink-0 w-24 text-left rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--primary)] p-1 transition cursor-pointer">
            <img src="${escapeHtml(c.img)}" alt="${escapeHtml(c.title)}" class="w-full h-24 object-contain rounded bg-black/30" loading="lazy" />
            <div class="text-[10px] font-semibold truncate mt-1">${escapeHtml(c.title)}</div>
          </button>
        `).join("");

      const activeConflictCard = st.activeConflict ? cards[st.activeConflict] : null;
      const r1Start = steps.findIndex((s) => s.round === 1);
      const r2Start = steps.findIndex((s) => s.round === 2);

      containerEl.innerHTML = `
        <div class="space-y-4 fade-slide">
          <!-- Navigation & Chapter Jump Header -->
          <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-3.5 sm:p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" data-jump="0" class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition ${step.round === 0 ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[var(--primary)]'}">Setup</button>
                ${r1Start >= 0 ? `<button type="button" data-jump="${r1Start}" class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition ${step.round === 1 ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[var(--primary)]'}">1. kolo</button>` : ""}
                ${r2Start >= 0 ? `<button type="button" data-jump="${r2Start}" class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition ${step.round === 2 ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[var(--primary)]'}">2. kolo</button>` : ""}
                ${simData.deckSetup && !step.isDeckSetupStep ? `<button id="simDeckGuideBtn" type="button" class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition ${showDeckGuide ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]' : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[var(--primary)]'}">📋 Poradie balíčkov</button>` : ""}
                <span class="text-xs font-mono text-[var(--muted-foreground)] ml-1">Krok <strong>${currentIdx + 1}</strong> / ${steps.length}</span>
              </div>

              <div class="flex items-center gap-2">
                <button id="simPrevBtn" type="button" ${currentIdx === 0 ? "disabled" : ""} class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">◀ Späť</button>
                <button id="simNextBtn" type="button" ${currentIdx >= steps.length - 1 ? "disabled" : ""} class="text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--primary)] hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">${currentIdx >= steps.length - 1 ? "Koniec 2. kola ✓" : "Ďalší krok ▶"}</button>
              </div>
            </div>

            <!-- Interactive Progress Bar -->
            <div class="flex items-center gap-1">
              ${steps.map((s, i) => `
                <button type="button" data-jump="${i}" title="Krok ${i + 1}: ${escapeHtml(s.title)}" class="h-2 flex-1 rounded-full transition cursor-pointer ${i === currentIdx ? 'bg-[var(--primary)] scale-y-125' : (i < currentIdx ? 'bg-[var(--primary)]/50 hover:bg-[var(--primary)]/80' : 'bg-[var(--secondary)] hover:bg-[var(--border)]')}"></button>
              `).join("")}
            </div>
          </div>

          ${showChecklist ? renderDeckSetupPanel() : ""}

          <!-- Main Stage: Animated Board + Step Explanation & Cards -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div class="lg:col-span-7 space-y-3">
              <div id="simAnimatorStage"></div>
            </div>

            <div class="lg:col-span-5 rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 space-y-3">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full border ${actorMeta.badge}">${escapeHtml(actorMeta.label)}</span>
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]">${escapeHtml(step.phase)}</span>
              </div>

              <h3 class="text-base sm:text-lg font-bold leading-snug">${escapeHtml(loc(step.title))}</h3>

              <p class="text-xs sm:text-sm text-[var(--foreground)] leading-relaxed">${escapeHtml(loc(step.explanation))}</p>

              ${step.ruleNote ? `
                <div class="rounded-lg bg-[var(--warning)]/10 border border-[var(--warning)]/35 p-3 text-xs text-[var(--foreground)] leading-relaxed">
                  <strong>Pravidlo:</strong> ${escapeHtml(loc(step.ruleNote))}
                </div>
              ` : ""}

              ${featuredHtml ? `
                <div class="space-y-1.5 pt-1">
                  <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Karty &amp; políčka v tomto ťahu (klikni pre zväčšenie)</div>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${featuredHtml}</div>
                </div>
              ` : ""}
            </div>
          </div>

          <!-- Live 3-Player State & Exact Decks Inspector -->
          <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">Stav partie, zdroje a presné poradie kariet v balíčkoch</div>
              ${activeConflictCard ? `<span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/35">Aktívny Konflikt: ${escapeHtml(activeConflictCard.title)}</span>` : ""}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${renderPlayerCard("red", st.players.red, step.actor === "red", st.firstPlayer === "red")}
              ${renderPlayerCard("blue", st.players.blue, step.actor === "blue", st.firstPlayer === "blue")}
              ${renderPlayerCard("yellow", st.players.yellow, step.actor === "yellow", st.firstPlayer === "yellow")}
            </div>

            <!-- Imperium Row & House Hagal Deck -->
            <details class="rounded-lg bg-[var(--background)] border border-[var(--border)] p-3" open>
              <summary class="text-xs font-bold cursor-pointer select-none">Rad Impéria (5 kariet) · Zvyšok balíčka Impéria (${st.imperiumDeck.length}) · House Hagal (${st.houseHagalDeck.length})</summary>
              <div class="mt-2.5 space-y-2.5">
                <div class="flex items-stretch gap-2 overflow-x-auto pb-1">${impRowHtml}</div>
                <div class="text-[11px] text-[var(--muted-foreground)]">
                  <strong>Ďalšie karty v balíčku Impéria:</strong>
                  ${st.imperiumDeck.length ? escapeHtml(st.imperiumDeck.map((id) => cards[id] ? cards[id].title : id).join(" → ")) : "—"}
                </div>
                <div class="text-[11px] text-[var(--muted-foreground)]">
                  <strong>Poradie kariet House Hagal (Rival):</strong>
                  ${st.houseHagalDeck.length ? escapeHtml(st.houseHagalDeck.join(" → ")) : "Balíček sa premieša pri ďalšom ťahu"}
                </div>
              </div>
            </details>
          </div>
        </div>
      `;

      // Mount TutorialAnimator for current step
      const stageEl = containerEl.querySelector("#simAnimatorStage");
      if (stageEl && global.TutorialAnimator) {
        activeAnimator = global.TutorialAnimator.mount(stageEl, {
          game,
          lang,
          scene: step.animation,
          localizeFn: loc
        });
      }

      // Bind step controls
      const prevBtn = containerEl.querySelector("#simPrevBtn");
      const nextBtn = containerEl.querySelector("#simNextBtn");
      if (prevBtn) prevBtn.addEventListener("click", () => { if (currentIdx > 0) { currentIdx--; renderStep(); } });
      if (nextBtn) nextBtn.addEventListener("click", () => { if (currentIdx < steps.length - 1) { currentIdx++; renderStep(); } });

      const deckGuideBtn = containerEl.querySelector("#simDeckGuideBtn");
      if (deckGuideBtn) {
        deckGuideBtn.addEventListener("click", () => {
          showDeckGuide = !showDeckGuide;
          renderStep();
        });
      }

      containerEl.querySelectorAll("[data-deck-check]").forEach((chk) => {
        chk.addEventListener("change", () => {
          const did = chk.dataset.deckCheck;
          if (chk.checked) checkedDecks.add(did);
          else checkedDecks.delete(did);
          renderStep();
        });
      });

      containerEl.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = Number(btn.dataset.jump);
          if (!Number.isNaN(target) && target >= 0 && target < steps.length) {
            currentIdx = target;
            renderStep();
          }
        });
      });

      // Card zoom lightbox
      if (typeof openLightboxFn === "function") {
        containerEl.querySelectorAll("[data-sim-card]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const c = cards[btn.dataset.simCard];
            if (c) openLightboxFn(c.img, c.title, c.desc);
          });
        });
      }
    }

    function onKeyDown(e) {
      if (destroyed) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight" && currentIdx < steps.length - 1) {
        currentIdx++;
        renderStep();
      } else if (e.key === "ArrowLeft" && currentIdx > 0) {
        currentIdx--;
        renderStep();
      }
    }

    global.addEventListener("keydown", onKeyDown);
    renderStep();

    return {
      destroy() {
        destroyed = true;
        global.removeEventListener("keydown", onKeyDown);
        destroyAnimator();
      }
    };
  }

  global.SimulationPlayer = { mount };
})(window);
