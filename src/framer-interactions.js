export function createFramerInteractions(root) {
  const desktopOptions = [
    ["What we do trigger", "services", "What we do"],
    ["Industries trigger", "industries", "Industries"],
  ];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const reelSelector = "[data-playing][data-timeline]";
  let navigation;
  let dismissTimer;
  let reel;
  let reelMode;
  let touchCard;

  function prepareTrigger(node, controls, key, name) {
    if (!node) return;
    node.dataset.menuTrigger = key;
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.setAttribute("aria-label", name);
    node.setAttribute("aria-expanded", "false");
    node.setAttribute("aria-controls", controls);
    if (key !== "mobile") node.setAttribute("aria-haspopup", "dialog");
  }

  function mount() {
    for (const [layer, key, name] of desktopOptions) {
      for (const wrapper of root.querySelectorAll('nav [data-framer-name="' + layer + '"]')) {
        wrapper.removeAttribute("tabindex");
        prepareTrigger(wrapper.querySelector("a"), "site-menu-" + key, key, name);
      }
    }
    prepareTrigger(root.querySelector('nav [data-framer-name="Mobile Dots"] > [tabindex]'), "site-menu-mobile", "mobile", "Open menu");
    for (const card of root.querySelectorAll(reelSelector)) {
      if (card.querySelector("video")) card.setAttribute("aria-keyshortcuts", "Space");
    }
  }

  function closeNavigation(restoreFocus = false) {
    clearTimeout(dismissTimer);
    if (!navigation) return;
    const { key, trigger, panel, closedNav } = navigation;
    navigation = undefined;
    if (key === "mobile") {
      panel.replaceWith(closedNav);
    } else {
      panel.inert = true;
      panel.removeAttribute("id");
      panel.classList.add("site-menu-leaving");
      window.setTimeout(() => panel.remove(), reducedMotion.matches ? 0 : 130);
    }
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function positionNavigation() {
    if (!navigation || navigation.key === "mobile") return;
    const nav = navigation.trigger.closest("nav");
    const bottom = nav?.getBoundingClientRect().bottom;
    if (!bottom) return;
    if (bottom < 0) {
      closeNavigation();
      return;
    }
    navigation.panel.style.setProperty("--site-menu-top", Math.round(bottom + 10) + "px");
  }

  function showNavigation(trigger, openedBy) {
    const key = trigger.dataset.menuTrigger;
    if (navigation?.trigger === trigger) {
      if (openedBy === "hover") return;
      if (navigation.openedBy === "hover") {
        navigation.openedBy = openedBy;
        return;
      }
      closeNavigation(true);
      return;
    }
    const template = document.getElementById("framer-menu-" + key);
    if (!template) return;
    closeNavigation();
    const content = template.content.cloneNode(true);
    if (location.pathname !== "/") {
      for (const link of content.querySelectorAll('a[href^="#"]')) {
        link.setAttribute("href", "/" + link.getAttribute("href"));
      }
    }
    if (key === "mobile") {
      const closedNav = trigger.closest("nav");
      const panel = content.querySelector("nav");
      panel.id = "site-menu-mobile";
      panel.dataset.siteMenuPanel = key;
      panel.classList.add("site-mobile-open");
      const close = panel.querySelector('[data-framer-name="X"]');
      close.setAttribute("role", "button");
      close.setAttribute("aria-label", "Close menu");
      close.setAttribute("aria-expanded", "true");
      close.setAttribute("aria-controls", panel.id);
      closedNav.replaceWith(panel);
      navigation = { key, trigger, panel, closedNav, openedBy };
      if (openedBy === "keyboard") close.focus();
    } else {
      const panel = content.querySelector("#overlay").firstElementChild;
      panel.id = "site-menu-" + key;
      panel.dataset.siteMenuPanel = key;
      panel.classList.add("site-menu-portal");
      const dialog = panel.querySelector('[role="dialog"]');
      dialog.setAttribute("aria-label", trigger.getAttribute("aria-label"));
      const sharedNavPortal = root.querySelector("[data-nav-portal]");
      (sharedNavPortal ?? root.querySelector("main > div")).append(panel);
      navigation = { key, trigger, panel, openedBy };
      positionNavigation();
      if (openedBy === "keyboard") panel.querySelector("a")?.focus();
    }
    trigger.setAttribute("aria-expanded", "true");
  }

  function timeLabel(seconds) {
    const elapsed = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0");
  }

  function updateReel(card, video) {
    const fraction = video.duration > 0 ? Math.min(1, video.currentTime / video.duration) : 0;
    const bar = card.querySelector(".vc-bar i, .vc-cuts i");
    if (bar) bar.style.transform = "scaleX(" + fraction + ")";
    const time = card.querySelector(".vc-scrub .vc-fb-meta");
    if (time) time.textContent = timeLabel(video.currentTime) + " / " + timeLabel(video.duration);
  }

  function stopReel() {
    if (!reel) return;
    const card = reel;
    reel = undefined;
    reelMode = undefined;
    const video = card.querySelector("video");
    video.pause();
    if (video.readyState > 0) video.currentTime = 0;
    card.dataset.playing = "false";
    updateReel(card, video);
  }

  function playReel(card, mode) {
    const video = card.querySelector("video");
    if (!video) return;
    if (reel === card) {
      if (mode !== "hover" && reelMode !== "hover") stopReel();
      else if (mode !== "hover") reelMode = mode;
      return;
    }
    stopReel();
    reel = card;
    reelMode = mode;
    video.muted = true;
    video.playsInline = true;
    video.play().catch(() => {
      if (reel === card && video.paused) stopReel();
    });
  }

  function mediaEvent(event) {
    if (event.target.tagName !== "VIDEO") return;
    const card = event.target.closest(reelSelector);
    if (!card) return;
    if (event.type === "playing" || event.type === "pause" || event.type === "ended") {
      card.dataset.playing = String(reel === card && !event.target.paused && !event.target.ended);
    }
    updateReel(card, event.target);
  }

  for (const name of ["playing", "pause", "ended", "loadedmetadata", "timeupdate"]) {
    root.addEventListener(name, mediaEvent, true);
  }

  root.addEventListener("pointerdown", event => {
    touchCard = event.pointerType === "touch" ? event.target.closest(reelSelector) : null;
  });

  root.addEventListener("pointerover", event => {
    if (event.pointerType !== "mouse") return;
    const trigger = event.target.closest('[data-menu-trigger]:not([data-menu-trigger="mobile"])');
    if (trigger || event.target.closest(".site-menu-portal")) {
      clearTimeout(dismissTimer);
      if (trigger) showNavigation(trigger, "hover");
    }
    const card = event.target.closest(reelSelector);
    if (card && !reducedMotion.matches && !card.contains(event.relatedTarget)) playReel(card, "hover");
  });

  root.addEventListener("pointerout", event => {
    if (event.pointerType !== "mouse") return;
    if (navigation?.openedBy === "hover") {
      const { trigger, panel } = navigation;
      const from = trigger.contains(event.target) || panel.contains(event.target);
      const to = trigger.contains(event.relatedTarget) || panel.contains(event.relatedTarget);
      if (from && !to) {
        clearTimeout(dismissTimer);
        dismissTimer = window.setTimeout(closeNavigation, 175);
      }
    }
    const card = event.target.closest(reelSelector);
    if (card && card === reel && reelMode === "hover" && !card.contains(event.relatedTarget)) stopReel();
  });

  root.addEventListener("click", event => {
    const trigger = event.target.closest("[data-menu-trigger]");
    if (trigger) {
      event.preventDefault();
      clearTimeout(dismissTimer);
      showNavigation(trigger, event.detail === 0 ? "keyboard" : "click");
      return;
    }
    if (event.target.closest('[data-site-menu-panel="mobile"] [data-framer-name="X"]')) {
      closeNavigation(true);
      return;
    }
    const link = event.target.closest("[data-site-menu-panel] a");
    if (link && link.getAttribute("href")) {
      closeNavigation();
      return;
    }
    const card = event.target.closest(reelSelector);
    if (card && (card === touchCard || event.target.closest(".vc-play"))) {
      event.preventDefault();
      touchCard = null;
      playReel(card, "manual");
      return;
    }
  });

  root.addEventListener("keydown", event => {
    const target = event.target;
    if (event.key === "Escape") {
      if (navigation) closeNavigation(true);
      else stopReel();
      return;
    }
    if (event.key === " " && target.matches(reelSelector)) {
      event.preventDefault();
      playReel(target, "manual");
      return;
    }
    if (["Enter", " "].includes(event.key) &&
        target.matches('[data-menu-trigger], [data-site-menu-panel="mobile"] [data-framer-name="X"]')) {
      event.preventDefault();
      target.click();
    }
  });

  document.addEventListener("pointerdown", event => {
    if (navigation && !navigation.panel.contains(event.target) &&
        !event.target.closest("[data-menu-trigger]")) closeNavigation();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopReel();
  });
  window.addEventListener("resize", positionNavigation, { passive: true });
  window.addEventListener("scroll", positionNavigation, { passive: true });

  return { mount, closeNavigation, reset() {
    closeNavigation();
    stopReel();
    touchCard = null;
  } };
}
