import { createFramerInteractions } from "./framer-interactions.js";
import { mountFramerPageMotion } from "./framer-page-motion.js";

const breakpoints = [
  ["desktop", matchMedia("(min-width: 1440px)")],
  ["laptop", matchMedia("(min-width: 1024px)")],
  ["tablet", matchMedia("(min-width: 810px)")],
  ["phone", matchMedia("(max-width: 809.98px)")],
];

const capturedRoot = document.querySelector("#framer-home");
const root = capturedRoot ?? document.body;
const interactions = createFramerInteractions(root);
let active;
let drawerTrigger;
let resetMotion;

function portal() {
  return root.querySelector("[data-nav-portal]") ?? root.querySelector("main > div");
}

function closeDrawer() {
  if (!drawerTrigger) return;
  root.querySelector("#overlay")?.remove();
  document.body.style.overflow = "";
  (drawerTrigger.isConnected ? drawerTrigger : root.querySelector('[data-menu-trigger="mobile"]'))?.focus();
  drawerTrigger = undefined;
}

function mount() {
  const key = breakpoints.find(([, query]) => query.matches)?.[0] ?? "phone";
  if (key === active) return;
  closeDrawer();
  interactions.reset();
  resetMotion?.();
  active = key;
  if (capturedRoot) {
    const template = document.querySelector("#framer-" + key);
    capturedRoot.replaceChildren(template.content.cloneNode(true));
  } else {
    const chrome = document.querySelector("#framer-chrome-" + key).content.cloneNode(true);
    root.querySelector("#shared-site-header").replaceChildren(chrome.querySelector("[data-reference-nav]"));
    const footer = chrome.querySelector("footer");
    footer.id = "site-footer";
    root.querySelector("#shared-site-footer").replaceChildren(footer, ...chrome.querySelectorAll("#svg-templates"));
  }
  interactions.mount();
  resetMotion = mountFramerPageMotion(root);
  if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

root.addEventListener("click", event => {
  const trigger = event.target.closest('[aria-label="Contact Form"], [data-framer-name="Contact Form"]');
  if (trigger && !drawerTrigger) {
    event.preventDefault();
    interactions.closeNavigation();
    root.querySelector("#overlay")?.remove();
    portal().append(document.querySelector("#framer-drawer").content.cloneNode(true));
    document.body.style.overflow = "hidden";
    drawerTrigger = trigger;
    const drawer = root.querySelector('#overlay > [data-framer-name="Contact Drawer"]');
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Book a growth call");
    const close = drawer.querySelector('[aria-label="Close"]');
    close.setAttribute("role", "button");
    close.focus();
    return;
  }
  if (event.target.closest('#overlay [aria-label="Close"], #overlay [data-framer-name="Blur BG"]')) {
    closeDrawer();
  }
});

root.addEventListener("keydown", event => {
  if (event.key === "Escape" && drawerTrigger) {
    closeDrawer();
    return;
  }
  if (["Enter", " "].includes(event.key) &&
      event.target.matches('[aria-label="Contact Form"], [aria-label="Close"]')) {
    event.preventDefault();
    event.target.click();
  }
});

root.addEventListener("submit", event => {
  if (!event.target.closest("#overlay")) return;
  event.preventDefault();
  let status = event.target.querySelector(".migration-form-status");
  if (!status) {
    status = document.createElement("p");
    status.className = "migration-form-status";
    status.setAttribute("role", "status");
    const scheduler = document.createElement("a");
    scheduler.href = "https://cal.com/fanitylabs/30min";
    scheduler.textContent = "Book a call directly";
    status.append("This preview cannot send inquiries. ", scheduler, ".");
    event.target.append(status);
  }
  status.scrollIntoView({ block: "nearest" });
});

for (const [, query] of breakpoints) query.addEventListener("change", mount);
mount();
