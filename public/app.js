const form = document.getElementById("form");
const urlInput = document.getElementById("url");
const errorEl = document.getElementById("error");
const result = document.getElementById("result");
const shortEl = document.getElementById("short");
const destEl = document.getElementById("dest");
const clicksEl = document.getElementById("clicks");
const perDayEl = document.getElementById("perday");
const copyBtn = document.getElementById("copy");
const refreshBtn = document.getElementById("refresh");

let currentCode = null;

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = !message;
}

async function loadStats() {
  if (!currentCode) return;
  const res = await fetch(`/api/links/${currentCode}/stats`);
  if (!res.ok) return;
  const stats = await res.json();

  clicksEl.textContent = stats.clicks;
  perDayEl.replaceChildren();

  const max = Math.max(1, ...stats.per_day.map((d) => d.clicks));
  for (const d of stats.per_day) {
    const li = document.createElement("li");
    const day = document.createElement("span");
    const bar = document.createElement("div");
    const count = document.createElement("span");
    day.textContent = d.day;
    bar.className = "bar";
    bar.style.width = `${(d.clicks / max) * 100}%`;
    count.textContent = d.clicks;
    li.append(day, bar, count);
    perDayEl.append(li);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError("");

  try {
    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: urlInput.value.trim() }),
    });
    const data = await res.json();
    if (!res.ok) return showError(data.error || "No se pudo acortar el enlace");

    currentCode = data.code;
    shortEl.textContent = data.short_url;
    shortEl.href = data.short_url;
    destEl.textContent = data.url;
    result.hidden = false;
    copyBtn.textContent = "Copiar";
    await loadStats();
  } catch {
    showError("No hay conexión con el servidor");
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shortEl.textContent);
    copyBtn.textContent = "Copiado";
  } catch {
    showError("No se pudo copiar. Selecciónalo y cópialo a mano.");
  }
});

refreshBtn.addEventListener("click", loadStats);