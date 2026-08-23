/* =========================================================
   CADENCE — AUTH LOGIC (js/auth.js)
   Handles: Register, Login, Forgot Password, CAPTCHA,
   show/hide password, client-side validation, and logout.
   Depends on js/storage.js (window.CadenceDB) being loaded first.

   This file self-initializes: it looks for known form IDs on
   whichever page it's loaded into (#loginForm, #registerForm,
   #forgotStep1 / #forgotStep2) and wires up only what's present.
   ========================================================= */

const CadenceAuth = (() => {

  /* ---------------- shared helpers ---------------- */

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const CAPTCHA_CHARS = "ABCDEFGHJKMNPQRSTUVWXY346789"; // no 0/O/1/I/l — avoids ambiguity

  function generateCaptcha(length = 5) {
    let code = "";
    for (let i = 0; i < length; i++) {
      code += CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)];
    }
    return code;
  }

  function $(id) { return document.getElementById(id); }

  function showFieldError(id, message) {
    const el = $(id);
    if (el) el.textContent = message || "";
  }

  function clearFieldErrors(ids) {
    ids.forEach(id => showFieldError(id, ""));
  }

  function showBanner(id, type, message) {
    const el = $(id);
    if (!el) return;
    el.textContent = message;
    el.classList.remove("success", "error");
    el.classList.add(type);
    el.hidden = false;
  }

  function hideBanner(id) {
    const el = $(id);
    if (el) el.hidden = true;
  }

  function isValidEmail(email) {
    return EMAIL_RE.test(String(email).trim());
  }

  /**
   * Password rule: at least 8 characters and at least one number.
   * Kept simple and clearly communicated to the user, rather than
   * an opaque complex regex.
   */
  function isValidPassword(password) {
    return password.length >= 8 && /\d/.test(password);
  }

  function passwordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
    if (password.length >= 12) score++;
    const capped = Math.min(score, 3);
    const labels = ["Too weak", "Weak", "Good", "Strong"];
    return { score: capped, label: password ? labels[capped] : "" };
  }

  /* ---------------- CAPTCHA widget ---------------- */

  /**
   * Wires a CAPTCHA block. Returns a `check(value)` function that
   * compares (case-insensitively) against the currently displayed
   * code, and regenerates the code as a side effect.
   */
  function setupCaptcha(codeElId, refreshBtnId) {
    const codeEl = $(codeElId);
    const refreshBtn = $(refreshBtnId);
    let currentCode = generateCaptcha();

    function render() {
      if (codeEl) codeEl.textContent = currentCode.split("").join(" ");
    }
    function regenerate() {
      currentCode = generateCaptcha();
      render();
      if (refreshBtn) {
        refreshBtn.classList.add("spin");
        setTimeout(() => refreshBtn.classList.remove("spin"), 200);
      }
    }

    render();
    if (refreshBtn) refreshBtn.addEventListener("click", regenerate);

    return {
      check(value) {
        const match = String(value || "").trim().toUpperCase() === currentCode.toUpperCase();
        regenerate(); // always rotate after a check attempt, pass or fail
        return match;
      }
    };
  }

  /* ---------------- password show/hide ---------------- */

  const EYE_OPEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/></svg>';
  const EYE_CLOSED = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 3l18 18M10.6 10.6a3 3 0 004.2 4.2M9.9 4.2A11 11 0 0123 12s-1.6 2.8-4.4 4.8M6.1 6.9C3.6 8.6 2 11 2 12s4 7 11 7c1.4 0 2.7-.2 3.9-.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function setupPasswordToggle(inputId, btnId) {
    const input = $(inputId);
    const btn = $(btnId);
    if (!input || !btn) return;
    btn.innerHTML = EYE_OPEN;
    btn.setAttribute("aria-label", "Show password");
    btn.addEventListener("click", () => {
      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.innerHTML = isHidden ? EYE_CLOSED : EYE_OPEN;
      btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  }

  function setupStrengthMeter(inputId, barsContainerId, labelId) {
    const input = $(inputId);
    const container = $(barsContainerId);
    const label = $(labelId);
    if (!input || !container) return;
    const bars = Array.from(container.querySelectorAll(".auth-strength-bar"));

    input.addEventListener("input", () => {
      const { score, label: strengthLabel } = passwordStrength(input.value);
      const activeClass = ["", "active-weak", "active-medium", "active-strong"][score];
      bars.forEach((bar, i) => {
        bar.className = "auth-strength-bar";
        if (i < score && activeClass) bar.classList.add(activeClass);
      });
      if (label) label.textContent = strengthLabel;
    });
  }

  /* ---------------- flash messages across redirects ----------------
     sessionStorage survives the redirect but clears when the tab
     closes — perfect for a one-time "logged out" / "account created"
     toast picked up by main.js on the next page.
  */
  function setFlash(message, type = "success") {
    sessionStorage.setItem("cadence_flash", JSON.stringify({ message, type }));
  }

  function logout(redirectTo = "home.html") {
    CadenceDB.clearSession();
    setFlash("You've been logged out successfully.", "success");
    window.location.href = redirectTo;
  }

  /* ---------------- page initializers ---------------- */

  function initLoginPage() {
    const form = $("loginForm");
    if (!form) return;

    const captcha = setupCaptcha("loginCaptchaCode", "loginCaptchaRefresh");
    setupPasswordToggle("loginPassword", "loginPasswordToggle");

    form.addEventListener("submit", e => {
      e.preventDefault();
      hideBanner("loginBanner");
      clearFieldErrors(["loginEmailError", "loginPasswordError", "loginCaptchaError"]);

      const email = $("loginEmail").value;
      const password = $("loginPassword").value;
      const captchaValue = $("loginCaptchaInput").value;

      let valid = true;
      if (!isValidEmail(email)) {
        showFieldError("loginEmailError", "Enter a valid email address.");
        valid = false;
      }
      if (!password) {
        showFieldError("loginPasswordError", "Enter your password.");
        valid = false;
      }
      const captchaOk = captcha.check(captchaValue);
      $("loginCaptchaInput").value = "";
      if (!captchaOk) {
        showFieldError("loginCaptchaError", "That code didn't match. Try the new one below.");
        valid = false;
      }
      if (!valid) return;

      const user = CadenceDB.verifyCredentials(email, password);
      if (!user) {
        showBanner("loginBanner", "error", "Incorrect email or password. Please try again.");
        return;
      }

      CadenceDB.setSession(user);
      CadenceDB.seedDemoTasksIfNeeded(user.id);
      showBanner("loginBanner", "success", "Welcome back! Redirecting to your dashboard…");
      form.querySelector(".auth-submit").disabled = true;
      setTimeout(() => { window.location.href = "dashboard.html"; }, 700);
    });
  }

  function initRegisterPage() {
    const form = $("registerForm");
    if (!form) return;

    const captcha = setupCaptcha("registerCaptchaCode", "registerCaptchaRefresh");
    setupPasswordToggle("registerPassword", "registerPasswordToggle");
    setupPasswordToggle("registerConfirmPassword", "registerConfirmToggle");
    setupStrengthMeter("registerPassword", "registerStrengthBars", "registerStrengthLabel");

    form.addEventListener("submit", e => {
      e.preventDefault();
      hideBanner("registerBanner");
      clearFieldErrors([
        "registerNameError", "registerEmailError", "registerPasswordError",
        "registerConfirmError", "registerCaptchaError", "registerTermsError"
      ]);

      const name = $("registerName").value;
      const email = $("registerEmail").value;
      const password = $("registerPassword").value;
      const confirm = $("registerConfirmPassword").value;
      const captchaValue = $("registerCaptchaInput").value;
      const termsEl = $("registerTerms");

      let valid = true;

      if (name.trim().length < 2) {
        showFieldError("registerNameError", "Enter your full name.");
        valid = false;
      }
      if (!isValidEmail(email)) {
        showFieldError("registerEmailError", "Enter a valid email address.");
        valid = false;
      } else if (CadenceDB.emailExists(email)) {
        showFieldError("registerEmailError", "An account with this email already exists.");
        valid = false;
      }
      if (!isValidPassword(password)) {
        showFieldError("registerPasswordError", "Use at least 8 characters, including a number.");
        valid = false;
      }
      if (confirm !== password) {
        showFieldError("registerConfirmError", "Passwords don't match.");
        valid = false;
      }
      if (termsEl && !termsEl.checked) {
        showFieldError("registerTermsError", "You need to accept the Terms & Conditions.");
        valid = false;
      }
      const captchaOk = captcha.check(captchaValue);
      $("registerCaptchaInput").value = "";
      if (!captchaOk) {
        showFieldError("registerCaptchaError", "That code didn't match. Try the new one below.");
        valid = false;
      }

      if (!valid) return;

      try {
        const user = CadenceDB.createUser({ name, email, password });
        CadenceDB.setSession(user);
        CadenceDB.seedDemoTasksIfNeeded(user.id);
        showBanner("registerBanner", "success", "Account created! Redirecting to your dashboard…");
        form.querySelector(".auth-submit").disabled = true;
        setTimeout(() => { window.location.href = "dashboard.html"; }, 700);
      } catch (err) {
        showBanner("registerBanner", "error", err.message || "Something went wrong. Please try again.");
      }
    });
  }

  function initForgotPasswordPage() {
    const step1 = $("forgotStep1");
    const step2 = $("forgotStep2");
    if (!step1) return;

    const captcha1 = setupCaptcha("forgotCaptchaCode1", "forgotCaptchaRefresh1");
    let verifiedEmail = "";

    step1.addEventListener("submit", e => {
      e.preventDefault();
      hideBanner("forgotBanner1");
      clearFieldErrors(["forgotEmailError", "forgotCaptchaError1"]);

      const email = $("forgotEmail").value;
      const captchaValue = $("forgotCaptchaInput1").value;

      let valid = true;
      if (!isValidEmail(email)) {
        showFieldError("forgotEmailError", "Enter a valid email address.");
        valid = false;
      }
      const captchaOk = captcha1.check(captchaValue);
      $("forgotCaptchaInput1").value = "";
      if (!captchaOk) {
        showFieldError("forgotCaptchaError1", "That code didn't match. Try the new one below.");
        valid = false;
      }
      if (!valid) return;

      if (!CadenceDB.emailExists(email)) {
        showBanner("forgotBanner1", "error", "No account found with that email address.");
        return;
      }

      verifiedEmail = email.trim().toLowerCase();
      step1.hidden = true;
      if (step2) {
        step2.hidden = false;
        showBanner(
          "forgotBanner2",
          "success",
          `Email verified. Since Cadence has no mail server in this demo, set a new password for ${verifiedEmail} directly below.`
        );
      }
    });

    if (step2) {
      setupPasswordToggle("forgotNewPassword", "forgotPasswordToggle");
      setupPasswordToggle("forgotConfirmPassword", "forgotConfirmToggle");
      setupStrengthMeter("forgotNewPassword", "forgotStrengthBars", "forgotStrengthLabel");

      step2.addEventListener("submit", e => {
        e.preventDefault();
        clearFieldErrors(["forgotNewPasswordError", "forgotConfirmPasswordError"]);

        const newPassword = $("forgotNewPassword").value;
        const confirm = $("forgotConfirmPassword").value;

        let valid = true;
        if (!isValidPassword(newPassword)) {
          showFieldError("forgotNewPasswordError", "Use at least 8 characters, including a number.");
          valid = false;
        }
        if (confirm !== newPassword) {
          showFieldError("forgotConfirmPasswordError", "Passwords don't match.");
          valid = false;
        }
        if (!valid) return;

        CadenceDB.resetPassword(verifiedEmail, newPassword);
        setFlash("Your password was reset. Please log in with your new password.", "success");
        setTimeout(() => { window.location.href = "login.html"; }, 300);
      });
    }
  }

  function initLogoutButtons() {
    document.querySelectorAll("[data-logout]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        logout();
      });
    });
  }

  function init() {
    initLoginPage();
    initRegisterPage();
    initForgotPasswordPage();
    initLogoutButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    logout, isValidEmail, isValidPassword, passwordStrength, setFlash,
    setupPasswordToggle, setupStrengthMeter, setupCaptcha
  };
})();

window.CadenceAuth = CadenceAuth;
