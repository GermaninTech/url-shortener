const { createStore } = require("./db");
const { createApp } = require("./app");

const PORT = process.env.PORT || 3000;

const store = createStore(process.env.DB_PATH || "links.db");
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});