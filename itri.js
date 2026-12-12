"use strict";
(() => {
  const size = document.getElementById("bench-size");
  const mode = document.getElementById("bench-mode");
  const metric = document.getElementById("bench-metric");
  const precision = document.getElementById("bench-precision");
  if (!size || !mode || !metric) return;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const previousScales = new Map();
  let dataset;
  const en = () => document.documentElement.lang === "en";
  const word = (zh, english) => (en() ? english : zh);
  const number = (v, digits = 2) =>
    Number(v).toLocaleString(en() ? "en-US" : "zh-TW", {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits,
    });
  const signed = (v, suffix = "") => (v > 0 ? "+" : "") + number(v) + suffix;
  const metrics = {
    accuracy: {
      label: "Micro accuracy (%)",
      unit: "%",
      digits: 2,
      lower: false,
    },
    state_gib: {
      label: "Model state (GiB)",
      unit: " GiB",
      digits: 2,
      lower: true,
    },
    allocated_gib: {
      label: "Allocated VRAM (GiB)",
      unit: " GiB",
      digits: 2,
      lower: true,
    },
    peak_gib: {
      label: "Peak VRAM (GiB)",
      unit: " GiB",
      digits: 2,
      lower: true,
    },
    p95_ms: {
      label: "Mean P95 latency (ms)",
      unit: " ms",
      digits: 1,
      lower: true,
    },
    processed_tokens_s: {
      label: "Processed tokens/s",
      unit: "",
      digits: 0,
      lower: false,
    },
    tokens_j: { label: "Tokens/J", unit: "", digits: 2, lower: false },
  };
  function render() {
    if (!dataset) return;
    const rows = dataset.records
      .filter(
        (r) =>
          r.size === size.value &&
          r.mode === mode.value &&
          (!precision ||
            precision.value === "all" ||
            r.precision === precision.value),
      )
      .sort(
        (a, b) =>
          a.role.localeCompare(b.role) ||
          ["BF16", "FP8", "FP4"].indexOf(a.precision) -
            ["BF16", "FP8", "FP4"].indexOf(b.precision),
      );
    const selected = metrics[metric.value];
    const max =
      metric.value === "accuracy"
        ? 100
        : Math.max(...rows.map((r) => r[metric.value])) * 1.06;
    const heading = `${size.value} · ${mode.value === "fixed" ? word("固定深度", "Fixed depth") : "Adaptive exit"} · ${selected.label}`;
    document.getElementById("benchmark-chart").innerHTML = rows
      .map(
        (r) =>
          `<div class="comparison-row" title="${r.size} ${r.role} ${r.precision}: ${number(r[metric.value], selected.digits)}${selected.unit}"><span class="comparison-label">${r.role}<small>${r.precision}</small></span><div class="comparison-track"><div class="comparison-bar ${r.role === "Teacher" ? "teacher-bar" : ""}" style="transform:scaleX(${r[metric.value] / max})"></div></div><strong>${number(r[metric.value], selected.digits)}${selected.unit}</strong></div>`,
      )
      .join("");
    document
      .querySelectorAll("#benchmark-chart .comparison-bar")
      .forEach((bar, index) => {
        const row = rows[index];
        const key = `${row.role}-${row.precision}`;
        const scale = row[metric.value] / max;
        const old = previousScales.get(key);
        if (!reducedMotion.matches && old !== undefined)
          bar.animate(
            [
              { transform: `scaleX(${old})` },
              { transform: `scaleX(${scale})` },
            ],
            { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" },
          );
        previousScales.set(key, scale);
      });
    const axis = document.getElementById("benchmark-axis");
    if (axis)
      axis.innerHTML = [0, max / 2, max]
        .map(
          (v) =>
            `<span>${number(v, metric.value === "accuracy" ? 0 : selected.digits)}</span>`,
        )
        .join("");
    document
      .getElementById("benchmark-chart")
      .setAttribute(
        "aria-label",
        heading +
          ". " +
          rows
            .map(
              (r) =>
                `${r.role} ${r.precision}: ${number(r[metric.value], selected.digits)}${selected.unit}`,
            )
            .join("; "),
      );
    document.getElementById("benchmark-direction").textContent =
      heading +
      " · " +
      (selected.lower
        ? word("越低越好", "Lower is better")
        : word("越高越好", "Higher is better")) +
      word(" · 零起點比例尺", " · Zero-based scale");
    const common = [
      { title: word("模型", "Model"), cell: (r) => `${r.size} ${r.role}` },
      { title: word("精度", "Precision"), cell: (r) => r.precision },
      { title: "Correct / Scored", cell: (r) => `${r.correct} / ${r.scored}` },
      { title: "Micro acc.", cell: (r) => number(r.accuracy) + "%" },
      { title: "Strict acc.", cell: (r) => number(r.strict_accuracy) + "%" },
    ];
    const extra =
      mode.value === "fixed"
        ? [
            { title: "State GiB", cell: (r) => number(r.state_gib) },
            {
              title: "Allocated / Peak GiB",
              cell: (r) => number(r.allocated_gib) + " / " + number(r.peak_gib),
            },
          ]
        : [
            {
              title: word("Δ vs 同 request full", "Δ vs same-request full"),
              cell: (r) => signed(r.same_request_delta_pp, " pp"),
            },
            {
              title: word("平均 exit 層", "Mean exit layer"),
              cell: (r) => number(r.avg_exit_layer) + " / " + r.total_layers,
            },
            {
              title: word("省層比例", "Layer saving"),
              cell: (r) => number(r.layer_saving_pct) + "%",
            },
          ];
    const columns = [
      ...common,
      ...extra,
      { title: "Mean P95 ms", cell: (r) => number(r.p95_ms, 1) },
      {
        title: "Processed tokens/s",
        cell: (r) => number(r.processed_tokens_s, 0),
      },
      { title: "Power W", cell: (r) => number(r.power_w, 1) },
      { title: "Tokens/J", cell: (r) => number(r.tokens_j) },
    ];
    document.getElementById("benchmark-caption").textContent =
      heading +
      word(
        " · 數值表，可左右捲動",
        " · Numerical results; scroll horizontally",
      );
    document.getElementById("benchmark-head").innerHTML =
      "<tr>" +
      columns.map((c) => `<th scope="col">${c.title}</th>`).join("") +
      "</tr>";
    document.getElementById("benchmark-body").innerHTML = rows
      .map(
        (r) =>
          "<tr>" +
          columns
            .map((c, i) =>
              i === 0
                ? `<th scope="row">${c.cell(r)}</th>`
                : `<td>${c.cell(r)}</td>`,
            )
            .join("") +
          "</tr>",
      )
      .join("");
    let note;
    if (mode.value === "adaptive")
      note = word(
        "這 6 組早退設定都減少了執行層數，但 Mean P95 未優於對應的固定深度；這裡的省層比例不等於加速比例。",
        "All six adaptive settings execute fewer layers, but none improves mean P95 over its fixed-depth counterpart. Layer savings are not measured speedups.",
      );
    else if (size.value === "3B")
      note = word(
        "3B student 的 FP8 與 BF16 同為 71.43%；state size 從 4.76 降到 2.75 GiB。這批 FP8 的 Mean P95 為 48.4 ms，高於 BF16 的 34.6 ms。",
        "The 3B student scores 71.43% in both FP8 and BF16, while state size falls from 4.76 to 2.75 GiB. In this batch, FP8 mean P95 is 48.4 ms versus 34.6 ms for BF16.",
      );
    else
      note = word(
        "8B student FP8 為 72.25%，高於 student BF16 的 71.81%；本批最高準確率是 8B teacher BF16 的 73.88%。",
        "The 8B FP8 student scores 72.25%, versus 71.81% for its BF16 counterpart. The highest accuracy in this batch is 73.88% for the 8B BF16 teacher.",
      );
    document.getElementById("benchmark-result-note").textContent = note;
  }
  [size, mode, metric, precision]
    .filter(Boolean)
    .forEach((el) => el.addEventListener("change", render));
  document.addEventListener("portfolio:language", render);
  fetch("data/itri-evaluation.json")
    .then((r) => {
      if (!r.ok) throw Error("Data unavailable");
      return r.json();
    })
    .then((data) => {
      dataset = data;
      render();
    })
    .catch(() => {
      document.getElementById("benchmark-result-note").textContent = word(
        "互動數據暫時無法載入，請使用上方 CSV 或原始簡報數據頁。",
        "Interactive data is unavailable. Use the CSV or the source presentation tables.",
      );
    });
})();
