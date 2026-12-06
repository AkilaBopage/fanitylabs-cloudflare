import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const imageDir = join(root, "assets");
const sources = Object.entries(JSON.parse(await readFile(join(root, ".asset-sources.json"), "utf8")));
await mkdir(imageDir, { recursive: true });
const queue = [...sources];
const failures = [];
const fileLimit = 25 * 1024 * 1024;

async function download() {
  let item;
  while ((item = queue.shift()) !== undefined) {
    const [name, address] = item;
    if (!/^[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif|gif|svg|mp4|woff2)$/i.test(name) ||
        !/^https:\/\/(?:framerusercontent\.com\/(?:images|assets)\/|fonts\.gstatic\.com\/s\/(?:poppins|inter)\/)/.test(address)) {
      throw new Error("Invalid asset source in the build manifest.");
    }
    const target = join(imageDir, name);
    try {
      await access(target);
      continue;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    try {
      const response = await fetch(address, {
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !/^(?:image\/|video\/mp4|font\/|application\/(?:font-woff|octet-stream))/.test(contentType)) {
        throw new Error("expected project media, received HTTP " + response.status + " (" + contentType + ")");
      }
      if (Number(response.headers.get("content-length")) > fileLimit) {
        await response.body?.cancel();
        throw new Error("asset exceeds the Workers Static Assets file limit");
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length === 0 || bytes.length > fileLimit) throw new Error("asset size is outside Workers Static Assets limits");
      const temp = target + ".download";
      await writeFile(temp, bytes);
      await rename(temp, target);
    } catch (error) {
      failures.push(name + ": " + error.message);
    }
  }
}

await Promise.all(Array.from({ length: 5 }, download));
console.log("Verified local copies for " + (sources.length - failures.length) + " of " + sources.length + " project media files.");
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
}
