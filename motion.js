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

  function updateMotion() {
    const paused = userPaused || reducedMotion.matches;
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

  // All content is visible immediately. Only headings receive an optional one-time entrance.
  const headingObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (!reducedMotion.matches)
          entry.target.animate(
            [
              { opacity: 0.65, transform: "translateX(-8px)" },
              { opacity: 1, transform: "translateX(0)" },
            ],
            { duration: 500, easing: "cubic-bezier(.22,1,.36,1)" },
          );
        headingObserver.unobserve(entry.target);
      }),
    { threshold: 0.3 },
  );
  document
    .querySelectorAll(".section-heading")
    .forEach((heading) => headingObserver.observe(heading));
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
    artObserver.disconnect();
    observed.disconnect();
    homeObserver.disconnect();
    headingObserver.disconnect();
    progressResize.disconnect();
  });
  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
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
