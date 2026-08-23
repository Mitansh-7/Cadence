/* =========================================================
   CADENCE — NOTES PAGE (js/notes.js)
   Card grid + Add/Edit/Delete modal + live search. Depends
   on js/storage.js (CadenceDB.getNotes / addNote / updateNote
   / deleteNote).
   ========================================================= */

(() => {

  const state = { search: "", editingNoteId: null };

  function $(id) { return document.getElementById(id); }
  function userId() {
    const session = CadenceDB.getSession();
    return session ? session.id : null;
  }
  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  /* ---------------- render ---------------- */

  function getFilteredNotes() {
    const uid = userId();
    if (!uid) return [];
    const notes = CadenceDB.getNotes(uid);
    if (!state.search.trim()) return notes;
    const q = state.search.trim().toLowerCase();
    return notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }

  function renderGrid() {
    const grid = $("notesGrid");
    if (!grid) return;

    const notes = getFilteredNotes();
    grid.innerHTML = "";

    if (notes.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.style.gridColumn = "1 / -1";
      empty.textContent = state.search
        ? "No notes match your search."
        : "No notes yet — add your first one above.";
      grid.appendChild(empty);
      return;
    }

    notes.forEach(note => {
      const card = document.createElement("article");
      card.className = "note-card";
      const contentHTML = note.content
        ? escapeHTML(note.content)
        : '<em style="color:var(--text-muted);">No content</em>';
      card.innerHTML = `
        <div class="note-card-actions">
          <button type="button" data-role="edit" aria-label="Edit note"><i data-lucide="pencil" width="13" height="13"></i></button>
          <button type="button" data-role="delete" class="delete-btn" aria-label="Delete note"><i data-lucide="trash-2" width="13" height="13"></i></button>
        </div>
        <h4>${escapeHTML(note.title)}</h4>
        <p>${contentHTML}</p>
        <p class="note-card-date">Updated ${formatDate(note.updatedAt)}</p>
      `;
      card.querySelector('[data-role="edit"]').addEventListener("click", e => { e.stopPropagation(); openModal("edit", note); });
      card.querySelector('[data-role="delete"]').addEventListener("click", e => { e.stopPropagation(); confirmDelete(note.id); });
      card.addEventListener("click", () => openModal("edit", note));
      grid.appendChild(card);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  /* ---------------- actions ---------------- */

  function confirmDelete(noteId) {
    const uid = userId();
    if (!uid) return;
    if (!window.confirm("Delete this note? This can't be undone.")) return;
    CadenceDB.deleteNote(uid, noteId);
    if (window.CadenceUI) window.CadenceUI.showToast("Note deleted.");
    renderGrid();
  }

  /* ---------------- modal ---------------- */

  function openModal(mode, note) {
    const backdrop = $("noteModalBackdrop");
    if (!backdrop) return;

    state.editingNoteId = mode === "edit" && note ? note.id : null;
    $("noteModalTitle").textContent = mode === "edit" ? "Edit Note" : "Add Note";
    $("noteDeleteBtn").hidden = mode !== "edit";
    $("noteSaveBtn").textContent = mode === "edit" ? "Save changes" : "Add note";

    $("noteId").value = note ? note.id : "";
    $("noteTitle").value = note ? note.title : "";
    $("noteContent").value = note ? note.content : "";

    backdrop.hidden = false;
    setTimeout(() => $("noteTitle").focus(), 50);
  }

  function closeModal() {
    const backdrop = $("noteModalBackdrop");
    if (!backdrop) return;
    backdrop.hidden = true;
    state.editingNoteId = null;
    $("noteForm").reset();
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const uid = userId();
    if (!uid) return;

    const payload = {
      title: $("noteTitle").value.trim(),
      content: $("noteContent").value.trim()
    };

    if (state.editingNoteId) {
      CadenceDB.updateNote(uid, state.editingNoteId, payload);
      if (window.CadenceUI) window.CadenceUI.showToast("Note updated.");
    } else {
      CadenceDB.addNote(uid, payload);
      if (window.CadenceUI) window.CadenceUI.showToast("Note added.");
    }

    closeModal();
    renderGrid();
  }

  /* ---------------- wiring ---------------- */

  function wireControls() {
    const searchInput = $("globalSearchInput") || $("noteSearchInput");
    if (searchInput) searchInput.addEventListener("input", () => { state.search = searchInput.value; renderGrid(); });

    const addBtn = $("addNoteBtn");
    if (addBtn) addBtn.addEventListener("click", () => openModal("add"));

    const closeBtn = $("noteModalClose");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    const backdrop = $("noteModalBackdrop");
    if (backdrop) backdrop.addEventListener("click", e => { if (e.target === backdrop) closeModal(); });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && backdrop && !backdrop.hidden) closeModal();
    });

    const form = $("noteForm");
    if (form) form.addEventListener("submit", handleFormSubmit);

    const deleteBtn = $("noteDeleteBtn");
    if (deleteBtn) deleteBtn.addEventListener("click", () => {
      if (state.editingNoteId) confirmDelete(state.editingNoteId);
      closeModal();
    });
  }

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;

    const avatarFallback = $("topbarAvatarFallback");
    if (avatarFallback) avatarFallback.textContent = session.avatarInitials || "U";

    wireControls();
    renderGrid();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
