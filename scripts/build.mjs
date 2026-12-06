import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { framerHome } from "./framer-home.mjs";
import { renderCaseStudy } from "./case-studies.mjs";
import { renderAlras, renderSwyftflo } from "./work-pages.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");
const site = JSON.parse(await readFile(join(root, "source/site.json"), "utf8"));
const collections = JSON.parse(await readFile(join(root, "source/content.json"), "utf8"));
const work = JSON.parse(await readFile(join(root, "source/framer-work.json"), "utf8"));
const sourcePage = path => site.pages.find(page => page.path === path);
const section = (page, name) => page.sections.find(item => item.name === name);
const items = name => collections.find(collection => collection.name === name).items.filter(item => !item.draft);
const posts = items("Blog").map(item => item.fields).sort((a, b) => String(b.Date).localeCompare(String(a.Date)));
const cases = items("Case Study").map(item => item.fields);
const bookingUrl = site.pages[0].sections.flatMap(item => item.links).find(item => item.url.startsWith("https://cal.com/fanitylabs/"))?.url;
const assets = new Map();

function escape(value = "") {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char]));
}

function url(value) {
  const target = typeof value === "string" ? value : value?.url ?? value?.href;
  if (typeof target !== "string" || /[\u0000-\u0020\\]/.test(target)) return null;
  return /^(https:\/\/|mailto:|tel:|\/(?!\/)|#[a-zA-Z])/.test(target) ? target : null;
}

function asset(value) {
  const src = typeof value === "string" ? value : value?.file || value?.src;
  const match = String(src).match(/^(?:data:framer\/asset-reference,|https:\/\/framerusercontent\.com\/(?:assets|images)\/)?([a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif|gif|svg|mp4))(?:\?.*)?$/i);
  if (!match) return null;
  const folder = /\.mp4$/i.test(match[1]) || src.includes("/assets/") ? "assets" : "images";
  assets.set(match[1], "https://framerusercontent.com/" + folder + "/" + match[1]);
  return "/assets/" + match[1];
}

function image(value, options = {}) {
  const src = asset(value);
  if (!src || src.endsWith(".mp4")) return "";
  const alt = options.alt ?? value?.alt ?? value?.name ?? "";
  return '<img src="' + src + '" alt="' + escape(alt) + '"' +
    (options.className ? ' class="' + escape(options.className) + '"' : "") +
    (options.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
}

function link(label, target, className = "") {
  const safe = url(target);
  if (!safe) return "";
  return '<a href="' + escape(safe) + '"' + (className ? ' class="' + escape(className) + '"' : "") + '>' + escape(label) + "</a>";
}

function paragraphs(parts = []) {
  return parts.map(part => {
    const tag = /^h[2-6]$/.test(part.tag) ? part.tag : "p";
    return "<" + tag + ">" + escape(part.text) + "</" + tag + ">";
  }).join("");
}

function rich(value) {
  if (Array.isArray(value)) return value.map(rich).join("");
  if (typeof value === "string") return "<p>" + escape(value) + "</p>";
  if (!value || typeof value !== "object") return "";
  const children = rich(value.children);
  if (value.type === "TextRun") {
    let text = escape(value.text);
    if (value.bold) text = "<strong>" + text + "</strong>";
    if (value.italic) text = "<em>" + text + "</em>";
    const target = url(value.link || value.href);
    return target ? '<a href="' + escape(target) + '">' + text + "</a>" : text;
  }
  if (value.type === "TextLineBreak") return "<br>";
  if (value.type === "TextBlock") {
    const tag = /^(p|h[2-6]|blockquote|pre|ul|ol|li)$/.test(value.tag) ? value.tag : "p";
    return "<" + tag + ">" + children + "</" + tag + ">";
  }
  if (value.src) return image(value);
  return children || escape(value.text);
}

function layout(page, framer) {
  const source = framer.renderedPages.get(page.path);
  const layers = source
    ? '<div id="framer-home"></div>' + source.templates
    : '<div id="shared-site-header"></div><main id="main">' + page.body +
      '</main><div id="shared-site-footer"></div><div data-nav-portal></div>' + framer.sharedChrome;
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex, nofollow"><title>' + escape(page.title) + "</title>" +
    (page.description ? '<meta name="description" content="' + escape(page.description) + '">' : "") +
    '<link rel="icon" type="image/png" href="/assets/yHp2RDPFzvdGQOiMFWff7yBPk.png">' +
    (source ? source.styles : '<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/projects.css">' + framer.homeStyles) +
    framer.controlStyles + '</head><body' + (source ? "" : " data-site-navigation-root") + '>' +
    layers + framer.sharedTemplates + '<script type="module" src="/framer-home.js"></script>' +
    "</body></html>\n";
}

function subhero(title, description, options = {}) {
  return '<div class="subhero"><div class="shell">' + (options.eyebrow ? '<p class="eyebrow">' + escape(options.eyebrow) + "</p>" : "") +
    "<h1>" + escape(title) + "</h1>" + (description ? '<p class="lede">' + escape(description) + "</p>" : "") +
    (options.cover ? image(options.cover, { className: "cover", eager: true }) : "") + "</div></div>";
}

function specs(values) {
  const parts = Object.entries(values).filter(([, value]) => value);
  return parts.length ? '<dl class="specs">' + parts.map(([key, value]) =>
    "<div><dt>" + escape(key) + "</dt><dd>" + escape(value) + "</dd></div>").join("") + "</dl>" : "";
}

const pageTools = { asset, escape, image, paragraphs, rich, specs, url };

const pages = [
  { path: "/", title: "Fanity Labs | Growth Partner for SaaS & AI Brands", description: "Design and marketing that helps B2B buyers understand and choose you." },
  { path: "/blog", ...sourcePage("/blog").metadata },
  { path: "/careers", title: "Careers | Fanity Labs" },
  { path: "/work/alras", title: "Alras | Fanity Labs",
    body: renderAlras(work.alras, section(sourcePage("/work/alras"), "Overview").text, pageTools) },
  { path: "/work/swyftflo", title: "Swyftflo | Fanity Labs", body: renderSwyftflo(work.swyftflo, pageTools) },
  ...posts.map(post => ({ path: "/blog/" + post.Slug, title: post.Title + " | Fanity Labs", description: post["Meta description"] })),
  ...cases.map(study => ({ path: "/case-studies/" + study.Slug, title: study.Title + " | Fanity Labs",
    description: study["Short Description"], body: renderCaseStudy(study, cases, pageTools) })),
  { path: "/404", title: "Page not found | Fanity Labs", body: '<div class="content">' + subhero("Page not found", "") +
    '<div class="shell band">' + link("Back to home", "/", "pill") + "</div></div>" },
];

const knownRoutes = new Set();
for (const page of pages) {
  if (!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(page.path) || knownRoutes.has(page.path)) {
    throw new Error("Invalid or duplicate route: " + page.path);
  }
  knownRoutes.add(page.path);
}

await rm(output, { force: true, recursive: true });
await mkdir(join(output, "assets"), { recursive: true });
await cp(join(root, "src/site.css"), join(output, "site.css"));
await cp(join(root, "src/projects.css"), join(output, "projects.css"));
await build({
  absWorkingDir: root,
  entryPoints: ["./src/work/alras.tsx"],
  outfile: "dist/alras.js",
  tsconfigRaw: {},
  bundle: true,
  minify: true,
  format: "esm",
  define: { "process.env.NODE_ENV": '"production"' },
});
await cp(join(root, "src/framer-home.css"), join(output, "framer-home.css"));
await cp(join(root, "src/framer-home.js"), join(output, "framer-home.js"));
await cp(join(root, "src/framer-interactions.js"), join(output, "framer-interactions.js"));
await cp(join(root, "src/framer-page-motion.js"), join(output, "framer-page-motion.js"));
await cp(join(root, "src/cal-booking.js"), join(output, "cal-booking.js"));
await cp(join(root, "source/font-licenses"), join(output, "font-licenses"), { recursive: true });
await writeFile(join(output, "robots.txt"), "User-agent: *\nDisallow: /\n");
await writeFile(join(output, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
const homepage = await framerHome(root, bookingUrl);
for (const [name, stylesheet] of homepage.styles) await writeFile(join(output, name), stylesheet);
for (const [name, source] of homepage.assets) assets.set(name, source);
for (const page of pages) {
  const file = join(output, page.path === "/" ? "index.html" : page.path.slice(1) + ".html");
  await mkdir(dirname(file), { recursive: true });
  if (!homepage.renderedPages.has(page.path) && !page.body) throw new Error("Missing page capture for " + page.path);
  await writeFile(file, layout(page, homepage));
}
await writeFile(join(root, ".asset-sources.json"), JSON.stringify(Object.fromEntries(assets), null, 2));
const missing = [];
for (const asset of assets.keys()) {
  try {
    await cp(join(root, "assets", asset), join(output, "assets", asset));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    missing.push(asset);
  }
}
console.log("Built " + (pages.length - 1) + " routes, a 404 page and " + (assets.size - missing.length) + " local media files.");
if (missing.length) {
  console.error(missing.length + " media files are missing. Run npm run assets and rebuild.");
  process.exitCode = 1;
}
