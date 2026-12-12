"use strict";
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const art = document.querySelector(".hero-art");
  const motion = document.getElementById("motion");
  const navigation = document.getElementById("primary-navigation");
  const menu = document.getElementById("menu-toggle");
  const progress = document.querySelector(".reading-progress span");
  let userPaused = reducedMotion.matches;
  let artVisible = true;
  let scrollFrame = 0;
  let pageLength = 0;
  const en = () => document.documentElement.lang === "en";

  const activeAnimations = new Set();
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  let tiltFrame = 0;
  let artBounds = null;
  let pointerPosition = null;
  function playMotion(element, frames, options = {}) {
    if (!element || reducedMotion.matches || document.hidden) return;
    const animation = element.animate(frames, {
      duration: 720,
      easing: "cubic-bezier(.16,1,.3,1)",
      ...options,
    });
    activeAnimations.add(animation);
    const release = () => activeAnimations.delete(animation);
    animation.addEventListener("finish", release, { once: true });
    animation.addEventListener("cancel", release, { once: true });
  }
  function resetTilt() {
    cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    art.style.setProperty("--tilt-x", "0deg");
    art.style.setProperty("--tilt-y", "0deg");
  }
  art.addEventListener("pointerenter", () => {
    if (finePointer.matches) artBounds = art.getBoundingClientRect();
  });
  art.addEventListener(
    "pointermove",
    (event) => {
      if (
        !finePointer.matches ||
        reducedMotion.matches ||
        userPaused ||
        !artBounds
      )
        return;
      pointerPosition = { x: event.clientX, y: event.clientY };
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        const x = Math.max(
          -1,
          Math.min(
            1,
            ((pointerPosition.x - artBounds.left) / artBounds.width) * 2 - 1,
          ),
        );
        const y = Math.max(
          -1,
          Math.min(
            1,
            ((pointerPosition.y - artBounds.top) / artBounds.height) * 2 - 1,
          ),
        );
        art.style.setProperty("--tilt-x", `${x * 1.8}deg`);
        art.style.setProperty("--tilt-y", `${-y * 1.4}deg`);
      });
    },
    { passive: true },
  );
  art.addEventListener("pointerleave", resetTilt);
  addEventListener(
    "resize",
    () => {
      artBounds = null;
      resetTilt();
    },
    { passive: true },
  );

  function updateMotion() {
    const paused = userPaused || reducedMotion.matches;
    if (paused || document.hidden || !artVisible) resetTilt();
    if (reducedMotion.matches || document.hidden)
      for (const animation of activeAnimations) animation.cancel();
    art.dataset.motion = paused
      ? "paused"
      : document.hidden || !artVisible
        ? "offscreen"
        : "running";
    motion.setAttribute("aria-pressed", String(paused));
    motion.setAttribute(
      "aria-label",
      paused
        ? en()
          ? "Play artwork animation"
          : "播放架構動畫"
        : en()
          ? "Pause artwork animation"
          : "暫停架構動畫",
    );
    motion.textContent = paused ? "▷" : "Ⅱ";
  }
  motion.addEventListener("click", () => {
    userPaused = !userPaused;
    updateMotion();
  });
  reducedMotion.addEventListener("change", () => {
    userPaused = reducedMotion.matches;
    updateMotion();
  });
  document.addEventListener("visibilitychange", updateMotion);
  document.addEventListener("portfolio:language", updateMotion);
  const artObserver = new IntersectionObserver((entries) => {
    artVisible = entries[0].isIntersecting;
    updateMotion();
  });
  artObserver.observe(art);
  updateMotion();

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute(
      "aria-label",
      open
        ? en()
          ? "Close navigation"
          : "關閉導覽"
        : en()
          ? "Open navigation"
          : "開啟導覽",
    );
    navigation.classList.toggle("is-open", open);
  }
  menu.addEventListener("click", () =>
    setMenu(menu.getAttribute("aria-expanded") !== "true"),
  );
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menu.getAttribute("aria-expanded") === "true"
    ) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".header")) setMenu(false);
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    setMenu(false);
    const id = link.getAttribute("href").slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (target.matches("details")) target.open = true;
    for (let node = target.parentElement; node; node = node.parentElement)
      if (node.matches("details")) node.open = true;
  });
  function openDeepLink() {
    const target = document.getElementById(
      decodeURIComponent(location.hash.slice(1)),
    );
    if (!target) return;
    if (target.matches("details")) target.open = true;
    for (let node = target.parentElement; node; node = node.parentElement)
      if (node.matches("details")) node.open = true;
  }
  addEventListener("hashchange", openDeepLink);
  openDeepLink();
  document.addEventListener("portfolio:language", () => setMenu(false));
  matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });

  const sectionLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  const observed = new IntersectionObserver(
    (entries) => {
      const active = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!active) return;
      sectionLinks.forEach((link) => {
        if (link.getAttribute("href") === "#" + active.target.id)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-10% 0px -65% 0px" },
  );
  sectionLinks.forEach((link) => {
    const section = document.getElementById(link.hash.slice(1));
    if (section) observed.observe(section);
  });
  const homeObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting)
      sectionLinks.forEach((link) => link.removeAttribute("aria-current"));
  });
  homeObserver.observe(document.getElementById("home"));

  // Choreography is subtle and never gates content visibility or scroll behavior.
  const headingObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        headingObserver.unobserve(element);
        element.dataset.motionSeen = "true";
        if (element.matches(".paper")) {
          playMotion(
            element.querySelector(".paper-preview"),
            [
              { transform: "translateX(-8px)", opacity: 0.85 },
              { transform: "translateX(0)", opacity: 1 },
            ],
            { duration: 850 },
          );
          playMotion(
            element.querySelector(".paper-copy"),
            [
              { transform: "translateY(10px)", opacity: 0.9 },
              { transform: "translateY(0)", opacity: 1 },
            ],
            { duration: 800, delay: 45 },
          );
          element.querySelectorAll(".paper-metric").forEach((metric, index) =>
            playMotion(
              metric,
              [
                { transform: "translateY(7px)", opacity: 0.8 },
                { transform: "translateY(0)", opacity: 1 },
              ],
              { duration: 750, delay: 90 + index * 65 },
            ),
          );
        } else if (element.matches(".achievement-grid")) {
          element.querySelectorAll("article").forEach((metric, index) =>
            playMotion(
              metric,
              [
                { transform: "translateY(12px)", opacity: 0.85 },
                { transform: "translateY(0)", opacity: 1 },
              ],
              { duration: 850, delay: index * 70 },
            ),
          );
        } else if (element.matches(".section-heading")) {
          Array.from(element.children).forEach((child, index) =>
            playMotion(
              child,
              [
                { transform: "translateY(7px)", opacity: 0.9 },
                { transform: "translateY(0)", opacity: 1 },
              ],
              { duration: 680, delay: index * 60 },
            ),
          );
        } else {
          playMotion(
            element,
            [
              { transform: "translateY(12px)", opacity: 0.88 },
              { transform: "translateY(0)", opacity: 1 },
            ],
            { duration: 850 },
          );
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -20px 0px" },
  );
  function observeMotion(root = document) {
    root
      .querySelectorAll(
        ".section-heading,.paper,.achievement-grid,.demo-image,.timeline-entry,.resume-layout,.project",
      )
      .forEach((element) => {
        if (!element.dataset.motionSeen) headingObserver.observe(element);
      });
  }
  observeMotion();
  const projectObserver = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach((node) => {
        if (node.nodeType === 1) headingObserver.unobserve(node);
      });
      record.addedNodes.forEach((node) => {
        if (node.nodeType === 1 && node.matches(".project"))
          headingObserver.observe(node);
      });
    }
  });
  projectObserver.observe(document.getElementById("project-grid"), {
    childList: true,
  });
  document.addEventListener("portfolio:filter", () =>
    document
      .querySelectorAll(".project:not([hidden])")
      .forEach((project, index) =>
        playMotion(
          project,
          [
            { opacity: 0.82, transform: "translateY(5px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 420, delay: index * 35 },
        ),
      ),
  );
  const heroSequence = [
    ".hero-role",
    ".hero-focus-label",
    "#hero-title",
    ".hero-description",
    ".motto",
    ".hero-buttons",
    ".profile-links",
    ".availability",
  ];
  heroSequence.forEach((selector, index) =>
    playMotion(
      document.querySelector(selector),
      [
        {
          transform: `translateY(${index === 2 ? 12 : 7}px)`,
          opacity: index === 2 ? 1 : 0.9,
        },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: index === 2 ? 900 : 700, delay: Math.min(index * 45, 240) },
    ),
  );
  playMotion(
    art,
    [
      { transform: "translateY(14px) scale(.99)", opacity: 0.9 },
      { transform: "translateY(0) scale(1)", opacity: 1 },
    ],
    { duration: 1100, delay: 90 },
  );
  // Native scrolling, with explicit controls for touch and keyboard users.
  const demoFrame = document.getElementById("demo-preview");
  const demoUp = document.getElementById("demo-up");
  const demoDown = document.getElementById("demo-down");
  let demoDocument = null;
  function syncDemoScroll() {
    const scrolling = demoDocument?.scrollingElement;
    if (!scrolling || !demoUp || !demoDown) return;
    demoUp.disabled = scrolling.scrollTop <= 1;
    demoDown.disabled =
      scrolling.scrollTop >=
      scrolling.scrollHeight - scrolling.clientHeight - 1;
  }
  function attachDemoScroll() {
    if (!demoFrame || !demoUp || !demoDown) return;
    demoDocument?.removeEventListener("scroll", syncDemoScroll);
    demoDocument = demoFrame.contentDocument;
    demoDocument?.addEventListener("scroll", syncDemoScroll, { passive: true });
    syncDemoScroll();
  }
  demoFrame?.addEventListener("load", attachDemoScroll);
  if (demoFrame?.contentDocument?.readyState === "complete") attachDemoScroll();
  for (const [button, direction] of [
    [demoUp, -1],
    [demoDown, 1],
  ])
    button?.addEventListener("click", () => {
      const scrolling = demoDocument?.scrollingElement;
      if (!scrolling) return;
      scrolling.scrollBy({
        top: direction * scrolling.clientHeight * 0.82,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    });
  const demoResize = new ResizeObserver(syncDemoScroll);
  if (demoFrame) demoResize.observe(demoFrame);
  function updateProgress() {
    scrollFrame = 0;
    progress.style.transform = `scaleX(${pageLength > 0 ? Math.min(1, scrollY / pageLength) : 0})`;
  }
  addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
    },
    { passive: true },
  );
  addEventListener(
    "resize",
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
    },
    { passive: true },
  );
  // Geometry is read after layout, instead of forcing it during initial DOM writes.
  const progressResize = new ResizeObserver(() => {
    pageLength = document.documentElement.scrollHeight - innerHeight;
    updateProgress();
  });
  progressResize.observe(document.documentElement);
  addEventListener("pagehide", () => {
    cancelAnimationFrame(scrollFrame);
    resetTilt();
    for (const animation of activeAnimations) animation.cancel();
    projectObserver.disconnect();
    demoResize.disconnect();
    demoDocument?.removeEventListener("scroll", syncDemoScroll);
    artObserver.disconnect();
    observed.disconnect();
    homeObserver.disconnect();
    headingObserver.disconnect();
    progressResize.disconnect();
  });
  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    if (demoFrame) demoResize.observe(demoFrame);
    attachDemoScroll();
    projectObserver.observe(document.getElementById("project-grid"), {
      childList: true,
    });
    observeMotion();
    artObserver.observe(art);
    homeObserver.observe(document.getElementById("home"));
    sectionLinks.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observed.observe(section);
    });
    progressResize.observe(document.documentElement);
    updateMotion();
  });
})();
