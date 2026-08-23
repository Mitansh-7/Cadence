/* =========================================================
   CADENCE — POMODORO FOCUS TIMER
   Full-featured timer with SVG ring, session tracking,
   configurable durations, settings modal, and audio alerts.
   ========================================================= */

(function () {
  'use strict';

  /* ---- Constants ---- */
  const CIRCUMFERENCE = 2 * Math.PI * 88; // r=88 from the SVG circle
  const LS_KEY = 'cadence_pomo';

  /* ---- Defaults ---- */
  const DEFAULTS = {
    focusMin: 25,
    shortMin: 5,
    longMin: 15,
    longAfter: 4,
    soundEnabled: true,
    autoBreak: false,
    autoFocus: false
  };

  /* ---- State ---- */
  let config = loadConfig();
  let mode = 'focus';          // 'focus' | 'short' | 'long'
  let totalSeconds = config.focusMin * 60;
  let remaining = totalSeconds;
  let running = false;
  let timerInterval = null;
  let currentSession = 1;      // 1-based session counter (focus sessions)

  /* ---- DOM refs ---- */
  const widget = document.getElementById('pomodoroWidget');
  const timeEl = document.getElementById('pomoTime');
  const modeLabel = document.getElementById('pomoModeLabel');
  const modeIcon = document.getElementById('pomoModeIcon');
  const progressRing = document.getElementById('pomoProgress');
  const startBtn = document.getElementById('pomoStartBtn');
  const resetBtn = document.getElementById('pomoResetBtn');
  const skipBtn = document.getElementById('pomoSkipBtn');
  const sessionDots = document.getElementById('pomoSessionDots');
  const sessionCount = document.getElementById('pomoSessionCount');
  const modePills = document.getElementById('pomoModePills');

  // Settings modal
  const settingsBtn = document.getElementById('pomoSettingsBtn');
  const modalBackdrop = document.getElementById('pomoModalBackdrop');
  const modalClose = document.getElementById('pomoModalClose');
  const saveBtn = document.getElementById('pomoSaveSettings');

  // Modal value elements
  const focusMinEl = document.getElementById('pomoFocusMin');
  const shortMinEl = document.getElementById('pomoShortMin');
  const longMinEl = document.getElementById('pomoLongMin');
  const longAfterEl = document.getElementById('pomoLongAfter');

  // Toggles
  const soundToggle = document.getElementById('pomoSoundToggle');
  const autoBreakToggle = document.getElementById('pomoAutoBreakToggle');
  const autoFocusToggle = document.getElementById('pomoAutoFocusToggle');

  /* ---- Persistence ---- */
  function loadConfig() {
    try {
      const stored = JSON.parse(localStorage.getItem(LS_KEY));
      return Object.assign({}, DEFAULTS, stored);
    } catch (_) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveConfig() {
    localStorage.setItem(LS_KEY, JSON.stringify(config));
  }

  /* ---- Helpers ---- */
  function pad(n) { return String(n).padStart(2, '0'); }

  function formatTime(sec) {
    return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }

  function getDuration(m) {
    if (m === 'focus') return config.focusMin * 60;
    if (m === 'short') return config.shortMin * 60;
    return config.longMin * 60;
  }

  /* ---- Ring ---- */
  function setRingProgress(fraction) {
    // fraction: 0 = full ring, 1 = empty ring
    const offset = CIRCUMFERENCE * fraction;
    progressRing.style.strokeDasharray = CIRCUMFERENCE;
    progressRing.style.strokeDashoffset = offset;
  }

  /* ---- Display update ---- */
  function updateDisplay() {
    timeEl.textContent = formatTime(remaining);
    const elapsed = totalSeconds - remaining;
    const fraction = totalSeconds > 0 ? elapsed / totalSeconds : 0;
    setRingProgress(1 - fraction);

    // Mode label
    const labels = { focus: 'FOCUS', short: 'SHORT BREAK', long: 'LONG BREAK' };
    modeLabel.textContent = labels[mode];

    // Icon swap
    if (mode === 'focus') {
      modeIcon.innerHTML = '<i data-lucide="eye" width="18" height="18"></i>';
    } else {
      modeIcon.innerHTML = '<i data-lucide="coffee" width="18" height="18"></i>';
    }
    // Re-render lucide icons inside the widget
    if (window.lucide) lucide.createIcons({ nodes: [modeIcon] });

    // Button text
    startBtn.textContent = running ? 'PAUSE' : (remaining < totalSeconds ? 'RESUME' : 'START');

    // Widget state classes
    widget.classList.toggle('is-running', running);
    widget.classList.toggle('is-break', mode !== 'focus');

    // Pills
    modePills.querySelectorAll('.pomo-pill').forEach(pill => {
      pill.classList.toggle('is-active', pill.dataset.mode === mode);
    });

    // Session counter
    sessionCount.textContent = `Session ${currentSession} of ${config.longAfter}`;
    updateSessionDots();
  }

  function updateSessionDots() {
    // Rebuild dots to match config.longAfter
    sessionDots.innerHTML = '';
    for (let i = 1; i <= config.longAfter; i++) {
      const dot = document.createElement('span');
      dot.className = 'pomo-dot';
      if (i < currentSession) dot.classList.add('is-done');
      if (i === currentSession && mode === 'focus' && running) dot.classList.add('is-active');
      sessionDots.appendChild(dot);
    }
  }

  /* ---- Timer logic ---- */
  function startTimer() {
    if (running) return;
    running = true;
    timerInterval = setInterval(tick, 1000);
    updateDisplay();
  }

  function pauseTimer() {
    running = false;
    clearInterval(timerInterval);
    timerInterval = null;
    updateDisplay();
  }

  function resetTimer() {
    pauseTimer();
    totalSeconds = getDuration(mode);
    remaining = totalSeconds;
    updateDisplay();
  }

  function tick() {
    if (remaining <= 0) {
      onTimerComplete();
      return;
    }
    remaining--;
    updateDisplay();
  }

  function onTimerComplete() {
    pauseTimer();

    // Sound alert
    if (config.soundEnabled) playChime();

    if (mode === 'focus') {
      // Move to break
      if (currentSession >= config.longAfter) {
        switchMode('long');
      } else {
        switchMode('short');
      }
      if (config.autoBreak) startTimer();
    } else {
      // After break, advance session
      if (mode === 'long') {
        currentSession = 1;
      } else {
        currentSession++;
      }
      switchMode('focus');
      if (config.autoFocus) startTimer();
    }
  }

  function switchMode(newMode) {
    pauseTimer();
    mode = newMode;
    totalSeconds = getDuration(mode);
    remaining = totalSeconds;
    updateDisplay();
  }

  function skipToNext() {
    if (mode === 'focus') {
      if (currentSession >= config.longAfter) {
        switchMode('long');
      } else {
        switchMode('short');
      }
    } else {
      if (mode === 'long') {
        currentSession = 1;
      } else {
        currentSession++;
      }
      switchMode('focus');
    }
  }

  /* ---- Audio ---- */
  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.5);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.5);
      });
    } catch (_) { /* no audio context available */ }
  }

  /* ---- Settings modal ---- */
  function openSettings() {
    // Populate modal with current config
    focusMinEl.textContent = config.focusMin;
    shortMinEl.textContent = config.shortMin;
    longMinEl.textContent = config.longMin;
    longAfterEl.textContent = config.longAfter;
    soundToggle.checked = config.soundEnabled;
    autoBreakToggle.checked = config.autoBreak;
    autoFocusToggle.checked = config.autoFocus;
    modalBackdrop.hidden = false;
  }

  function closeSettings() {
    modalBackdrop.hidden = true;
  }

  function saveSettings() {
    config.focusMin = parseInt(focusMinEl.textContent, 10) || DEFAULTS.focusMin;
    config.shortMin = parseInt(shortMinEl.textContent, 10) || DEFAULTS.shortMin;
    config.longMin = parseInt(longMinEl.textContent, 10) || DEFAULTS.longMin;
    config.longAfter = parseInt(longAfterEl.textContent, 10) || DEFAULTS.longAfter;
    config.soundEnabled = soundToggle.checked;
    config.autoBreak = autoBreakToggle.checked;
    config.autoFocus = autoFocusToggle.checked;
    saveConfig();

    // Reset timer with new durations
    totalSeconds = getDuration(mode);
    remaining = totalSeconds;
    if (currentSession > config.longAfter) currentSession = 1;

    closeSettings();
    updateDisplay();
  }

  /* ---- Stepper buttons ---- */
  function handleStepper(e) {
    const btn = e.target.closest('.pomo-stepper-btn');
    if (!btn) return;
    const targetId = btn.dataset.target;
    const delta = parseInt(btn.dataset.delta, 10);
    const el = document.getElementById(targetId);
    if (!el) return;

    let val = parseInt(el.textContent, 10) + delta;
    // Clamp
    if (targetId === 'pomoLongAfter') {
      val = Math.max(1, Math.min(10, val));
    } else {
      val = Math.max(1, Math.min(90, val));
    }
    el.textContent = val;
  }

  /* ---- Modal tabs ---- */
  function handleModalTab(e) {
    const tab = e.target.closest('.pomo-modal-tab');
    if (!tab) return;
    document.querySelectorAll('.pomo-modal-tab').forEach(t => t.classList.remove('is-active'));
    tab.classList.add('is-active');

    const panelDuration = document.getElementById('pomoPanelDuration');
    const panelNotifs = document.getElementById('pomoPanelNotifications');

    if (tab.dataset.tab === 'duration') {
      panelDuration.style.display = '';
      panelNotifs.style.display = 'none';
    } else {
      panelDuration.style.display = 'none';
      panelNotifs.style.display = '';
    }
  }

  /* ---- Event binding ---- */
  startBtn.addEventListener('click', () => {
    running ? pauseTimer() : startTimer();
  });

  resetBtn.addEventListener('click', resetTimer);
  skipBtn.addEventListener('click', skipToNext);

  modePills.addEventListener('click', (e) => {
    const pill = e.target.closest('.pomo-pill');
    if (!pill || pill.classList.contains('is-active')) return;
    switchMode(pill.dataset.mode);
  });

  settingsBtn.addEventListener('click', openSettings);
  modalClose.addEventListener('click', closeSettings);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeSettings();
  });
  saveBtn.addEventListener('click', saveSettings);

  // Stepper delegation
  document.querySelectorAll('.pomo-setting-stepper').forEach(stepper => {
    stepper.addEventListener('click', handleStepper);
  });

  // Tab delegation
  document.querySelector('.pomo-modal-tabs')
    .addEventListener('click', handleModalTab);

  /* ---- Init ---- */
  progressRing.style.strokeDasharray = CIRCUMFERENCE;
  updateDisplay();

})();
