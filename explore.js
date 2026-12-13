"use strict";
(() => {
  const art = document.querySelector(".hero-art");
  const svg = art.querySelector("#model-art");
  const stages = [...svg.querySelectorAll(".flow-labels text")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function animate(el, frames, delay = 0) {
    if (reduce.matches || !el.animate || art.dataset.motion === "paused") return;
    el.animate(frames, { duration: 520, easing: "cubic-bezier(.2,.75,.25,1)", delay });
  }

  function trace(selector) {
    art.querySelectorAll(selector).forEach((wire, i) => {
      const length = wire.getTotalLength();
      animate(wire, [
        {strokeDasharray: String(length), strokeDashoffset: length, stroke: "#92e8da"},
        {strokeDasharray: String(length), strokeDashoffset: 0, stroke: "#94b6ff"}
      ], i * 45);
    });
  }
  const targets = [".teacher-node", ".bank-node", ".adapter-node"];
  function inspect(index) {
    const stage = stages[index];
    const reset = stage.getAttribute("aria-pressed") === "true";
    art.dataset.stage = reset ? "" : stage.dataset.stage;
    stages.forEach(button => button.setAttribute("aria-pressed", String(button === stage && !reset)));
    if (!reset) trace(index === 0 ? ".teacher-wire" : index === 1 ? ".flow-wire" : ".student-wire");
    if (!reset) art.querySelectorAll(targets[index]).forEach((node, i) =>
      animate(node, [{strokeWidth: 1}, {strokeWidth: 4}, {strokeWidth: 2}], i * 50));
  }
  // Use the existing labels as controls. Keep the diagram's accessible description.
  svg.setAttribute("role", "group");
  stages.forEach((label, i) => {
    label.dataset.stage = ["teacher", "bank", "student"][i];
    label.setAttribute("role", "button");
    label.setAttribute("tabindex", "0");
    label.setAttribute("aria-pressed", "false");
    label.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        inspect(i);
      }
    });
  });
  svg.addEventListener("click", event => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const x = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x;
    inspect(x < 170 ? 0 : x < 410 ? 1 : 2);
  });

  // Reuse original header text as labels when the table stacks on phones.
  function syncLabels() {
    const table = document.querySelector(".result-table");
    table.querySelectorAll("td").forEach(cell => {
      cell.dataset.label = table.tHead.rows[0].cells[cell.cellIndex].textContent;
    });
  }
  syncLabels();
  document.addEventListener("portfolio:language", syncLabels);
  document.querySelectorAll("details").forEach(detail => {
    detail.addEventListener("toggle", () => {
      if (detail.open && detail.children[1])
        animate(detail.children[1], [{opacity:.4, transform:"translateY(6px)"}, {opacity:1, transform:"none"}]);
    });
  });
})();
