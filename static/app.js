const API_BASE = "";

const form = document.getElementById("flashcard-form");
const formStatus = document.getElementById("form-status");
const listStatus = document.getElementById("list-status");
const listEl = document.getElementById("flashcard-list");
const refreshBtn = document.getElementById("refresh-btn");

function setStatus(el, message, type = "") {
  el.textContent = message || "";
  el.className = `status ${type}`;
}

async function fetchFlashcards() {
  setStatus(listStatus, "Loading flashcards...", "");
  try {
    const res = await fetch(`${API_BASE}/api/flashcards`);
    if (!res.ok) throw new Error("Failed to load");
    const data = await res.json();
    renderFlashcards(data);
    setStatus(
      listStatus,
      data.length ? "" : "No flashcards yet. Create one above.",
      "ok"
    );
  } catch (err) {
    setStatus(
      listStatus,
      "Could not load flashcards. Is the server running?",
      "error"
    );
  }
}

function renderFlashcards(cards) {
  listEl.innerHTML = "";
  cards.forEach((c) => {
    const li = document.createElement("li");
    li.className = "flashcard-item";
    const tags = (c.tags || []).join(", ");
    li.innerHTML = `
      <div class="flashcard-main">
        <div class="flashcard-header">
          <span class="flashcard-topic pill accent">${escapeHtml(c.topic)}</span>
        </div>
        <div class="flashcard-body">
          <div class="flashcard-side flashcard-question">
            <span class="label">Q</span>
            <span>${escapeHtml(c.question)}</span>
          </div>
          <div class="flashcard-side flashcard-answer">
            <span class="label">A</span>
            <span>${escapeHtml(c.answer)}</span>
          </div>
        </div>
        ${
          tags
            ? `<div class="flashcard-tags">Tags: ${escapeHtml(tags)}</div>`
            : ""
        }
        <div class="flashcard-id">ID: ${c._id || c.id}</div>
      </div>
      <div class="flashcard-actions">
        <button class="btn danger" data-id="${c._id || c.id}">Delete</button>
      </div>
    `;
    const btn = li.querySelector("button");
    btn.addEventListener("click", () => deleteFlashcard(btn.dataset.id));

    // Simple flip interaction on click
    li.addEventListener("click", (e) => {
      if (e.target.closest("button")) return; // don't flip when clicking delete
      li.classList.toggle("flipped");
    });

    listEl.appendChild(li);
  });
}

async function deleteFlashcard(id) {
  if (!confirm("Delete this flashcard?")) return;
  try {
    const res = await fetch(`${API_BASE}/api/flashcards/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error();
    await fetchFlashcards();
  } catch {
    alert("Failed to delete flashcard.");
  }
}

function getFormData() {
  const fd = new FormData(form);
  const tagsRaw = (fd.get("tags") || "").toString();
  const tags =
    tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean) || [];

  return {
    topic: fd.get("topic").toString().trim(),
    question: fd.get("question").toString().trim(),
    answer: fd.get("answer").toString().trim(),
    tags,
  };
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setStatus(formStatus, "Saving...", "");
  const payload = getFormData();

  if (!payload.topic || !payload.question || !payload.answer) {
    setStatus(formStatus, "Please fill topic, question, and answer.", "error");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/flashcards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error();
    form.reset();
    setStatus(formStatus, "Flashcard saved!", "ok");
    await fetchFlashcards();
  } catch {
    setStatus(formStatus, "Could not save. Check server.", "error");
  }
});

refreshBtn.addEventListener("click", fetchFlashcards);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

fetchFlashcards();


