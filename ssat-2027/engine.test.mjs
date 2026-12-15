import test from "node:test";
import assert from "node:assert/strict";
import {
  paths,
  sections,
  route,
  stats,
  report,
  demo,
  restore,
  checks,
  passages,
  agreement,
  suggest,
  quant,
} from "./engine.js";
import { refs } from "./sources.js";
import { questions } from "../mmat.js";
const all = Object.values(sections).flatMap((b) => b.items);
const make = (path, q = "") => ({
  path,
  quant: q,
  rows: {},
  version: "ssat2027.1",
  title: "Deneme",
});
const fill = (d, a = "Y") => {
  for (const b of route(d, true)) for (const i of b.items) d.rows[i.id] = { a };
  return d;
};
test("130 ayrı kod, 27 özgün soru, 34 belge ve geçerli kaynaklar", () => {
  assert.equal(all.length, 130);
  assert.equal(new Set(all.map((i) => i.id)).size, 130);
  assert.equal(Object.keys(refs).length, 34);
  assert.equal(all.filter((i) => i.en).length, 27);
  for (const i of all) {
    assert.ok(i.tip && i.q && i.terms);
    if (i.en) {
      assert.equal(i.en, questions[i.id][1]);
      assert.equal(i.optional, false);
    }
  }
  for (const r of Object.values(refs))
    assert.equal(new URL(r.url).protocol, "https:");
  for (const b of Object.values(sections))
    assert.ok(b.refs.length && b.refs.every((k) => refs[k]));
  assert.ok(sections.ET.items[1].optional && sections.ET.items[1].priority);
});
test("21 seçim ve sekiz karma yöntem bileşeninde kapsam, geçit ve puan", () => {
  assert.equal(Object.keys(paths).length, 21);
  const seen = new Set();
  for (const [p, v] of Object.entries(paths))
    for (const q of p === "mixed" ? quant : [""]) {
      const d = make(p, q);
      d.ai = d.scale = d.db = true;
      assert.equal(report(d).gate, !!v[2]);
      assert.equal(report(d).score, null);
      fill(d);
      const r = report(d);
      for (const b of r.blocks) {
        seen.add(b.code);
        assert.ok(b.refs.every((k) => refs[k]));
      }
      assert.equal(r.items.length, new Set(r.items.map((i) => i.id)).size);
      assert.equal(r.score, v[2] ? 5 : null);
      assert.equal(r.totals.coverage, 100);
      assert.equal(
        r.items.filter((i) => i.en).length,
        p === "mixed" ? 17 : v[2] ? 7 : 0,
      );
      if (v[2]) {
        d.rows.S2.a = "U";
        assert.equal(report(d).score, null);
        assert.equal(report(d).items.length, 2);
        d.rows.S2.a = "N";
        assert.equal(report(d).totals.coverage, null);
      } else
        assert.equal(
          r.items.some((i) => i.id === "S1"),
          false,
        );
    }
  assert.equal(seen.size, Object.keys(sections).length);
});
test("Karma yöntemde en düşük puan ve 5.5 tutarlılık uyarısı", () => {
  for (const q of quant) {
    const d = fill(make("mixed", q));
    const id = paths[q][2] + ".1";
    d.rows[id].a = "U";
    d.rows["1.1"].a = "N";
    d.rows["1.3"].a = "N";
    assert.equal(report(d).score, 3);
    assert.ok(report(d).inconsistent);
    d.rows["5.5"].a = "N";
    assert.ok(!report(d).inconsistent);
    d.rows[id].a = "";
    assert.equal(report(d).score, null);
  }
});
test("Belirsiz, bekleyen ve uygulanamaz ayrımı, gerekçe denetimi", () => {
  const d = make("cross");
  d.rows = { T1: { a: "Y" }, T2: { a: "N" }, T3: { a: "U" }, T5: { a: "X" } };
  const r = stats(sections.T.items, d.rows);
  assert.deepEqual([r.low, r.high, r.d, r.coverage, r.R], [1, 3, 4, 50, 1]);
  assert.throws(() => restore(d));
  d.rows.T5.note = "Tek karşılaştırma";
  assert.equal(restore(d).rows.T5.a, "X");
  d.rows["3.1"] = { a: "X", note: "zor" };
  assert.throws(() => restore(d));
  const e = stats(sections.ET.items, {
    ET1: { a: "X" },
    ET2: { a: "X" },
    ET3: { a: "X" },
  });
  assert.equal(e.coverage, null);
});
test("Örnek, kayıt ve karşılaştırma", () => {
  const d = demo(),
    r = report(d),
    o = restore(d);
  assert.equal(r.score, 3);
  assert.equal(r.totals.coverage, 90);
  assert.equal(r.critical.length, 4);
  assert.equal(agreement(d, o).k, 1);
  o.rows["3.4"].a = "Y";
  assert.equal(agreement(d, o).diff.length, 1);
  const f = fill(make("meta"));
  assert.equal(agreement(f, f).k, null);
  assert.ok(agreement(f, f).n > 0);
  assert.throws(() => restore({ ...d, path: "constructor" }));
});
test("Yerel tarama yalnızca desene uygun pasajı işaretler, karar yazmaz", () => {
  const p = passages([
    "Çalışmanın yöntemi.",
    "Araştırmacılar uygulamanın başarıyı artırdı şeklinde yorumlandığını bildirdi.",
  ]);
  const d = make("cross");
  assert.equal(checks(d, p)[0].page, 2);
  assert.deepEqual(d.rows, {});
  assert.equal(checks(make("qual"), p).length, 0);
  assert.equal(suggest("Bu bir karma yöntem araştırmasıdır.").id, "mixed");
});
