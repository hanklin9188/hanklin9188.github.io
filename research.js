import {
  SYNTHETIC_SINGULAR_VALUES,
  conditionalRecovery,
  toyAssignment,
} from "./research-models.mjs";

const english = () => document.documentElement.lang === "en";
const text = (zh, en) => (english() ? en : zh);
const rank = document.getElementById("adapter-rank");
const bankCount = document.getElementById("bank-count");
let selectedLayer = 3;
let initialized = false;

function renderSpectrum() {
  const state = conditionalRecovery(Number(rank.value));
  const chart = document.getElementById("spectrum-chart");
  let svg = `<svg viewBox="0 0 520 210" role="img" aria-labelledby="spectrum-title spectrum-description"><title id="spectrum-title">${text("合成光譜：各方向的平方奇異值", "Synthetic spectrum: squared singular value by direction")}</title><desc id="spectrum-description">${text("綠色為可由目前 rank 修正的方向，藍色為剩餘尾端。所有數值為合成矩陣示意。", "Green directions fit within the adapter rank; blue directions form the remaining tail. All values are synthetic.")}</desc>`;
  for (const value of [0, 8, 16]) {
    const y = 170 - (value / 16) * 128;
    svg += `<path class="${value === 0 ? "spectrum-axis" : "spectrum-guide"}" d="M40 ${y}H502"/><text class="spectrum-label" x="26" y="${y + 4}" text-anchor="end">${value}</text>`;
  }
  svg +=
    '<text class="spectrum-label" x="12" y="17">σᵢ²</text><text class="spectrum-label" x="456" y="203">i</text>';
  SYNTHETIC_SINGULAR_VALUES.forEach((sigma, index) => {
    const height = (sigma ** 2 / 16) * 128;
    svg += `<rect class="spectrum-mode${index < state.rank ? " is-recovered" : ""}" x="${56 + index * 56}" y="${170 - height}" width="28" height="${height}" rx="2"><title>i=${index + 1}, σ²=${(sigma ** 2).toFixed(4)}</title></rect><text class="spectrum-label" x="${70 + index * 56}" y="190" text-anchor="middle">${index + 1}</text>`;
  });
  chart.innerHTML = svg + "</svg>";
  document.getElementById("rank-value").textContent = `${state.rank} / 8`;
  rank.setAttribute(
    "aria-valuetext",
    text(
      `rank ${state.rank}，最小合成誤差 ${state.distortion.toFixed(2)}`,
      `Rank ${state.rank}; synthetic minimum error ${state.distortion.toFixed(2)}`,
    ),
  );
  for (const [id, value] of [
    ["inaccessible-value", state.inaccessible],
    ["tail-value", state.tail],
    ["distortion-value", state.distortion],
  ]) {
    document.getElementById(id).textContent = value.toFixed(2);
  }
}

function renderSharing() {
  const assignment = toyAssignment(Number(bankCount.value));
  const selectedBank = assignment[selectedLayer];
  const sharedLayers = assignment
    .map((bank, index) => (bank === selectedBank ? index : null))
    .filter((index) => index !== null);
  document.getElementById("sharing-graph").innerHTML = assignment
    .map(
      (bank, index) =>
        `<div class="architecture-row"><button class="layer-selector" type="button" data-layer="${index}" aria-pressed="${index === selectedLayer}" aria-label="${text("選取邏輯層", "Select logical layer")} ${index}">L${index}</button><span class="bank-slot${assignment.filter((item) => item === bank).length > 1 ? " is-shared" : ""}${bank === selectedBank ? " is-selected" : ""}">W${bank}</span><span class="adapter-slot">U${index}V${index}</span></div>`,
    )
    .join("");
  document.getElementById("sharing-selection").textContent = text(
    `L${selectedLayer} 使用 W${selectedBank} · 相同 bank：${sharedLayers.map((i) => "L" + i).join(", ")}`,
    `L${selectedLayer} uses W${selectedBank} · same bank: ${sharedLayers.map((i) => "L" + i).join(", ")}`,
  );
  document.getElementById("bank-total").textContent = String(bankCount.value);
}

function render() {
  if (initialized) {
    renderSpectrum();
    renderSharing();
  }
}
function initialize() {
  if (initialized) return;
  initialized = true;
  render();
  rank.addEventListener("input", renderSpectrum);
  bankCount.addEventListener("change", renderSharing);
  document
    .getElementById("sharing-graph")
    .addEventListener("click", (event) => {
      const button = event.target.closest("[data-layer]");
      if (!button) return;
      selectedLayer = Number(button.dataset.layer);
      renderSharing();
      document
        .querySelector(`[data-layer="${selectedLayer}"]`)
        .focus({ preventScroll: true });
    });
}

// No continuous render loop. Initialize once shortly before research enters view.
const observer = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      initialize();
      observer.disconnect();
    }
  },
  { rootMargin: "600px" },
);
observer.observe(document.getElementById("papers"));
document.addEventListener("portfolio:language", render);
