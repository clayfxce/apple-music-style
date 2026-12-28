import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 5500);

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
};

function resolveSafePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const relative = cleanPath === "/" ? "apple-music.css" : cleanPath.replace(/^\/+/, "");
  const resolved = path.resolve(ROOT_DIR, relative);

  if (!resolved.startsWith(ROOT_DIR + path.sep) && resolved !== ROOT_DIR) {
    return null;
  }
  if (relative.startsWith(".git")) {
    return null;
  }
  return resolved;
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, NO_CACHE_HEADERS);
    res.end();
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...NO_CACHE_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const filePath = resolveSafePath(req.url || "/");
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { ...NO_CACHE_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, {
      ...NO_CACHE_HEADERS,
      "Content-Type": contentType,
      "Content-Length": content.length,
    });
    if (req.method === "HEAD") {
      res.end();
    } else {
      res.end(content);
    }
  } catch (err) {
    res.writeHead(500, { ...NO_CACHE_HEADERS, "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Internal Server Error: ${err.message}`);
  }
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`[ERROR] El puerto ${PORT} ya está en uso en ${HOST}.`);
    console.error("        Puede que el servidor ya esté corriendo en otra ventana.");
    process.exit(1);
  }
  console.error("[ERROR]", err.message);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log("=========================================================");
  console.log("  Apple Music Style — Servidor local sin caché");
  console.log("=========================================================");
  console.log(`  CSS en vivo : http://${HOST}:${PORT}/apple-music.css`);
  console.log(`  UserCSS     : http://${HOST}:${PORT}/apple-music.user.css`);
  console.log("  En Stylus   : @import url(\"http://127.0.0.1:5500/apple-music.css\");");
  console.log("  Presiona Ctrl+C para detener el servidor.");
  console.log("=========================================================");
});
