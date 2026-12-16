import test from "node:test";
import assert from "node:assert/strict";
import { setEnglish } from "./locale.js";
import {
  paths,
  sections,
  route,
  demo,
  report,
  suggest,
  passages,
  restore,
  agreement,
} from "./engine.js?v=12";
import {
  blank,
  analyse,
  reviewText,
  detectType,
  localReading,
} from "./publication.js?v=12";
import { refs } from "./sources.js?v=12";
test("Language switches preserve routing, scoring, evidence and review records", () => {
  const routing = () =>
    Object.keys(paths).map((path) =>
      route({ path, quant: "cross", rows: {} }, true).flatMap((b) =>
        b.items.map((it) => it.id),
      ),
    );
  const tr = routing(),
    doc = demo(),
    before = report(doc);
  const q = sections.K.items[0].q;
  doc.pub = blank({
    type: "Makale",
    reason: "ÖZEL",
    items: [{ s: 1, n: "Özgün görüş", e: "Araştırma" }],
  });
  const saved = JSON.stringify(doc);
  setEnglish(true);
  assert.deepEqual(routing(), tr);
  assert.equal(tr.length, 21);
  assert.equal(Object.keys(refs).length, 34);
  const criteria = Object.values(sections).flatMap((b) => b.items);
  assert.equal(criteria.length, 130);
  for (const item of criteria) {
    assert.ok(item.tip && item.q);
    if (item.en) assert.equal(item.q, item.en);
    assert.doesNotMatch(item.q + item.tip, /[ğşüıçöİ]/i);
  }
  assert.equal(report(doc).score, before.score);
  assert.equal(report(demo()).score, before.score);
  assert.equal(agreement(doc, restore(JSON.parse(saved))).observed, 1);
  const text = reviewText(doc, "peer");
  assert.match(text, /Article/);
  assert.match(text, /Özgün görüş/);
  assert.doesNotMatch(text, /ÖZEL/);
  assert.equal(JSON.stringify(doc), saved);
  setEnglish(false);
  assert.equal(sections.K.items[0].q, q);
  assert.equal(blank({ type: "Article" }).type, "Makale");
});
test("English input works in either interface", async () => {
  const manuscript =
    "Doctoral thesis. An analytical cross-sectional study. Attendance caused success. The response rate was 125%. We found p = 1.30.";
  for (const en of [false, true]) {
    setEnglish(en);
    const pages = passages([manuscript]);
    assert.equal(detectType(pages), 2);
    assert.equal(suggest(manuscript).id, "cross");
    assert.equal(suggest("Meta-analysis").id, "meta");
    const scan = analyse({ ...demo(), demo: false }, pages);
    assert.deepEqual(scan.alerts.map((a) => a.i).sort(), [6, 8, 9]);
    assert.ok(scan.alerts.every((a) => manuscript.includes(a.p.text)));
    if (en) assert.match(scan.alerts[0].title, /causation/);
  }
  await assert.rejects(
    () =>
      localReading(1, [], {
        availability: async (opts) =>
          opts.expectedOutputs[0].languages[0] === "en"
            ? "unavailable"
            : "available",
      }),
    /No English model/,
  );
  setEnglish(false);
});
