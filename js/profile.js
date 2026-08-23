/* =========================================================
   CADENCE — PROFILE PAGE LOGIC (js/profile.js)
   Editable name/email, avatar upload (stored as a data URL in
   localStorage — no server to upload to), password change,
   and personal task stats. Depends on js/storage.js, js/auth.js.
   ========================================================= */

(() => {

  const MAX_AVATAR_BYTES = 350 * 1024; // ~350KB — keeps localStorage happy

  function $(id) { return document.getElementById(id); }

  function showFieldError(id, message) {
    const el = $(id);
    if (el) el.textContent = message || "";
  }
  function clearFieldErrors(ids) { ids.forEach(id => showFieldError(id, "")); }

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

  function initialsFrom(name) {
    return String(name).trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || "").join("") || "U";
  }

  /* ---------------- render current profile ---------------- */

  function renderProfile(session) {
    $("profileDisplayName").textContent = session.name;
    $("profileName").value = session.name;
    $("profileEmail").value = session.email;
    $("topbarAvatarFallback") && ($("topbarAvatarFallback").textContent = session.avatarInitials || initialsFrom(session.name));

    const since = session.createdAt
      ? new Date(session.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
      : "recently";
    $("profileMemberSince").textContent = `Member since ${since}`;

    const img = $("profileAvatarImg");
    const fallback = $("profileAvatarFallback");
    if (session.avatarDataUrl) {
      img.src = session.avatarDataUrl;
      img.hidden = false;
      fallback.hidden = true;
    } else {
      img.hidden = true;
      fallback.hidden = false;
      fallback.textContent = session.avatarInitials || initialsFrom(session.name);
    }
  }

  function renderStats(userId) {
    const stats = CadenceDB.getStats(userId);
    $("profileStatTotal").textContent = stats.total;
    $("profileStatCompleted").textContent = stats.completed;
    $("profileStatPending").textContent = stats.pending;
    $("profileStatDueToday").textContent = stats.dueToday;
    $("profileStatCompletion").textContent = `${stats.completionPercentage}%`;
  }

  /* ---------------- avatar upload ---------------- */

  function wireAvatarUpload(session) {
    const uploadBtn = $("profileAvatarUploadBtn");
    const fileInput = $("profileAvatarInput");
    if (!uploadBtn || !fileInput) return;

    uploadBtn.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        CadenceUI?.showToast("Please choose an image file.", "error");
        fileInput.value = "";
        return;
      }
      if (file.size > MAX_AVATAR_BYTES) {
        CadenceUI?.showToast("That image is too large — please use one under 350KB.", "error");
        fileInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const updated = CadenceDB.updateUserProfile(session.id, { avatarDataUrl: dataUrl });
        if (updated) {
          renderProfile(updated);
          if (window.CadenceUI) window.CadenceUI.showToast("Profile photo updated.");
          document.querySelectorAll(".topbar-avatar").forEach(el => {
            el.innerHTML = `<img src="${dataUrl}" alt="${updated.name}" />`;
          });
        }
      };
      reader.readAsDataURL(file);
      fileInput.value = "";
    });
  }

  /* ---------------- profile form (name / email) ---------------- */

  function wireProfileForm(session) {
    const form = $("profileForm");
    if (!form) return;

    form.addEventListener("submit", e => {
      e.preventDefault();
      hideBanner("profileBanner");
      clearFieldErrors(["profileNameError", "profileEmailError"]);

      const name = $("profileName").value.trim();
      const email = $("profileEmail").value.trim();
      const current = CadenceDB.getSession();

      let valid = true;
      if (name.length < 2) {
        showFieldError("profileNameError", "Enter your full name.");
        valid = false;
      }
      if (!CadenceAuth.isValidEmail(email)) {
        showFieldError("profileEmailError", "Enter a valid email address.");
        valid = false;
      } else if (email.toLowerCase() !== current.email.toLowerCase() && CadenceDB.emailExists(email)) {
        showFieldError("profileEmailError", "That email is already in use by another account.");
        valid = false;
      }
      if (!valid) return;

      const updated = CadenceDB.updateUserProfile(current.id, { name, email: email.toLowerCase() });
      if (updated) {
        renderProfile(updated);
        showBanner("profileBanner", "success", "Your profile was updated.");
      }
    });
  }

  /* ---------------- password form ---------------- */

  function wirePasswordForm(session) {
    const form = $("passwordForm");
    if (!form) return;

    CadenceAuth.setupPasswordToggle("currentPassword", "currentPasswordToggle");
    CadenceAuth.setupPasswordToggle("newPassword", "newPasswordToggle");
    CadenceAuth.setupPasswordToggle("confirmNewPassword", "confirmNewPasswordToggle");
    CadenceAuth.setupStrengthMeter("newPassword", "newPasswordStrengthBars", "newPasswordStrengthLabel");

    form.addEventListener("submit", e => {
      e.preventDefault();
      hideBanner("passwordBanner");
      clearFieldErrors(["currentPasswordError", "newPasswordError", "confirmNewPasswordError"]);

      const current = CadenceDB.getSession();
      const currentPassword = $("currentPassword").value;
      const newPassword = $("newPassword").value;
      const confirm = $("confirmNewPassword").value;

      let valid = true;
      if (!CadenceDB.verifyCredentials(current.email, currentPassword)) {
        showFieldError("currentPasswordError", "That current password isn't correct.");
        valid = false;
      }
      if (!CadenceAuth.isValidPassword(newPassword)) {
        showFieldError("newPasswordError", "Use at least 8 characters, including a number.");
        valid = false;
      }
      if (confirm !== newPassword) {
        showFieldError("confirmNewPasswordError", "Passwords don't match.");
        valid = false;
      }
      if (!valid) return;

      CadenceDB.resetPassword(current.email, newPassword);
      showBanner("passwordBanner", "success", "Your password was updated.");
      form.reset();
      // strength bars don't reset automatically on form.reset()
      document.querySelectorAll("#newPasswordStrengthBars .auth-strength-bar").forEach(bar => {
        bar.className = "auth-strength-bar";
      });
      $("newPasswordStrengthLabel").textContent = "";
    });
  }

  /* ---------------- init ---------------- */

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;

    renderProfile(session);
    renderStats(session.id);
    wireAvatarUpload(session);
    wireProfileForm(session);
    wirePasswordForm(session);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
