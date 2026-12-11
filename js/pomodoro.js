/* =========================================================
   CADENCE — POMODORO FOCUS TIMER (js/pomodoro.js)
   A fully functional Pomodoro timer with:
   - 25-minute default focus / 5-minute break
   - Custom duration support
   - Circular SVG progress ring
   - Session tracking (4 sessions per cycle)
   - Audio notification on completion
   - Persistent state in localStorage
   ========================================================= */

const CadencePomodoro = (() => {

  /* ---- Constants ---- */
  const CIRCUMFERENCE = 2 * Math.PI * 88; // matches SVG r=88
  const TOTAL_SESSIONS = 4;
  const STORAGE_KEY = "cadence_pomodoro";

  /* ---- State ---- */
  let focusDuration = 25 * 60;   // seconds
  let breakDuration = 5 * 60;
  let timeLeft = focusDuration;
  let totalTime = focusDuration;
  let isRunning = false;
  let isFocusPhase = true;
  let currentSession = 1;
  let intervalId = null;
  let isCustomMode = false;

  /* ---- DOM refs ---- */
  function $(id) { return document.getElementById(id); }

  const els = {};
  function cacheEls() {
    els.time         = $("pomoTime");
    els.ring         = $("pomoRingProgress");
    els.startBtn     = $("pomoStartBtn");
    els.resetBtn     = $("pomoResetBtn");
    els.skipBtn      = $("pomoSkipBtn");
    els.toggle       = $("pomoToggle");
    els.customRow    = $("pomoCustomRow");
    els.focusInput   = $("pomoFocusInput");
    els.breakInput   = $("pomoBreakInput");
    els.setBtn       = $("pomoSetBtn");
    els.modeBadge    = $("pomoModeBadge");
    els.sessionDots  = $("pomoSessionDots");
    els.sessionLabel = $("pomoSessionLabel");
  }

  /* ---- Helpers ---- */

  function pad(n) { return n.toString().padStart(2, "0"); }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${pad(m)}:${pad(s)}`;
  }

  function setRingProgress(fraction) {
    if (!els.ring) return;
    // fraction: 0 = full circle, 1 = empty circle
    const offset = CIRCUMFERENCE * fraction;
    els.ring.style.strokeDasharray = CIRCUMFERENCE;
    els.ring.style.strokeDashoffset = offset;
  }

  function playNotification() {
    // Use a gentle oscillator-based chime — no external file needed
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.18);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.6);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.6);
      });
    } catch (e) { /* silently fail if AudioContext unavailable */ }
  }

  /* ---- Rendering ---- */

  function render() {
    // Time display
    if (els.time) els.time.textContent = formatTime(timeLeft);

    // Ring progress
    const elapsed = totalTime - timeLeft;
    const fraction = totalTime > 0 ? elapsed / totalTime : 0;
    setRingProgress(1 - fraction);

    // Start/Pause button
    if (els.startBtn) {
      els.startBtn.textContent = isRunning ? "Pause" : (timeLeft < totalTime ? "Resume" : "Start");
      els.startBtn.classList.toggle("is-running", isRunning);
    }

    // Mode badge
    if (els.modeBadge) {
      els.modeBadge.textContent = isFocusPhase ? "Focus" : "Break";
      els.modeBadge.classList.toggle("is-break", !isFocusPhase);
    }

    // Session dots
    if (els.sessionDots) {
      const dots = els.sessionDots.querySelectorAll(".pomo-dot");
      dots.forEach((dot, i) => {
        dot.classList.remove("is-done", "is-active");
        if (i < currentSession - 1) {
          dot.classList.add("is-done");
        } else if (i === currentSession - 1 && isRunning) {
          dot.classList.add("is-active");
        }
      });
    }

    // Session label
    if (els.sessionLabel) {
      els.sessionLabel.textContent = `Session ${currentSession} of ${TOTAL_SESSIONS}`;
    }
  }

  /* ---- Timer logic ---- */

  function tick() {
    if (timeLeft <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
      playNotification();
      onPhaseComplete();
      return;
    }
    timeLeft--;
    render();
    saveState();
  }

  function startPause() {
    if (isRunning) {
      // Pause
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
    } else {
      // Start
      isRunning = true;
      intervalId = setInterval(tick, 1000);
    }
    render();
    saveState();
  }

  function resetTimer() {
    clearInterval(intervalId);
    intervalId = null;
    isRunning = false;
    timeLeft = isFocusPhase ? focusDuration : breakDuration;
    totalTime = timeLeft;
    render();
    saveState();
  }

  function skipPhase() {
    clearInterval(intervalId);
    intervalId = null;
    isRunning = false;
    onPhaseComplete();
  }

  function onPhaseComplete() {
    if (isFocusPhase) {
      // Switch to break
      isFocusPhase = false;
      timeLeft = breakDuration;
      totalTime = breakDuration;
    } else {
      // Break done — advance session
      isFocusPhase = true;
      if (currentSession < TOTAL_SESSIONS) {
        currentSession++;
      } else {
        currentSession = 1; // Reset cycle
      }
      timeLeft = focusDuration;
      totalTime = focusDuration;
    }
    render();
    saveState();
  }

  /* ---- Toggle / Custom settings ---- */

  function handleToggle(e) {
    const btn = e.target.closest("button");
    if (!btn) return;

    els.toggle.querySelectorAll("button").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    const mode = btn.dataset.mode;
    isCustomMode = mode === "custom";

    if (isCustomMode) {
      els.customRow.hidden = false;
    } else {
      els.customRow.hidden = true;
      // Reset to defaults
      focusDuration = 25 * 60;
      breakDuration = 5 * 60;
      resetToFocus();
    }
  }

  function applyCustom() {
    const f = parseInt(els.focusInput.value, 10);
    const b = parseInt(els.breakInput.value, 10);
    if (isNaN(f) || f < 1 || f > 120) { els.focusInput.focus(); return; }
    if (isNaN(b) || b < 1 || b > 60)  { els.breakInput.focus(); return; }

    focusDuration = f * 60;
    breakDuration = b * 60;
    resetToFocus();
  }

  function resetToFocus() {
    clearInterval(intervalId);
    intervalId = null;
    isRunning = false;
    isFocusPhase = true;
    currentSession = 1;
    timeLeft = focusDuration;
    totalTime = focusDuration;
    render();
    saveState();
  }

  /* ---- Persistence ---- */

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        focusDuration, breakDuration, timeLeft, totalTime,
        isRunning: false, // Never auto-resume on page load
        isFocusPhase, currentSession, isCustomMode
      }));
    } catch (e) { /* quota exceeded — ignore */ }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      focusDuration  = s.focusDuration  || 25 * 60;
      breakDuration  = s.breakDuration  || 5 * 60;
      timeLeft       = s.timeLeft       || focusDuration;
      totalTime      = s.totalTime      || focusDuration;
      isFocusPhase   = s.isFocusPhase   !== undefined ? s.isFocusPhase : true;
      currentSession = s.currentSession || 1;
      isCustomMode   = s.isCustomMode   || false;

      // Restore custom inputs
      if (isCustomMode) {
        if (els.focusInput) els.focusInput.value = Math.round(focusDuration / 60);
        if (els.breakInput) els.breakInput.value = Math.round(breakDuration / 60);
        if (els.customRow)  els.customRow.hidden = false;
        if (els.toggle) {
          els.toggle.querySelectorAll("button").forEach(b => {
            b.classList.toggle("is-active", b.dataset.mode === "custom");
          });
        }
      }
    } catch (e) { /* corrupted data — ignore */ }
  }

  /* ---- Init ---- */

  function initPomodoro() {
    cacheEls();
    if (!els.time) return; // Not on dashboard

    const controller = new AbortController();
    const options = { signal: controller.signal };
    loadState();
    render();

    // Event listeners
    els.startBtn?.addEventListener("click", startPause, options);
    els.resetBtn?.addEventListener("click", resetTimer, options);
    els.skipBtn?.addEventListener("click", skipPhase, options);
    els.toggle?.addEventListener("click", handleToggle, options);
    els.setBtn?.addEventListener("click", applyCustom, options);

    // Allow Enter in custom inputs
    [els.focusInput, els.breakInput].forEach(inp => {
      inp?.addEventListener("keydown", e => { if (e.key === "Enter") applyCustom(); }, options);
    });

    return () => {
      controller.abort();
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
    };
  }


  return { initPomodoro, startPause, resetTimer, skipPhase };
})();

export const { initPomodoro } = CadencePomodoro;
