const express = require("express");
const path = require("node:path");

// Solo aceptamos enlaces http y https (evita cosas como javascript:...)
function isValidUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function createApp(store) {
  const app = express();
  app.use(express.json());
    // Sirve la página web de la carpeta public
  app.use(express.static(path.join(__dirname, "..", "public")));

  // Crear un enlace corto
  app.post("/api/links", (req, res) => {
    const { url } = req.body || {};
    if (typeof url !== "string" || !isValidUrl(url)) {
      return res.status(400).json({ error: "Envía una URL válida que empiece por http:// o https://" });
    }
    const link = store.createLink(url);
    res.status(201).json({
      code: link.code,
      url: link.url,
      short_url: `${req.protocol}://${req.get("host")}/${link.code}`,
    });
  });

  // Estadísticas de un enlace
  app.get("/api/links/:code/stats", (req, res) => {
    const stats = store.getStats(req.params.code);
    if (!stats) return res.status(404).json({ error: "Enlace no encontrado" });
    res.json(stats);
  });

  // Redirección: cuenta el clic y manda al destino
  app.get("/:code", (req, res) => {
    const link = store.getLink(req.params.code);
    if (!link) return res.status(404).json({ error: "Enlace no encontrado" });
    store.registerClick(link);
    res.redirect(302, link.url);
  });

  return app;
}

module.exports = { createApp };