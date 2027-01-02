"use strict";
(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const art = document.querySelector(".hero-art");
  const detailMode = document.body.classList.contains("detail-mode");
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
  if (!detailMode) homeObserver.observe(document.getElementById("home"));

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
  function observeMotion(root = detailMode ? document.querySelector(".case-page") : document) {
    root
      .querySelectorAll(
        ".section-heading,.paper,.achievement-grid,.timeline-entry,.resume-layout,.project",
      )
      .forEach((element) => {
        if (!element.dataset.motionSeen) headingObserver.observe(element);
      });
  }
  observeMotion();
  // Keep a generous buffer ahead of the user. Restore the document start time
  // so offscreen loops return at the exact phase they would have reached.
  const phone = matchMedia("(max-width: 800px)");
  const sleeping = new Map();
  function wake(element) {
    const loops = sleeping.get(element);
    if (!loops) return;
    for (const [animation, startTime] of loops) {
      if (animation.playState === "paused") animation.startTime = startTime;
    }
    sleeping.delete(element);
  }
  const loopObserver = new IntersectionObserver(entries => {
    if (!phone.matches || reducedMotion.matches) return;
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        wake(target);
        continue;
      }
      if (sleeping.has(target)) continue;
      const loops = [];
      for (const animation of target.getAnimations({ subtree: true })) {
        if (animation.timeline !== document.timeline ||
            animation.startTime == null || animation.playState !== "running" ||
            !["float", "glow"].includes(animation.animationName)) continue;
        loops.push([animation, animation.startTime]);
        animation.pause();
      }
      if (loops.length) sleeping.set(target, loops);
    }
  }, { rootMargin: "100% 0px" });
  function syncLoops() {
    loopObserver.disconnect();
    sleeping.forEach((_, target) => wake(target));
    if (!phone.matches || reducedMotion.matches || !Element.prototype.getAnimations) return;
    const scope = detailMode ? document.querySelector(".case-page") : document;
    scope.querySelectorAll("#hero-title, .stack, .section-heading .eyebrow")
      .forEach(target => loopObserver.observe(target));
  }
  phone.addEventListener("change", syncLoops);
  reducedMotion.addEventListener("change", syncLoops);
  // Wait for CSS animation start times before the initial visibility check.
  requestAnimationFrame(() => requestAnimationFrame(syncLoops));

  // Native scroll timelines avoid a main-thread style write on every scroll frame.
  const nativeProgress = typeof ScrollTimeline === "function";
  if (nativeProgress) {
    progress.animate([{transform: "scaleX(0)"}, {transform: "scaleX(1)"}], {
      timeline: new ScrollTimeline({source: document.scrollingElement, axis: "y"}),
      fill: "both",
    });
  }
  function updateProgress() {
    scrollFrame = 0;
    progress.style.transform = `scaleX(${pageLength > 0 ? Math.min(1, scrollY / pageLength) : 0})`;
  }
  const progressResize = nativeProgress ? null : new ResizeObserver(() => {
    pageLength = document.documentElement.scrollHeight - innerHeight;
    updateProgress();
  });
  if (progressResize) {
    const scheduleProgress = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateProgress);
    };
    addEventListener("scroll", scheduleProgress, {passive:true});
    addEventListener("resize", scheduleProgress, {passive:true});
    progressResize.observe(document.documentElement);
  }
  addEventListener("pagehide", () => {
    cancelAnimationFrame(scrollFrame);
    resetTilt();
    for (const animation of activeAnimations) animation.cancel();
    artObserver.disconnect();
    observed.disconnect();
    homeObserver.disconnect();
    headingObserver.disconnect();
    loopObserver.disconnect();
    progressResize?.disconnect();
  });
  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    observeMotion();
    artObserver.observe(art);
    if (!detailMode) homeObserver.observe(document.getElementById("home"));
    sectionLinks.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observed.observe(section);
    });
    syncLoops();
    progressResize?.observe(document.documentElement);
    updateMotion();
  });
})();
