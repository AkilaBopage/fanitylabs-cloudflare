import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const port = Number(process.argv[2] || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".avif": "image/avif", ".webp": "image/webp", ".gif": "image/gif",
  ".mp4": "video/mp4", ".woff2": "font/woff2", ".js": "text/javascript; charset=utf-8",
};

createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const route = pathname.replace(/\/+$/, "");
    const target = resolve(root, "." + (route === "" ? "/index.html" : extname(route) ? route : route + ".html"));
    if (!target.startsWith(root.endsWith(sep) ? root : root + sep)) {
      response.writeHead(400).end();
      return;
    }
    let file = target;
    let status = 200;
    let body;
    try {
      body = await readFile(file);
    } catch (error) {
      if (!["ENOENT", "EISDIR", "ENOTDIR"].includes(error.code)) throw error;
      file = resolve(root, "404.html");
      body = await readFile(file);
      status = 404;
    }
    response.writeHead(status, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : 500).end();
  }
}).listen(port, "127.0.0.1", () => console.log("Preview at http://127.0.0.1:" + port));
