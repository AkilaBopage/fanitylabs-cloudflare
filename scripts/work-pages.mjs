const positions = { start: "flex-start", end: "flex-end" };

const cssNames = {
  minWidth: "min-width", maxWidth: "max-width", minHeight: "min-height", maxHeight: "max-height",
  fontSize: "font-size", fontWeight: "font-weight", lineHeight: "line-height", letterSpacing: "letter-spacing",
  textAlign: "text-align", textColor: "color", boxShadow: "box-shadow", zIndex: "z-index",
};

export function renderSwyftflo(tree, { asset, escape, url }) {
  function layer(node, direction) {
    const { name, type } = node;
    if (type === "ComponentInstanceNode") {
      return '<a class="project-cta" href="/#growth-call">Book a call</a>';
    }
    const rich = type === "RichTextNode";
    const fill = asset(node.fill);
    const css = {};
    for (const key of ["position", "top", "right", "bottom", "left", "gap", "padding", "overflow", "opacity", ...Object.keys(cssNames)]) {
      const value = node[key];
      if (typeof value === "string" || typeof value === "number") css[cssNames[key] ?? key] = value;
    }
    if (node.rotation && node.rotation !== "0deg") css.rotate = node.rotation;
    if (node.borderRadius || node.cornerRadius) css["border-radius"] = node.borderRadius ?? node.cornerRadius;
    if (fill) css.background = "center / cover no-repeat url(" + fill + ")";
    else if (typeof node.fill === "string") css.background = node.fill;
    if (node.width === "1fr") {
      if (direction === "horizontal") css.flex = "1 1 0";
      else css.width = "100%";
    } else if (node.width !== "auto") {
      css.width = node.width;
    }
    if (node.height === "1fr") {
      if (direction === "vertical") css.flex = "1 1 0";
      else css["align-self"] = "stretch";
    } else if (node.height !== "auto") {
      css.height = node.height;
    }
    if (name === "Backdrop" || name === "Shade") {
      delete css.width;
      delete css.height;
    }
    if (node.layout === "stack") {
      css.display = "flex";
      css["flex-direction"] = node.stackDirection === "horizontal" ? "row" : "column";
      css["align-items"] = positions[node.stackAlignment] ?? node.stackAlignment;
      css["justify-content"] = positions[node.stackDistribution] ?? node.stackDistribution;
    }
    const href = url(node.link?.collectionItem ? "/case-studies/" + node.link.collectionItem : node.link?.href);
    const element = href ? "a" : rich ? "p" : "div";
    const style = Object.entries(css)
      .filter(([, value]) => typeof value === "number" || (typeof value === "string" && !/[;<>]/.test(value)))
      .map(([key, value]) => key + ":" + value).join(";");
    const label = name || node.id;
    return "<" + element + ' data-work-layer="' + escape(label) + '" style="' + escape(style) + '"' +
      (href ? ' href="' + escape(href) + '"' + (node.link.openInNewTab ? ' target="_blank" rel="noopener"' : "") : "") + ">" +
      (rich ? escape(node.copy).replaceAll("\n", "<br>") : (node.children ?? []).map(child => layer(child, node.stackDirection)).join("")) +
      "</" + element + ">";
  }
  return '<div class="swyftflo"><h1 class="visually-hidden">Swyftflo</h1>' +
    tree.children.map(node => layer(node, "vertical")).join("") + "</div>";
}

export function renderAlras(controls, overview, { asset, escape, paragraphs, specs }) {
  function localize(value) {
    if (Array.isArray(value)) return value.map(item => localize(item.value ?? item));
    if (typeof value === "string") return asset(value) ?? value;
    return value;
  }
  const translated = Object.fromEntries(Object.entries(controls).map(([name, props]) => [
    name, Object.fromEntries(Object.entries(props).map(([key, value]) => [key, localize(value)])),
  ]));
  const labels = ["Client", "Industry", "Services", "Timeline"];
  const values = Object.fromEntries(labels.map(label => {
    const index = overview.findIndex(item => item.text.trim().replace(/:$/, "").toLowerCase() === label.toLowerCase());
    return [label, index >= 0 ? overview[index + 1]?.text : ""];
  }));
  const details = overview.filter((item, index) => {
    const isLabel = label => labels.some(value => value.toLowerCase() === label?.trim().replace(/:$/, "").toLowerCase());
    return !isLabel(item.text) && !isLabel(overview[index - 1]?.text);
  });
  const sections = Object.keys(translated).map((name, i) => {
    const layout = '<section data-alras-section="' + escape(name) + '"></section>';
    return i === 0 ? layout + '<section class="project-overview"><div class="project-shell project-columns">' +
      specs(values) + '<div class="project-copy">' + paragraphs(details) + '</div></div></section>' : layout;
  });
  return '<div class="alras"><h1 class="visually-hidden">Alras</h1>' + sections.join("") + '</div>' +
    '<script id="alras-controls" type="application/json">' + JSON.stringify(translated).replaceAll("<", "\\u003c") + '</script>' +
    '<script type="module" src="/alras.js"></script>';
}
