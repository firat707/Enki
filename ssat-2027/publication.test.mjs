import test from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  reviewText,
  detectType,
  analyse,
  localReading,
} from "./publication.js";
import { demo, passages } from "./engine.js";
test("Tez, kanıt konumu ve denetlenebilir uyarılar", () => {
  const p = passages([
    "Yüksek lisans tezi. Araştırmanın amacı bir ilişkiyi betimlemektir.",
    "Bu uygulama başarıyı artırdı. Analizde p = 1,20 bulundu. Bu sonuç ilk kez gösterildi.",
  ]);
  const d = { ...demo(), demo: false },
    initial = structuredClone(d);
  assert.equal(detectType(p), 1);
  const r = analyse(d, p);
  assert.equal(r.candidates.length, 12);
  assert.equal(r.alerts.length, 3);
  assert.ok(r.alerts.every((a) => a.p.page === 2));
  assert.deepEqual(d, initial);
  assert.match(reviewText(d, "peer", r), /Sayfa \/ bölüm 2[\s\S]*p = 1,20/);
});
test("Deneysel desende salt etki dili veya geçerli p uyarı üretmez", () => {
  const d = { ...demo(), demo: false, path: "rct" };
  assert.equal(
    analyse(d, passages(["Müdahale puanları artırdı. p = 0.024 bulundu."]))
      .alerts.length,
    0,
  );
});
test("Özel editör alanları yazar ve hakem çıktısına girmez", () => {
  const d = demo();
  d.pub = blank({
    verdict: 3,
    reason: "Gizli alan denetimi",
    items: [{ s: 2, n: "Düzeltme", reply: "Yanıt eklendi" }],
  });
  assert.ok(reviewText(d, "editor").includes("Gizli alan denetimi"));
  for (const m of ["author", "peer"])
    assert.ok(!reviewText(d, m).includes("Gizli alan denetimi"));
  assert.ok(reviewText(d, "author").includes("Yanıt eklendi"));
  assert.ok(!reviewText(d).includes("Yanıt eklendi"));
  assert.equal(blank().items.length, 12);
});
test("Cihazdaki modelin alıntısı görünür pasajla uyuşmalıdır", async () => {
  const p = [{ page: 2, text: "Bu bir deneme makalesidir." }];
  let quote = p[0].text,
    destroyed = 0;
  const api = {
    availability: async () => "available",
    create: async () => ({
      prompt: async () => JSON.stringify({ quote, comment: "Kontrol edin." }),
      destroy: () => destroyed++,
    }),
  };
  assert.equal((await localReading(0, p, api)).page, 2);
  quote = "Bu tümüyle başka bir içeriktir.";
  await assert.rejects(() => localReading(0, p, api));
  assert.equal(destroyed, 2);
  await assert.rejects(() => localReading(0, p, {}));
});
