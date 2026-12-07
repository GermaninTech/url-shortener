const Database = require("better-sqlite3");
const crypto = require("node:crypto");

// Código corto aleatorio: 7 caracteres seguros para URL (letras, números, - y _)
function generateCode(length = 7) {
  return crypto.randomBytes(8).toString("base64url").slice(0, length);
}

function createStore(path = "links.db") {
  const db = new Database(path);

  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      url TEXT NOT NULL,
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      link_id INTEGER NOT NULL REFERENCES links(id),
      clicked_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const insertLink = db.prepare("INSERT INTO links (code, url) VALUES (?, ?)");
  const selectLink = db.prepare("SELECT * FROM links WHERE code = ?");
  const insertClick = db.prepare("INSERT INTO clicks (link_id) VALUES (?)");
  const bumpClicks = db.prepare("UPDATE links SET clicks = clicks + 1 WHERE id = ?");
  const clicksPerDay = db.prepare(`
    SELECT date(clicked_at) AS day, COUNT(*) AS clicks
    FROM clicks WHERE link_id = ?
    GROUP BY day ORDER BY day
  `);

  // Si el código generado ya existe (muy raro), lo intenta de nuevo
  function createLink(url) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateCode();
      try {
        insertLink.run(code, url);
        return selectLink.get(code);
      } catch (err) {
        if (err.code !== "SQLITE_CONSTRAINT_UNIQUE") throw err;
      }
    }
    throw new Error("No se pudo generar un código único");
  }

  function getLink(code) {
    return selectLink.get(code);
  }

  // Suma el clic al contador y lo guarda con su fecha, todo o nada
  const registerClick = db.transaction((link) => {
    insertClick.run(link.id);
    bumpClicks.run(link.id);
  });

  function getStats(code) {
    const link = selectLink.get(code);
    if (!link) return null;
    return {
      code: link.code,
      url: link.url,
      clicks: link.clicks,
      created_at: link.created_at,
      per_day: clicksPerDay.all(link.id),
    };
  }

  return { createLink, getLink, registerClick, getStats, close: () => db.close() };
}

module.exports = { createStore };