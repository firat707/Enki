import assert from "node:assert/strict";
import { test } from "node:test";
import { items } from "./bank.js";
import {
  routes,
  active,
  valid,
  detect,
  samples,
  agreement,
  scan,
  splitPages,
  extract,
  findFor,
} from "./engine.js";
test("54 unique rules and route sizes", () => {
  assert.equal(new Set(items.map((x) => x[0])).size, 54);
  for (const path of Object.keys(routes))
    for (const a of [true, false]) {
      const expected =
        (path === "N" ? 18 : path.startsWith("M-") ? 36 : 24) + (a ? 6 : 0);
      assert.equal(active(path, a).length, expected);
    }
  for (const [id] of items)
    assert.doesNotThrow(() => findFor(id, [{ t: "deneme" }]));
});
test("examples and source anchors", () => {
  for (const [i, s] of samples.entries()) {
    const p = detect(s[2].join(" ")).path;
    assert.equal(p, ["B", "M-R", "N"][i]);
    const lines = splitPages(s[2]);
    for (let { t, i, p } of extract(lines))
      assert.ok(lines.some((x) => x.t === t && x.i === i && x.p === p));
  }
});
test("reporting and evidence constraints", () => {
  assert.ok(valid({ a: "NI", r: "Yok", note: "kontrol" }));
  assert.ok(valid({ a: "NA", r: "NA", note: "kontrol" }));
  assert.ok(!valid({ a: "N", r: "Açık", note: "kontrol" }));
  assert.ok(!valid({ a: "Y", r: "Yok", note: "x", e: ["0-0"] }));
  assert.ok(valid({ a: "N", r: "Açık", note: "x", e: ["0-0"] }));
});
test("kappa excludes NA and handles single-category results", () => {
  assert.deepEqual(
    agreement([
      ["Y", "Y"],
      ["N", "N"],
      ["NA", "NI"],
    ]),
    { n: 2, po: 1, k: 1 },
  );
  assert.equal(agreement([["Y", "Y"]]).k, null);
  assert.equal(
    agreement([
      ["N", "Y"],
      ["Y", "N"],
    ]).k,
    -1,
  );
});
test("local numeric checks distinguish rounding from mismatches", () => {
  const check = (t) => scan(splitPages([t]), { path: "B", t }).map((x) => x.id);
  assert.deepEqual(check("12/30 (%35)"), ["K5"]);
  assert.deepEqual(check("1/3 (%33,3)"), []);
  assert.deepEqual(check("p = 0,000"), ["T5"]);
});
import { verifyReading } from "./cloud.js";
test("numeric warnings read full p values and respect negation", () => {
  const check = (t) =>
    scan(splitPages([t]), { path: "B", t }).map((x) => x.name);
  assert.deepEqual(check("p = 1.23"), ["p değeri aralık dışında"]);
  assert.deepEqual(check("p = −0,2"), ["p değeri aralık dışında"]);
  assert.deepEqual(check("p = 1e-7"), []);
  assert.deepEqual(
    check("No statistically significant difference (p = 0.81)."),
    [],
  );
  assert.deepEqual(check("Anlamlı bir fark saptanmadı (p=0,92)."), []);
  assert.deepEqual(check("Anlamlı bir fark bulundu (p=0,92)."), [
    "Anlamlılık dili",
  ]);
  assert.deepEqual(check("95% CI [5.23, 2.18]"), [
    "Güven aralığının sınırları",
  ]);
  assert.deepEqual(check("%95 GA −1,4 ile 2,1"), []);
  assert.deepEqual(
    check("Findings are discussed below.\nReferences\np=0.000"),
    [],
  );
});
test("unverified quotations are excluded when reusing a prior reading", () => {
  const ai = {
    criteria: {
      1.1: { evidence: "Birinci sayfa" },
      2.2: { evidence: "Tekrar eden" },
      3.1: { evidence: "Metinde yok" },
    },
  };
  const { criteria: c } = verifyReading(ai, [
    "Birinci    sayfa. Tekrar eden",
    "Tekrar eden",
  ]);
  assert.equal(c["1.1"].page, 1);
  assert.equal(c["2.2"].page, null);
  assert.equal(c["3.1"].evidence, "");
});
