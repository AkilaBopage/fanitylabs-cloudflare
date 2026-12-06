import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseFragment, serialize, serializeOuter } from "parse5";

const presets = [
  { label: "Desktop Wide", key: "desktop", media: "(min-width: 1440px)" },
  { label: "Laptop", key: "laptop", media: "(min-width: 1024px) and (max-width: 1439.98px)" },
  { label: "Tablet", key: "tablet", media: "(min-width: 810px) and (max-width: 1023.98px)" },
  { label: "Phone", key: "phone", media: "(max-width: 809.98px)" },
];

const framerAsset = /https:\/\/framerusercontent\.com\/(images|assets)\/([a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif|gif|svg|mp4))(?:\?[^ "'<>\n,);]*)?/gi;
function tagText(node) {
  return node.value ?? node.childNodes?.map(tagText).join("") ?? "";
}

const property = (node, name) => node.attrs?.find(attr => attr.name === name)?.value;
const isBookingFrame = source => /^https:\/\/(?:app\.)?cal\.com\/fanitylabs\/30min\/embed(?:\?|$)/.test(source ?? "");

function migrateRelativeLink(href, route) {
  if (!href.startsWith("./") && !href.startsWith("../")) return href;
  const link = new URL(href, "https://migration.invalid" + route);
  if (link.searchParams.has("siteId")) {
    link.searchParams.delete("siteId");
    link.searchParams.delete("mode");
  }
  return link.pathname + link.search + link.hash;
}

function addProperty(node, name, value) {
  const current = node.attrs.find(attr => attr.name === name);
  if (current) current.value = value;
  else node.attrs.push({ name, value });
}

function findNode(node, match) {
  if (match(node)) return node;
  for (const child of node.childNodes ?? []) {
    const found = findNode(child, match);
    if (found) return found;
  }
}

function adaptMarkup(markup, localize, bookingUrl, { menu, route = "/" } = {}) {
  const root = parseFragment(markup);
  function walk(parent, inBookingLink = false) {
    parent.childNodes = parent.childNodes?.filter(child =>
      !["script", "object", "embed"].includes(child.tagName) &&
      (child.tagName !== "iframe" || isBookingFrame(property(child, "src"))));
    for (const child of parent.childNodes ?? []) {
      const layer = child.attrs?.find(attr => attr.name === "data-framer-name")?.value;
      if (child.attrs) {
        if (inBookingLink && (layer === "Open" || layer === "Profile Picture")) {
          if (child.tagName === "button") child.tagName = child.nodeName = "span";
          child.attrs = child.attrs.filter(attr =>
            !["aria-label", "data-highlight", "data-reset", "tabindex", "type"].includes(attr.name));
          addProperty(child, "aria-hidden", "true");
        }
        const booksGrowthCall = layer === "Main CTA" || ((property(child, "href") === "https://cal.com" ||
          property(child, "aria-label") === "Contact Form") && /^book a (growth )?call$/i.test(tagText(child).trim()));
        if (booksGrowthCall) {
          child.tagName = child.nodeName = "a";
          child.attrs = child.attrs.filter(attr => !["aria-label", "role", "target", "rel", "type"].includes(attr.name));
          addProperty(child, "href", route === "/" ? "#growth-call" : "/#growth-call");
          addProperty(child, "data-booking-link", "");
        }
        child.attrs = child.attrs.filter(attr => !/^on/i.test(attr.name));
        for (const attr of child.attrs) {
          if (["href", "src", "action", "formaction"].includes(attr.name) &&
              /^\s*(?:javascript|vbscript):/i.test(attr.value)) {
            attr.value = "#";
          }
          attr.value = localize(attr.value);
          if (attr.name === "href" && child.tagName === "a") {
            attr.value = migrateRelativeLink(attr.value, route);
            const label = tagText(child).trim();
            if (label === "Work" && attr.value === "/") attr.value = "#case-study-02";
            if (label === "Careers" && attr.value === "/") attr.value = "/careers";
            if (attr.value === "/" && menu === "services") attr.value = "#services";
            if (attr.value === "/" && menu === "industries") attr.value = "#case-study-02";
            if (menu === "mobile" && label === "Services") attr.value = "#services";
            if (menu === "mobile" && label === "Blog") attr.value = "/blog";
            if (route !== "/" && attr.value.startsWith("#") && /^(#services|#case-study-02|#about|#showreel)$/.test(attr.value)) {
              attr.value = "/" + attr.value;
            }
            if (/book a (growth )?call$/i.test(label) && attr.value === "https://cal.com") attr.value = bookingUrl;
          }
          if (attr.name === "method" && child.tagName === "form") attr.value = "dialog";
        }
        const style = child.attrs.find(attr => attr.name === "style");
        if (style && property(child, "class")?.split(" ").includes("framer-1rjixpx-container")) {
          style.value = style.value.replace(/\b(?:will-change|opacity|transform):\s*[^;]+;/g, "");
          addProperty(child, "data-team-entrance", "");
        } else if (style && /\bwill-change:\s*transform;/.test(style.value) && /\bopacity:\s*0;/.test(style.value) &&
            /\btransform:\s*(?:none|translate[XY]\(-?(?:[1-5]?[0-9])px\));/.test(style.value)) {
          const translation = style.value.match(/\btransform:\s*(translate[XY]\([^)]+\));/)?.[1] ?? "translateY(0px)";
          style.value = style.value.replace(/\bopacity:\s*0;/, "").replace(/\btransform:\s*[^;]+;/, "") +
            ";--framer-entry-translate:" + translation + ";";
          addProperty(child, "data-framer-entry", "");
        }
        if (layer === "Tickers") addProperty(child, "data-product-carousel", "");
        if (layer === "Book a Call CTA") addProperty(child, "id", "growth-call");
        if (layer === "Main CTA") addProperty(child, "aria-label", "Book a call");
        if (child.tagName === "iframe" && isBookingFrame(property(child, "src"))) {
          const height = style?.value.match(/\bheight:\s*(\d+px)/)?.[1] ?? "570px";
          child.tagName = child.nodeName = "div";
          child.attrs = [];
          addProperty(child, "data-growth-calendar", bookingUrl);
          addProperty(child, "style", "--growth-calendar-height:" + height);
        }
        if (child.tagName === "svg" && /\bfanity\s*labs\b/i.test(tagText(child).trim()) &&
            findNode(child, node => node.tagName === "foreignObject")) {
          addProperty(child, "data-footer-wordmark", "");
          if (style) style.value = style.value.replace(/\bopacity:\s*0(?:;\s*|$)/, "opacity: 1;");
        }
        if (child.tagName === "p" && /^We think about growth the way chefs/.test(tagText(child).trim())) {
          addProperty(child, "data-scroll-copy", "");
        }
        if (route === "/careers" && layer === "Job Card") {
          const category = findNode(child, node => node.tagName === "p" &&
            /^(Design|Development|Marketing|Content)$/.test(tagText(node).trim()));
          if (category) {
            addProperty(child, "data-job-category", tagText(category).trim());
          }
        }
      }
      walk(child, inBookingLink || layer === "Main CTA");
    }
  }
  walk(root);
  return serialize(root);
}

export async function framerHome(project, bookingUrl) {
  const path = join(project, "source/framer-preview-home.txt");
  const capture = JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/, ""));
  const routesPath = join(project, "source/framer-preview-routes.txt");
  const captures = JSON.parse((await readFile(routesPath, "utf8")).replace(/^\uFEFF/, ""));
  const drawerPath = join(project, "source/framer-preview-drawer.txt");
  const drawer = JSON.parse((await readFile(drawerPath, "utf8")).replace(/^\uFEFF/, ""));
  const navPath = join(project, "source/framer-preview-navigation.txt");
  const nav = JSON.parse((await readFile(navPath, "utf8")).replace(/^\uFEFF/, ""));
  const assets = new Map();
  const styles = new Map();
  const sharedTemplates = [];
  function localize(text) {
    return text.replace(/((?:font-family|--framer-font-family(?:-preview)?):\s*"Matter[^"]*")(?=\s*[;}])/g, "$1, Inter, sans-serif")
      .replace(/("Matter[^"]+ Placeholder"),\s*sans-serif/g, "$1, Inter, sans-serif")
      .replace(framerAsset, (_match, folder, name) => {
      assets.set(name, "https://framerusercontent.com/" + folder + "/" + name);
      return "/assets/" + name;
    });
  }
  const publicFonts = await readFile(join(project, "source/framer-public-fonts.css"), "utf8");
  styles.set("framer-fonts.css", publicFonts.replace(
    /https:\/\/fonts\.gstatic\.com\/s\/(?:poppins|inter)\/[a-zA-Z0-9/_-]+\.woff2/g,
    address => {
      const name = address.split("/").at(-1);
      assets.set(name, address);
      return "/assets/" + name;
    }));
  function capturedPage(route, variants, key) {
    const templates = [];
    const links = [];
    for (const preset of presets) {
      const variant = variants.find(item => item.label === preset.label);
      if (!variant || variant.main.length !== variant.rawLength || !variant.main.endsWith("</main>")) {
        throw new Error("The " + preset.label + " Framer capture for " + route + " is incomplete.");
      }
      const suppliedCss = variant.css ?? captures.styles[variant.styleIndex];
      if (typeof suppliedCss !== "string") throw new Error("Missing captured stylesheet for " + route);
      const css = localize(suppliedCss.replace(/@font-face\s*\{\s*font-family:\s*"Input Mono";[^}]*\}/g, ""));
      const file = "framer-render-" + key + "-" + preset.key + ".css";
      styles.set(file, css);
      links.push('<link rel="stylesheet" href="/' + file + '" media="' + preset.media + '">');
      const body = adaptMarkup(variant.main + variant.svg, localize, bookingUrl, { route });
      templates.push('<template id="framer-' + preset.key + '">' + body + "</template>");
    }
    return { templates: templates.join(""), styles: links.join("") };
  }
  const renderedPages = new Map([["/", capturedPage("/", capture.variants, "home")]]);
  for (const [route, source] of Object.entries(captures.routes)) {
    renderedPages.set(route, capturedPage(route, source.variants, route.slice(1).replaceAll("/", "-")));
  }
  const siteChrome = [];
  for (const preset of presets) {
    const variant = capture.variants.find(item => item.label === preset.label);
    const root = parseFragment(variant.main);
    const nav = findNode(root, node => node.tagName === "nav" &&
      ["Nav Default", "Mobile Closed"].includes(property(node, "data-framer-name")));
    const footer = findNode(root, node => node.tagName === "footer");
    if (!nav || !footer) throw new Error("The shared Framer navigation or footer is missing for " + preset.label);
    const header = '<div data-reference-nav="' + preset.key + '">' + serializeOuter(nav) + "</div>";
    siteChrome.push('<template id="framer-chrome-' + preset.key + '">' +
      adaptMarkup(header + serializeOuter(footer) + variant.svg, localize, bookingUrl, { route: "/shared" }) + "</template>");
  }
  styles.set("framer-drawer.css", localize(drawer.css));
  sharedTemplates.push('<template id="framer-drawer">' + adaptMarkup(drawer.html, localize, bookingUrl) + "</template>");
  const referenceNavCss = capture.variants[0].css.split("\n").filter(rule =>
    rule.startsWith(".framer-x7xt1") || /^(?:p|a)\.framer-text[,: ]/.test(rule));
  const navStyles = new Set([localize(referenceNavCss.join("\n"))]);
  for (const [key, menu] of Object.entries(nav)) {
    navStyles.add(localize(menu.css));
    sharedTemplates.push('<template id="framer-menu-' + key + '">' +
      adaptMarkup(menu.html, localize, bookingUrl, { menu: key }) + "</template>");
  }
  styles.set("framer-navigation.css", [...navStyles].join("\n"));
  const controls = sharedTemplates.join("");
  const controlStyles = '<link rel="stylesheet" href="/framer-fonts.css"><link rel="stylesheet" href="/framer-drawer.css"><link rel="stylesheet" href="/framer-navigation.css">' +
    '<link rel="stylesheet" href="/framer-home.css">';
  return {
    assets,
    styles,
    renderedPages,
    sharedTemplates: controls,
    controlStyles,
    homeStyles: renderedPages.get("/").styles,
    sharedChrome: siteChrome.join(""),
  };
}
