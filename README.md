# Acortador de URLs

Acortador de enlaces con redirección y estadísticas de clics. Incluye API REST, base de datos SQLite, página web y tests.

![Captura](docs/captura.png)

## Qué hace
- Acorta cualquier URL `http` o `https` a un código de 7 caracteres
- Redirige al destino y cuenta cada clic
- Estadísticas por enlace: total de clics y clics por día
- Valida las URLs en servidor (rechaza `javascript:` y otros protocolos)
- Página web para usarlo sin comandos

## Tecnologías
Node.js, Express, SQLite (`better-sqlite3`) y el ejecutor de tests de Node (`node:test`).

## Cómo ejecutarlo
Necesitas Node 18 o superior.

```bash
git clone https://github.com/GermaninTech/url-shortener.git
cd url-shortener
npm install
npm run dev
```
Abre http://localhost:3000

## Tests
```bash
npm test
```

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/links` | Crea un enlace. Cuerpo: `{ "url": "https://..." }` |
| GET | `/api/links/:code/stats` | Devuelve clics totales y por día |
| GET | `/:code` | Redirige (302) al destino y cuenta el clic |

## Decisiones de diseño
- Redirección **302** y no 301, para que el navegador no la guarde en caché y se puedan contar todos los clics.
- Las consultas SQL usan parámetros, no concatenación, para evitar inyección SQL.
- La lógica de la API está separada del arranque del servidor para poder probarla con una base de datos en memoria.

## Licencia
MIT