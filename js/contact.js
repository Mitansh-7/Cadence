/* =========================================================
   CADENCE — CONTACT FORM (js/contact.js)
   Client-side validation + a success state. There's no server
   in this project, so submissions are kept locally (so the
   form is never a dead end) and the success message is
   phrased honestly rather than implying an email was sent.
   ========================================================= */

(() => {
  const $ = id => document.getElementById(id);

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

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  function saveSubmissionLocally(entry) {
    try {
      const key = "cadence_contact_messages";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      existing.push({ ...entry, submittedAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing));
    } catch (err) {
      console.error("Cadence: could not save contact submission", err);
    }
  }

  function init() {
    const form = $("contactForm");
    if (!form) return;

    form.addEventListener("submit", e => {
      e.preventDefault();
      clearFieldErrors(["contactNameError", "contactEmailError", "contactSubjectError", "contactMessageError"]);
      $("contactBanner").hidden = true;

      const name = $("contactName").value.trim();
      const email = $("contactEmail").value.trim();
      const subject = $("contactSubject").value;
      const message = $("contactMessage").value.trim();

      let valid = true;
      if (name.length < 2) {
        showFieldError("contactNameError", "Enter your full name.");
        valid = false;
      }
      if (!isValidEmail(email)) {
        showFieldError("contactEmailError", "Enter a valid email address.");
        valid = false;
      }
      if (!subject) {
        showFieldError("contactSubjectError", "Choose a topic.");
        valid = false;
      }
      if (message.length < 10) {
        showFieldError("contactMessageError", "Give us a few more details (10+ characters).");
        valid = false;
      }
      if (!valid) return;

      saveSubmissionLocally({ name, email, subject, message });

      showBanner(
        "contactBanner",
        "success",
        `Thanks, ${name.split(" ")[0]} — your message has been submitted. Since this is a front-end-only project, it's saved locally rather than emailed anywhere, but the form itself is fully functional.`
      );
      form.reset();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
