import { setupCalBooking } from "./cal-booking.js";

const clamp = value => Math.max(0, Math.min(1, value));

function imageSignature(item) {
  return [...item.querySelectorAll("img")].map(image => image.getAttribute("src")).join("|");
}

function configureTicker(ticker) {
  for (const [index, rail] of [...ticker.querySelectorAll("ul")].entries()) {
    if (rail.children.length < 3 || rail.offsetWidth === 0) continue;
    const first = rail.firstElementChild;
    const signature = imageSignature(first);
    const repeated = [...rail.children].slice(1).find(item => imageSignature(item) === signature);
    if (!signature || !repeated) continue;
    const distance = Math.abs(repeated.offsetLeft - first.offsetLeft);
    if (!distance) continue;
    rail.dataset.tickerDirection = index % 2 === 0 ? "left" : "right";
    rail.style.setProperty("--ticker-distance", distance + "px");
    rail.style.setProperty("--ticker-duration", distance / (index % 2 === 0 ? 58 : 48) + "s");
  }
}

function setupBooking(root, reducedMotion, signal) {
  const section = root.querySelector("#growth-call");
  if (!section) return null;
  setupCalBooking(section, signal);

  const source = section.querySelector(".framer-uwsqxh-container > div");
  if (!source) return null;
  const title = document.createElement("h2");
  title.className = "growth-call-title";
  title.setAttribute("aria-label", "Start now. Book your Growth Call.");
  const text = document.createElement("span");
  text.setAttribute("aria-hidden", "true");
  const cursor = document.createElement("span");
  cursor.className = "growth-call-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "|";
  title.append(text, cursor);
  source.replaceChildren(title);
  const phrase = "Start now. Book your Growth Call.";
  if (reducedMotion) text.textContent = phrase;
  return {
    section,
    start() {
      if (reducedMotion || section.hasAttribute("data-booking-started")) return;
      section.dataset.bookingStarted = "";
      let count = 0;
      const timer = window.setInterval(() => {
        text.textContent = phrase.slice(0, ++count);
        if (count >= phrase.length) window.clearInterval(timer);
      }, 35);
      signal.addEventListener("abort", () => window.clearInterval(timer), { once: true });
    },
  };
}

function setupTeam(root, reducedMotion, signal) {
  const entrance = root.querySelector("#about [data-team-entrance]");
  if (!entrance) return;
  const portraits = entrance.querySelector('[data-framer-name="Variant 1"]');
  if (portraits) {
    const images = [...portraits.querySelectorAll(':scope > [data-framer-name^="Image -"]')];
    const labels = [...portraits.querySelectorAll(':scope > [data-framer-name^="Name -"]')]
      .sort((first, second) => first.offsetLeft - second.offsetLeft);
    const restPositions = images.map(image => image.offsetLeft);
    images.forEach((image, index) => {
      image.style.setProperty("--team-rest-left", restPositions[index] + "px");
      image.style.setProperty("--team-index", index);
      labels[index]?.style.setProperty("--team-index", index);
    });
    portraits.dataset.teamPortraits = "";
    portraits.tabIndex = 0;
    portraits.setAttribute("role", "group");
    portraits.setAttribute("aria-label", "FanityLabs team");
  }
  if (reducedMotion) return;
  entrance.dataset.teamPending = "";
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.intersectionRatio >= 0.2)) return;
    observer.disconnect();
    delete entrance.dataset.teamPending;
    entrance.dataset.teamVisible = "";
  }, { threshold: 0.2 });
  observer.observe(entrance);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}

function setupCareerFilters(root, signal) {
  const form = root.querySelector('form[role="search"]:has([aria-label="Search roles"])');
  const cards = [...root.querySelectorAll("[data-job-category]")];
  if (!form || !cards.length) return;
  const input = form.querySelector("input");
  const tabs = [...root.querySelectorAll('[role="tablist"] [role="tab"]')];
  let selected = tabs.find(tab => tab.getAttribute("aria-selected") === "true");
  const firstInactive = tabs.find(tab => tab !== selected);
  const inactiveColors = [firstInactive?.style.backgroundColor, firstInactive?.style.color];
  const activeColors = [selected?.style.backgroundColor, selected?.style.color];
  const update = () => {
    const category = selected?.textContent.trim();
    const query = input.value.trim().toLowerCase();
    for (const card of cards) {
      const matchesCategory = !category || category === "All roles" || category === card.dataset.jobCategory;
      const matchesQuery = card.textContent.toLowerCase().includes(query);
      card.hidden = !matchesCategory || !matchesQuery;
    }
  };
  function select(tab) {
    selected = tab;
    for (const item of tabs) {
      const chosen = item === selected;
      item.tabIndex = chosen ? 0 : -1;
      item.setAttribute("aria-selected", String(chosen));
      [item.style.backgroundColor, item.style.color] = chosen ? activeColors : inactiveColors;
    }
    update();
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("click", () => select(tab), { signal });
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    }, { signal });
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    update();
  }, { signal });
  input.addEventListener("input", update, { signal });
}

export function mountFramerPageMotion(root) {
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tickers = [...root.querySelectorAll("[data-product-carousel]")];
  const words = [...root.querySelectorAll("[data-scroll-copy]")].map(text => ({
    text,
    spans: [...text.querySelectorAll(':scope > span > span[style*="color"]')],
  }));
  const booking = setupBooking(root, reduced, signal);
  setupTeam(root, reduced, signal);
  setupCareerFilters(root, signal);
  const entrances = root.querySelectorAll("[data-framer-entry]");
  const observer = new IntersectionObserver(entries => {
    for (const item of entries) {
      const target = item.target;
      if (target.hasAttribute("data-product-carousel")) {
        target.toggleAttribute("data-carousel-visible", item.isIntersecting);
      }
      if (!item.isIntersecting) continue;
      if (target.hasAttribute("data-framer-entry")) target.dataset.entryVisible = "";
      if (target === booking?.section) booking.start();
      if (!target.hasAttribute("data-product-carousel")) observer.unobserve(target);
    }
  }, { threshold: 0.06 });
  for (const node of entrances) {
    if (reduced) node.dataset.entryVisible = "";
    else observer.observe(node);
  }

  for (const ticker of tickers) {
    ticker.dataset.entryVisible = "";
    configureTicker(ticker);
    observer.observe(ticker);
  }
  if (booking) observer.observe(booking.section);
  const resize = new ResizeObserver(() => tickers.forEach(configureTicker));
  for (const ticker of tickers) resize.observe(ticker);

  let frame;
  function updateWords() {
    frame = undefined;
    const height = window.innerHeight;
    for (const { text, spans } of words) {
      const rect = text.getBoundingClientRect();
      const step = clamp((height * 0.88 - rect.top) / (height * 0.46 + rect.height / 2));
      for (const [i, word] of spans.entries()) {
        const progress = reduced ? 1 : clamp(step * (spans.length + 3) - i);
        word.style.color = "rgba(255,255,255," + (0.22 + 0.78 * progress) + ")";
      }
    }
  }
  function queueWords() {
    if (frame === undefined) frame = requestAnimationFrame(updateWords);
  }

  if (words.length) {
    updateWords();
    window.addEventListener("scroll", queueWords, { passive: true, signal });
    window.addEventListener("resize", queueWords, { passive: true, signal });
  }

  return () => {
    controller.abort();
    observer.disconnect();
    resize.disconnect();
    if (frame !== undefined) cancelAnimationFrame(frame);
  };
}
