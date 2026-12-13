"use strict";
(() => {
  const art = document.querySelector(".hero-art");
  const guide = art.querySelector(".walkthrough");
  const stages = [...guide.querySelectorAll("button")];
  const notes = guide.querySelectorAll("p");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 800px)");
  const english = () => document.documentElement.lang === "en";
  function animate(el, frames, delay = 0) {
    if (reduce.matches || !el.animate || art.dataset.motion === "paused") return;
    el.animate(frames, { duration: 520, easing: "cubic-bezier(.2,.75,.25,1)", delay });
  }

  // Native buttons provide the same step controls for touch and keyboard users.
  guide.hidden = false;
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
    const current = reset ? 0 : index + 1;
    notes.forEach((note, i) => note.hidden = i !== current);
    animate(notes[current], [{opacity: .35, transform: "translateY(4px)"}, {opacity: 1, transform: "none"}]);
    if (!reset) trace(index === 0 ? ".teacher-wire" : index === 1 ? ".flow-wire" : ".student-wire");
    if (!reset) art.querySelectorAll(targets[index]).forEach((node, i) =>
      animate(node, [{strokeWidth: 1}, {strokeWidth: 4}, {strokeWidth: 2}], i * 50));
  }
  stages.forEach((button, i) => button.addEventListener("click", () => inspect(i)));
  art.querySelector("#model-art").addEventListener("click", event => {
    const node = event.target.closest("rect,path,text");
    if (!node || node.closest(".flow-grid")) return;
    const svg = art.querySelector("svg");
    const x = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
    inspect(x < 170 ? 0 : x < 410 ? 1 : 2);
  });

  // Keep a single copy of each PDF preview and its link across breakpoints.
  const previews = [...document.querySelectorAll(".paper-preview,.resume-preview")].map(link => {
    const container = link.parentElement;
    const disclosure = document.createElement("details");
    disclosure.className = "document-preview";
    const label = document.createElement("summary");
    disclosure.append(label);
    return {link, container, disclosure, label};
  });
  // Read all chart values and units from the published comparison table.
  const chart = document.querySelector(".model-compare");
  const selector = chart.querySelector("select");
  const table = document.querySelector(".result-table");
  const scroll = table.parentElement;
  const values = document.querySelector(".all-values");
  const rows = [...table.tBodies[0].rows];
  const bars = rows.map(row => {
    const line = document.createElement("div");
    const name = document.createElement("span");
    name.textContent = row.cells[0].textContent;
    const value = document.createElement("strong");
    const track = document.createElement("i");
    const bar = document.createElement("b");
    track.append(bar);
    line.append(name, value, track);
    chart.querySelector(".bar-list").append(line);
    return {value, bar};
  });
  function compare() {
    const column = Number(selector.value);
    const data = rows.map(row => row.cells[column].textContent);
    const max = column === 1 ? 100 : Math.max(...data.map(Number));
    bars.forEach(({value, bar}, i) => {
      value.textContent = data[i];
      bar.style.transform = "scaleX(" + parseFloat(data[i])/max + ")";
    });
  }
  selector.addEventListener("change", compare);
  function labels() {
    previews.forEach(({label,link}) => {
      const paper = link.matches(".paper-preview");
      label.textContent = english() ? (paper ? "Preview paper" : "Preview résumé") : (paper ? "預覽論文首頁" : "預覽履歷");
    });
    const previous = selector.value || "2";
    selector.replaceChildren(...[2,3,4,1].map(i => new Option(table.tHead.rows[0].cells[i].textContent, i)));
    selector.value = previous;
    compare();
    table.querySelectorAll("td").forEach(cell => {
      cell.dataset.label = table.tHead.rows[0].cells[cell.cellIndex].textContent;
    });
  }
  function layout() {
    document.querySelector(".highlights").hidden = !narrow.matches;
    chart.hidden = values.hidden = !narrow.matches;
    if (narrow.matches) values.append(scroll);
    else values.after(scroll);
    previews.forEach(({link, container, disclosure}) => {
      if (narrow.matches) {
        disclosure.append(link);
        container.append(disclosure);
      } else {
        container.prepend(link);
        disclosure.remove();
      }
    });
  }
  labels();
  layout();
  const print = matchMedia("print");
  print.addEventListener("change", () => {
    if (!print.matches) return layout();
    values.after(scroll);
    previews.forEach(({link, container}) => container.prepend(link));
  });
  narrow.addEventListener("change", layout);
  document.addEventListener("portfolio:language", labels);
  document.querySelectorAll("details").forEach(detail => {
    detail.addEventListener("toggle", () => {
      if (detail.open && detail.children[1])
        animate(detail.children[1], [{opacity:.4, transform:"translateY(6px)"}, {opacity:1, transform:"none"}]);
    });
  });
  const top = document.querySelector(".to-top");
  const pause = document.getElementById("motion");
  function motionPreference() {
    pause.hidden = reduce.matches;
  }
  motionPreference();
  reduce.addEventListener("change", motionPreference);
  new IntersectionObserver(([entry]) => {
    top.toggleAttribute("hidden", entry.isIntersecting || entry.boundingClientRect.top > 0);
  }).observe(document.getElementById("home"));
})();
