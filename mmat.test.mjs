import test from "node:test";
import assert from "node:assert/strict";
import {
  categories, groups, codes, questions, groupIds, summary, agreement, verify, selection,
} from "./mmat.js";

function form(category, quant) {
  const items = [...codes, ...groups(category, quant).flatMap(groupIds)];
  return Object.fromEntries(items.map(id => [id, {a:"Y"}]));
}

test("MMAT 2018 · iki ön eleme sorusu ve beşer ölçütlü beş grup", () => {
  const ids = [...codes, ...Object.keys(categories).flatMap(groupIds)];
  assert.equal(ids.length, 27);
  assert.deepEqual(ids, Object.keys(questions));
  for (const id of ids) {
    assert.equal(questions[id].length, 3);
    assert.ok(questions[id].every(s => !!s.trim()));
  }
});
test("Uygunluk belirsizse veya yanıt eksikse puan yok", () => {
  const d = {category:"1"};
  for (const id of codes) for (const a of ["N","U",undefined]) {
    const rows = form("1");
    rows[id].a = a;
    assert.equal(summary(d, rows).score, null);
  }
  const rows = form("1");
  delete rows["1.1"];
  assert.equal(summary(d, rows).score, null);
  assert.equal(summary({category:"0"}, rows).score, null);
  assert.equal(summary({category:"5"}, rows).score, null);
});
test("Nitel ve üç nicel tür · 5 ölçüt, ön eleme puana katılmaz", () => {
  for (const category of ["1","2","3","4"]) {
    const rows = form(category);
    assert.equal(summary({category},rows).score, 5);
    rows[category+".1"].a = "N";
    rows[category+".2"].a = "U";
    const result = summary({category},rows);
    assert.equal(result.score,3);
    assert.deepEqual(result.components,[{g:category,y:3,u:1,n:1,complete:true}]);
  }
});
test("Karma yöntem · en düşük bileşen puanı, 15 ölçüt", () => {
  for (const quant of ["2","3","4"]) for (const weak of ["1",quant,"5"]) {
    const d = {category:"5",quant};
    const rows = form("5",quant);
    assert.equal(Object.keys(rows).length,17);
    assert.equal(summary(d,rows).score,5);
    for (let i=1;i<=5;i++) {
      rows[weak+"."+i].a = "N";
      assert.equal(summary(d,rows).score,5-i);
    }
  }
});
test("Uyuşma · sabit yanıtlarda kappa tanımsız", () => {
  const d = {category:"2",r1:form("2"),r2:form("2")};
  assert.deepEqual(agreement(d),{n:5,p:1,k:null});
  d.r2["2.1"].a = "N";
  assert.equal(agreement(d).p,0.8);
  d.r1["2.1"].a = "N";
  assert.equal(agreement(d).k,1);
});
test("Metinde tek yerde geçen alıntı ve sınırlı önizleme", () => {
  const q = "Random allocation";
  assert.deepEqual(verify(["Abstract","Random  allocation was used."],q),{p:1,quote:q});
  assert.equal(verify([q,q],q), null);
  assert.equal(verify(["Abstract"],q), null);
  const preview = selection(["Abstract. " + "Methods and analysis. ".repeat(2000)]);
  assert.ok(preview.length <= 8200 && preview.includes("Methods"));
});
