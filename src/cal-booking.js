const origin = "https://app.cal.com";
let embedScript;
let instance = 0;

function loadEmbed() {
  if (embedScript) return embedScript;
  embedScript = new Promise((resolve, reject) => {
    if (!window.Cal) {
      const queue = (action, ...args) => {
        const namespace = args[0];
        if (action === "init" && typeof namespace === "string") {
          const api = queue.ns[namespace] ?? ((...instruction) => api.q.push(instruction));
          api.q ??= [];
          queue.ns[namespace] = api;
          api(action, ...args);
          queue.q.push(["initNamespace", namespace]);
        } else {
          queue.q.push([action, ...args]);
        }
      };
      queue.q = [];
      queue.ns = {};
      queue.loaded = true;
      window.Cal = queue;
    }
    const script = document.createElement("script");
    script.src = origin + "/embed/embed.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return embedScript;
}

export function setupCalBooking(section, signal) {
  const calendar = section.querySelector("[data-growth-calendar]");
  if (!calendar) return;
  const card = calendar.closest('[data-framer-name="Calendar card"]');
  const support = document.createElement("div");
  support.className = "growth-calendar-support";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const fallback = document.createElement("a");
  fallback.className = "growth-calendar-fallback";
  fallback.href = calendar.dataset.growthCalendar;
  fallback.target = "_blank";
  fallback.rel = "noopener";
  fallback.textContent = "Open booking calendar on Cal.com";
  support.append(status, fallback);
  card.before(support);

  const namespace = "fanitylabs-growth-" + ++instance;
  calendar.id = namespace;
  let timer;
  function settle(state) {
    clearTimeout(timer);
    if (signal.aborted || section.dataset.bookingState !== "loading") return;
    section.dataset.bookingState = state;
    if (state === "ready") {
      calendar.querySelector("iframe")?.setAttribute("title", "Book your FanityLabs growth call");
      status.textContent = "";
    } else {
      card.hidden = true;
      calendar.replaceChildren();
      status.textContent = "The embedded calendar is unavailable.";
    }
  }
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });

  function start() {
    if (section.dataset.bookingState) return;
    section.dataset.bookingState = "loading";
    status.textContent = "Loading booking calendar…";
    timer = setTimeout(() => settle("unavailable"), 15000);
    try {
      void loadEmbed().catch(() => settle("unavailable"));
      window.Cal("init", namespace, { origin });
      const embed = window.Cal.ns[namespace];
      embed("on", { action: "linkReady", callback: () => settle("ready") });
      embed("on", { action: "linkFailed", callback: () => settle("unavailable") });
      embed("inline", {
        elementOrSelector: "#" + namespace,
        calLink: new URL(fallback.href).pathname.slice(1),
        config: { layout: "month_view", theme: "dark" },
      });
    } catch {
      settle("unavailable");
    }
  }

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      start();
    }
  }, { rootMargin: "320px 0px" });
  observer.observe(card);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
