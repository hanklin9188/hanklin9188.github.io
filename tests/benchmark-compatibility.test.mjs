import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const script = await readFile(new URL("../itri.js", import.meta.url), "utf8");
const dataset = JSON.parse(
  await readFile(
    new URL("../data/itri-evaluation.json", import.meta.url),
    "utf8",
  ),
);

async function loadBenchmark({ legacy = false } = {}) {
  const nodes = new Map();
  for (const id of [
    "bench-size",
    "bench-mode",
    "bench-metric",
    "benchmark-chart",
    "benchmark-direction",
    "benchmark-caption",
    "benchmark-head",
    "benchmark-body",
    "benchmark-result-note",
  ]) {
    nodes.set(id, {
      value: "",
      innerHTML: "",
      textContent: "",
      attributes: {},
      addEventListener() {},
      setAttribute(key, value) {
        this.attributes[key] = value;
      },
    });
  }
  nodes.get("bench-size").value = "3B";
  nodes.get("bench-mode").value = "fixed";
  nodes.get("bench-metric").value = "accuracy";
  if (!legacy) {
    nodes.set("bench-precision", { value: "FP8", addEventListener() {} });
    nodes.set("benchmark-axis", { innerHTML: "" });
  }
  vm.runInNewContext(script, {
    document: {
      documentElement: { lang: "en" },
      getElementById: (id) => nodes.get(id) ?? null,
      querySelectorAll: () => [],
      addEventListener() {},
    },
    matchMedia: () => ({ matches: true }),
    fetch: async () => ({ ok: true, json: async () => dataset }),
  });
  await new Promise(setImmediate);
  return nodes;
}

test("cached legacy markup still loads its six benchmark rows without the new controls", async () => {
  const nodes = await loadBenchmark({ legacy: true });
  assert.equal(
    (nodes.get("benchmark-body").innerHTML.match(/<tr>/g) ?? []).length,
    6,
  );
  assert.match(
    nodes.get("benchmark-chart").attributes["aria-label"],
    /Student BF16: 71.43%/,
  );
  assert.match(
    nodes.get("benchmark-chart").attributes["aria-label"],
    /Teacher BF16: 70.67%/,
  );
  assert.doesNotMatch(
    nodes.get("benchmark-result-note").textContent,
    /unavailable/,
  );
});

test("current markup filters FP8 while retaining the explicit zero-based axis", async () => {
  const nodes = await loadBenchmark();
  assert.equal(
    (nodes.get("benchmark-body").innerHTML.match(/<tr>/g) ?? []).length,
    2,
  );
  assert.match(
    nodes.get("benchmark-chart").attributes["aria-label"],
    /Student FP8/,
  );
  assert.doesNotMatch(
    nodes.get("benchmark-chart").attributes["aria-label"],
    /BF16|FP4/,
  );
  assert.match(nodes.get("benchmark-axis").innerHTML, /^<span>0<\/span>/);
});
