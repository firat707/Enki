import { modules, items, dimensions } from "./bank.js?v=5";
import {
  scan,
  answers,
  routes,
  verdicts,
  norm,
  detect,
  extract,
  splitPages,
  tips,
  active,
  findFor,
  samples,
  agreement,
  valid,
} from "./engine.js?v=5";
const $ = (q) => document.querySelector(q),
  view = $("#view"),
  dlg = $("#dialog");
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const btn = (cmd, t, cls = "outline", attrs = "") =>
  `<button type="button" data-do="${esc(cmd)}" class="${cls}" ${attrs}>${esc(t)}</button>`;
const opts = (o, v) =>
  Object.entries(o)
    .map(
      ([k, t]) =>
        `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(t)}</option>`,
    )
    .join("");
const sel = (id, list, v) => `<select id="${id}">${opts(list, v)}</select>`;
const asMap = (xs) => Object.fromEntries(xs.map((x) => [x, x]));
const meta = (t) => `<span class="tag">${esc(t)}</span>`;
const call = (t, w = false) =>
  `<div class="call ${w ? "warning" : ""}">${esc(t)}</div>`;
const small = (t) => `<div class="hint">${esc(t)}</div>`;
const title = (t, a = "") =>
  `<div class="row between"><h2>${esc(t)}</h2>${a}</div>`;
const dialog = (t, html) => {
  dlg.innerHTML =
    title(t, btn("close", "×", "close", 'aria-label="Kapat"')) + html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
};
let timer;
function toast(t) {
  const el = $("#ssatToast");
  el.textContent = t;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 4500);
}
function error(e) {
  console.error(e);
  const msg = e.message || "İşlem tamamlanamadı.";
  if (dlg.open) {
    dlg.querySelector(".error")?.remove();
    dlg.insertAdjacentHTML(
      "beforeend",
      '<p class="error danger pt">' + esc(msg) + "</p>",
    );
  } else toast(msg);
}
const uuid = () => crypto.randomUUID();
let localDb,
  list = [],
  doc,
  parts = [],
  candidate,
  selected = 0,
  tab = "feedback",
  group = "K",
  actor = "r1",
  pageMode = "home",
  revision = false,
  focusRow,
  loading = false,
  provider,
  autosave = Promise.resolve();
const roles = {
  r1: "Değerlendirici 1",
  r2: "Değerlendirici 2",
  cons: "Uzlaşı",
};
const claim = () => doc.claims[selected],
  review = () => claim()[actor],
  rows = () => active(claim().path, claim().ai);
const newReview = () => ({
  rows: {},
  decision: "",
  reason: "",
  narrow: "",
  needed: "",
  locked: false,
});
const makeClaim = (t, p, i, path, ai) => ({
  uid: uuid(),
  t,
  p,
  i,
  path,
  ai,
  r1: newReview(),
  r2: newReview(),
  cons: newReview(),
  evidence: [],
});
const locationOf = (p, i) =>
  doc.type === "PDF" || doc.sample
    ? "s. " + (p + 1) + " · satır " + (i + 1)
    : "Bölüm " + (p + 1) + " · satır " + (i + 1);
const key = (x) => x.p + "-" + x.i;
const lookup = (k) => parts.find((x) => key(x) === k);
const place = (k) => {
  let a = lookup(k);
  return a ? locationOf(a.p, a.i) : "Kaynak yok";
};
const date = (x) =>
  new Date(x).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
const dbReady = new Promise((resolve) => {
  try {
    let r = indexedDB.open("ssat-local-2026", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("studies", { keyPath: "id" });
    r.onsuccess = () => {
      localDb = r.result;
      resolve(true);
    };
    r.onerror = () => resolve(false);
  } catch {
    resolve(false);
  }
});
async function persist(action, value) {
  if (!(await dbReady))
    throw Error("Yerel depolama kapalı. Dışa aktararak kaydedin.");
  return new Promise((ok, no) => {
    let tx = localDb.transaction(
        "studies",
        action === "getAll" ? "readonly" : "readwrite",
      ),
      store = tx.objectStore("studies"),
      r = value === undefined ? store[action]() : store[action](value);
    tx.oncomplete = () => ok(r.result);
    tx.onabort = () => no(Error("Kaydedilemedi. Yerel alanı denetleyin."));
  });
}
function save() {
  if (!doc) return;
  doc.updated = Date.now();
  $("#count").textContent = list.length;
  if (doc.saved) {
    let live = doc,
      snapshot = structuredClone(doc);
    autosave = autosave
      .then(() => persist("put", snapshot))
      .catch((e) => {
        live.saved = false;
        error(e);
      });
  }
}
function resetUI() {
  selected = 0;
  tab = "feedback";
  group = "K";
  actor = "r1";
  focusRow = null;
  parts = splitPages(doc.pages);
}
function openDoc(d) {
  doc = d;
  revision = false;
  resetUI();
  workspace();
  scrollTo(0, 0);
}
function download(name, txt, mime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: mime }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function showReview() {
  $("#ssat").hidden = false;
  document.body.classList.add("reviewing");
  scrollTo(0, 0);
}
function records() {
  $("#count").textContent = list.length;
  const sorted = [...list].sort((a, b) => b.updated - a.updated);
  $("#records").innerHTML = sorted.length
    ? `<h3 style="margin-top:24px">SSAT incelemeleri</h3><div class="list">${sorted.map((d) => `<div class="item"><div><b>${esc(d.name)}</b><div class="muted">v${d.version} · ${d.claims.length} iddia · ${d.saved ? "Bu cihazda" : "Geçici"}</div></div><div class="row">${btn("open:" + d.id, "Aç")}${btn("keep:" + d.id, d.saved ? "Kalıcı kaydı kaldır" : "Kaydet")}${btn("delete:" + d.id, "Sil")}</div></div>`).join("")}</div>`
    : "";
}
function home(rev = false) {
  pageMode = "home";
  revision = rev;
  candidate = null;
  if (!rev) {
    document.body.classList.remove("reviewing");
    $("#ssat").hidden = true;
    view.innerHTML = "";
    draft = null;
    records();
    $("#ekle").scrollIntoView();
    return;
  }
  showReview();
  view.innerHTML = `<div class="import narrow stack"><h2>Yeni sürüm</h2><p>Önceki sürüm korunur. Yeni metindeki iddialar ve kanıtlar yeniden incelenir.</p>
  <div class="tabs"><button class="on" data-do="filemode">Dosya yükle</button><button data-do="textmode">Metin yapıştır</button></div>
  <div id="revDrop" class="drop" role="button" tabindex="0"><h3 id="filename">PDF, DOCX veya TXT dosyanızı buraya bırakın</h3>veya tıklayarak seçin.</div>
  <input id="revFile" type="file" accept=".pdf,.docx,.txt" hidden><textarea hidden id="paste" rows="7" placeholder="Çalışma metni" aria-label="Araştırma metni"></textarea>
  <div class="row"><button id="begin" class="solid" data-do="begin">İncelemeyi başlat</button>${btn("back", "Vazgeç")}</div><div id="state" role="status" class="hint">Yerel inceleme · En fazla 20 MB</div></div>`;
  const drop = $("#revDrop");
  drop.onclick = () => $("#revFile").click();
  drop.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      drop.click();
    }
  };
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add("drag");
  };
  drop.ondragleave = () => drop.classList.remove("drag");
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("drag");
    choose(e.dataTransfer.files[0]);
  };
  $("#revFile").onchange = (e) => choose(e.target.files[0]);
  scrollTo(0, 0);
}
function choose(f) {
  if (!f) return;
  candidate = f;
  $("#filename").textContent = f.name;
  $("#state").textContent = "Dosya seçildi. İncelemeyi başlatabilirsiniz.";
}
async function loadJS(src) {
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => no(Error("Bileşen yüklenemedi."));
    document.head.appendChild(s);
  });
}
export async function readFile(f, progress) {
  if (!f) throw Error("Önce dosya seçin veya metin yapıştırın.");
  if (f.size > 20 * 1024 * 1024) throw Error("Dosya sınırı 20 MB.");
  if (/\.txt$/i.test(f.name)) return [await f.text()];
  if (/\.docx$/i.test(f.name)) {
    if (!window.fflate) await loadJS("assets/fflate.js");
    let tooBig = false;
    const xml = fflate.unzipSync(new Uint8Array(await f.arrayBuffer()), {
      filter: (q) => {
        if (q.name !== "word/document.xml") return false;
        if (q.originalSize > 18e6) {
          tooBig = true;
          return false;
        }
        return true;
      },
    })["word/document.xml"];
    if (!xml || tooBig) throw Error("DOCX ana metni okunamadı veya çok büyük.");
    const dom = new DOMParser().parseFromString(
      new TextDecoder().decode(xml),
      "application/xml",
    );
    if (dom.querySelector("parsererror"))
      throw Error("DOCX belgesi açılamadı.");
    return [
      Array.from(dom.getElementsByTagNameNS("*", "p"), (p) =>
        Array.from(
          p.getElementsByTagNameNS("*", "t"),
          (x) => x.textContent,
        ).join(""),
      ).join("\n"),
    ];
  }
  if (!/\.pdf$/i.test(f.name)) throw Error("PDF, DOCX veya TXT seçin.");
  const pdf = await import("./assets/pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc = new URL(
    "./assets/pdf.worker.min.mjs",
    import.meta.url,
  ).href;
  let task = pdf.getDocument({
      data: new Uint8Array(await f.arrayBuffer()),
      isEvalSupported: false,
      useSystemFonts: true,
    }),
    pages = [];
  try {
    let file = await task.promise;
    if (file.numPages > 400)
      throw Error("En fazla 400 sayfalık bir dosya seçin.");
    for (let i = 1; i <= file.numPages; i++) {
      progress("Sayfa okunuyor · " + i + " / " + file.numPages);
      try {
        let page = await file.getPage(i),
          content = await page.getTextContent();
        let out = "";
        for (const item of content.items)
          if (item.str !== undefined)
            out += item.str + (item.hasEOL ? "\n" : " ");
        pages.push(out.trim());
        page.cleanup();
      } catch {
        pages.push("");
      }
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
let draft;
const queue = [];
function pending() {
  $("#list").innerHTML = queue
    .map(
      (s, i) =>
        `<div class="item"><div><b>${esc(s.name)}</b>${small(s.type + " · " + s.pages.length + " bölüm · Geçici")}</div><div class="row">${btn("inspect:" + i, "İncele")}${btn("discard:" + i, "Kaldır")}</div></div>`,
    )
    .join("");
}
function reviewSource(s) {
  if (!s) return toast("Dosya ekleyin veya çalışma metnini yapıştırın.");
  revision = false;
  setup(s.name, s.pages, s.type);
  draft.studyId = s.id;
  if (s.abstract) draft.abstract = s.abstract;
}
function textStudy() {
  const t = $("#pabs").value.trim();
  if (!t) return queue[0];
  if (t.length < 60) throw Error("En az 60 karakterlik çalışma metni girin.");
  const study = {
    id: uuid(),
    type: "Metin",
    pages: [t],
    name: $("#pname").value.trim() || t.split("\n")[0].slice(0, 90),
  };
  queue.push(study);
  pending();
  $("#pabs").value = "";
  $("#pname").value = "";
  return study;
}
async function addFiles(files) {
  const status = $("#pdfstate");
  $("#assess").disabled = true;
  const failures = [];
  try {
    for (const file of files) {
      try {
        const pages = await readFile(file, (t) => (status.textContent = t));
        const size = pages.join("").trim().length;
        if (size < 60 || size > 1200000)
          throw Error(
            "Okunabilir metin 60–1.200.000 karakter olmalı. Taranmış dosyalarda önce OCR yapın.",
          );
        queue.push({
          id: uuid(),
          name: $("#pname").value.trim() || file.name.replace(/\.[^.]+$/, ""),
          pages,
          type: file.name.split(".").pop().toUpperCase(),
          abstract: $("#pabs").value.trim(),
        });
        $("#pabs").value = "";
        $("#pname").value = "";
        pending();
      } catch (e) {
        failures.push(file.name + " · " + e.message);
      }
    }
    status.textContent =
      failures.join(" / ") || queue.length + " dosya incelemeye hazır.";
  } finally {
    $("#assess").disabled = false;
  }
}
const drop = $("#drop"),
  input = $("#file");
drop.onclick = () => input.click();
drop.onkeydown = (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    input.click();
  }
};
drop.ondragover = (e) => {
  e.preventDefault();
  drop.classList.add("on");
};
drop.ondragleave = () => drop.classList.remove("on");
drop.ondrop = (e) => {
  e.preventDefault();
  drop.classList.remove("on");
  addFiles([...e.dataTransfer.files]);
};
input.onchange = () => {
  addFiles([...input.files]);
  input.value = "";
};
$("#assess").onclick = () => {
  try {
    reviewSource(textStudy());
  } catch (e) {
    error(e);
  }
};
function setup(name, pages, type, sample = 0) {
  let text = pages.join("\n");
  if (text.trim().length < 60)
    throw Error(
      "Okunabilir metin yetersiz. Taranmış dosyayı metne dönüştürün veya en az 60 karakter yapıştırın.",
    );
  if (text.length > 1200000)
    throw Error(
      "Yerel sınır 1.200.000 karakter. Belgeyi bölümler hâlinde ekleyin.",
    );
  let info = detect(text),
    ps = splitPages(pages),
    claims = extract(ps);
  if (!claims.length) {
    let x = ps.find((x) => x.t.length > 15) || ps[0];
    claims = [{ ...x }];
    info.uncertain = true;
  }
  if (sample === 2)
    claims.sort(
      (a, b) => Number(b.t.includes("kalıcı")) - Number(a.t.includes("kalıcı")),
    );
  let sparse = pages.filter((x) => x.trim().length < 40).length;
  draft = { name, pages, type, sample, claims };
  showReview();
  pageMode = "setup";
  view.innerHTML = `<section class="narrow stack">${btn("cancel", "← Geri", "crumb", 'style="justify-self:start"')}<div>${meta("01 / Kapsam")}<h1>İncelemeyi yapılandırın</h1><div class="muted">${type} · ${type === "PDF" || sample ? pages.length + " sayfa · " : ""}${text.length.toLocaleString("tr-TR")} karakter · ${claims.length} aday metin</div></div>
 ${sparse ? call(sparse + " sayfada az veya hiç metin yok. Bu sayfalar için belgeyi kontrol edin. OCR yapılmadı.", true) : ""}
 ${type === "DOCX" ? call("DOCX ana metni okunur. Sayfa düzeni, dipnot ve görseller dahil değildir.") : ""}
 <div class="panel stack"><label>Çalışma adı<input id="name" maxlength="220" value="${esc(name)}"></label><div class="grid2"><label>Araştırma deseni${sel("path", routes, info.path)}</label><label>Belge türü${sel("kind", { study: "Birincil araştırma", plan: "Araştırma önerisi", other: "Derleme veya özel yöntem" }, "study")}</label></div>
 ${small("Yerel desen eşleştirmesi · " + (info.signal || "Belirleyici terim bulunamadı.") + (info.uncertain ? " Seçimi özellikle kontrol edin." : " Yönteme göre düzeltebilirsiniz."))}
 <label><input id="ai" type="checkbox" ${info.hint ? "checked" : ""}>Araştırmada kullanılan yapay zekâ bulguları etkiliyor (+6 madde)</label>
 <label><input type="checkbox" id="dual">İki değerlendiriciyle çalış ve ilk kararlar kilitlenene kadar otomatik yorumları gizle</label>
 <label><input type="checkbox" id="keep">Bu tarayıcıda makale metnini ve değerlendirmeyi sakla</label></div>
 <div class="panel stack"><div><h2>Hangi iddiaları inceleyeceksiniz?</h2>${small("Türkçe ve İngilizce dil kalıplarıyla bulunan adayları kontrol edin. Kaynak içinden daha sonra da ekleyebilirsiniz.")}</div>
 ${claims.map((x, i) => `<label class="tint"><input type="checkbox" name="claim" value="${i}" ${i === 0 ? "checked" : ""}>${esc(x.t.slice(0, 750))}${x.t.length > 750 ? "…" : ""}</label>`).join("")}
 <label>Ek iddia veya araştırma sorusu<textarea id="manual" rows="2" placeholder="İsteğe bağlı"></textarea></label></div>
 ${btn("start", "Çalışma alanını aç →", "solid")}</section>`;
  scrollTo(0, 0);
}
function start() {
  if ($("#kind").value === "other")
    throw Error(
      "Bu sürüm birincil araştırmaları ve araştırma planlarını kapsar. Derleme veya özel desen için kılavuza bakın.",
    );
  let chosen = Array.from(
    document.querySelectorAll("[name=claim]:checked"),
    (n) => draft.claims[n.value],
  );
  if ($("#manual").value.trim())
    chosen.push({ t: $("#manual").value.trim(), p: -1, i: -1 });
  if (!chosen.length) throw Error("En az bir iddia seçin veya yazın.");
  const path = $("#path").value,
    ai = $("#ai").checked;
  const d = {
    ...draft,
    name: $("#name").value.trim() || draft.name,
    id: uuid(),
    version: revision ? doc.version + 1 : 1,
    parent: revision ? doc.id : null,
    kind: $("#kind").value,
    dual: $("#dual").checked,
    saved: $("#keep").checked,
    updated: Date.now(),
    claims: chosen.map((x) => makeClaim(x.t, x.p, x.i, path, ai)),
  };
  const position = queue.findIndex((s) => s.id === d.studyId);
  if (position >= 0) {
    queue.splice(position, 1);
    pending();
    $("#pdfstate").textContent = "";
  }
  list.unshift(d);
  draft = null;
  openDoc(d);
  save();
}
function library() {
  dialog(
    "Çalışmalarım",
    `<div class="stack">${small("Kayıtlar bu tarayıcıya aittir. Geçici çalışmalar sayfa kapatıldığında veya yenilendiğinde silinir.")}
 ${
   [...list]
     .sort((a, b) => b.updated - a.updated)
     .map(
       (d) =>
         `<div class="linebox"><b>${esc(d.name)}</b>${small("v" + d.version + " · " + date(d.updated) + " · " + (d.saved ? "Bu cihazda" : "Geçici"))}<div class="row pt">${btn("open:" + d.id, "Aç", "dark smallbtn")}${btn("keep:" + d.id, d.saved ? "Kalıcı kaydı kaldır" : "Cihaza kaydet", "outline smallbtn")}${btn("delete:" + d.id, "Sil", "danger smallbtn")}</div></div>`,
     )
     .join("") || call("Henüz çalışma eklemediniz.")
 }${btn("home", "Yeni inceleme", "solid")}</div>`,
  );
}
function guide() {
  dialog(
    "SSAT 2026 kılavuzu",
    `<div class="stack">
 ${call("54 madde · 9 modül · 12 boyut. SSAT bir editöryal karar destek aracıdır. Geçerliği ve değerlendiriciler arası güvenirliği ampirik olarak sınanmadı.")}
 <p>Metni ekleyin ve deseni doğrulayın. Her iddia için kanıtı kaynak metinden seçin. “Ölçütler” bölümünde yanıtı, raporlamayı ve gerekçeyi kaydedin. “Karar” bölümünde savunulabilir ifadeyi yazın. Tamamlanmamış kayıtlar raporda taslak kalır.</p>
 <div>${Object.entries(answers)
   .map(([k, v]) => `<b>${k}</b> ${v}`)
   .join(" · ")}</div>
 ${small("Y ve N doğrudan, PY ve PN dolaylı kanıta dayanır. NI için hangi bilginin eksik olduğunu, NA için neden uygulanamadığını yazın. Bilgi eksikliğini yöntem hatası saymayın.")}
 <div>${Object.entries(modules)
   .map(
     ([k, [t, lead, source]]) =>
       `<details><summary>${k} · ${esc(t)}</summary><p>${esc(lead)}</p>${items
         .filter((r) => r[0][0] === k)
         .map(([i, d, q]) => `<p class="muted"><b>${i}</b> ${esc(q)}</p>`)
         .join("")}${small(source.split("•")[0])}</details>`,
   )
   .join("")}</div>
 <p>Birincil araştırma dışındaki yayınlarda uzmanlık araçlarını kullanın. SSAT toplam not, etik uygunluk veya yayın kabul kararı üretmez.</p>
 <div>Prof. Dr. Mehmet Fırat · Mitranlil AI kurucusu<br><a href="mailto:mfirat@anadolu.edu.tr">mfirat@anadolu.edu.tr</a><br><a href="https://orcid.org/0000-0001-8707-5918" target="_blank" rel="noopener">ORCID 0000-0001-8707-5918</a></div><a href="SSAT-2026.pdf?v=5" target="_blank" rel="noopener">Teknik white paper →</a></div>`,
  );
}
function privacy() {
  dialog(
    "Veri ve gizlilik",
    `<div class="stack"><p><b>Yerel inceleme.</b> PDF, TXT ve DOCX dosyaları bu sayfada tarayıcınızda işlenir. Dosya çözümleyicileri ve yazı tipleri aynı siteden yüklenir. Metin yerel analizde sunucuya gönderilmez.</p>
 <p><b>Kayıt.</b> Varsayılan çalışma bellektedir. Kaydetmeyi seçerseniz metin, varsa alıntılar, yorumlar ve sürümler bu tarayıcıdaki IndexedDB’de tutulur. Bulut hesabı değiştirmek bunları gizlemez. Ortak cihazda kaydetmeyin. “Çalışmalarım” bölümünden her sürümü ayrı silin.</p>
 <p><b>Hesap ve bulut.</b> Giriş ve kayıt Supabase üzerinden yapılır. “Hesabıma kaydet” raporun bir kopyasını hesabınıza gönderir. İddialar, seçili alıntılar, kararlar ve yapay zekâ yorumları hassas bilgi taşıyabilir. Hesap raporlarını “Raporlarım” içinden silin. Yerel kopyalar ve dışa aktarımlar ayrı kalır.</p>
 <p><b>Groq.</b> Onayladığınız iddia, kaynak parçaları, desen, belge türü ve modül soruları Supabase üzerinden Groq’a gider. Kimlik bilgilerini ayıklayın. Kurum ve veri paylaşma izinlerinizi kontrol edin. Günlük istek sayacı belge metni içermez.</p>
 <p><b>İki değerlendirici.</b> Bu özellik aynı cihazda sıralı çalışır. Görsel gizleme hesap veya kimlik doğrulaması değildir. Paylaşılan cihazdaki kişiler kaydedilen verilere erişebilir.</p><a href="assets/NOTICE.txt" target="_blank" rel="noopener">Yazılım lisansları →</a></div>`,
  );
}
const both = () => claim().r1.locked && claim().r2.locked;
const blind = () => doc.dual && !both();
const status = (r) =>
  r.locked ? "Kilitli" : r.decision ? "Taslak" : "İncelemede";
const tabNames = {
  feedback: "Geri bildirim",
  criteria: "Ölçütler",
  decision: "Karar",
};
function workspace() {
  showReview();
  pageMode = "work";
  let q = claim(),
    r = review();
  if (!rows().some((x) => x[0][0] === group)) group = "K";
  view.innerHTML = `<div class="row between toolbar">
 <div><div class="row">${btn("home", "← Çalışma listesi", "crumb")}<span class="pill">v${doc.version}</span>${small(doc.saved ? "Cihazda kayıtlı" : "Geçici · kaydedilmedi")}</div><h1>${esc(doc.name)}</h1><div class="hint">${doc.sample ? "Kurgusal örnek · " : ""}${doc.kind === "plan" ? "Araştırma planı · " : ""}${doc.type} · ${doc.pages.join("").length.toLocaleString("tr-TR")} karakter · ${doc.claims.length} iddia</div></div>
 <div class="row">${btn("keep:" + doc.id, doc.saved ? "Kaydı yönet" : "Kaydet")}${btn("revise", "Yeni sürüm")}${btn("report", "Raporu aç →", "dark")}</div></div>
 <div class="work">
 <aside class="panel reader"><div class="row between"><h2 style="margin:0">Kaynak metin</h2>${btn("coverage", "Kapsam", "outline smallbtn")}</div>${small("Bir cümleye dokunarak kanıt veya yeni iddia ekleyin.")}<div class="row pt"><input class="flex" type="search" id="search" placeholder="Metinde ara…" aria-label="Kaynak metinde ara">${btn("jump", "İddiaya git", "outline smallbtn")}</div>${doc.abstract ? `<details><summary>Eklenen özet</summary><p>${esc(doc.abstract)}</p></details>` : ""}<div class="source" id="source"></div></aside>
 <div class="stack"><section class="panel"><div class="row between">${meta("İddia " + (selected + 1) + " / " + doc.claims.length)}${btn("add", "+ İddia ekle", "outline smallbtn")}</div>
 ${doc.claims.length > 1 ? sel("chooseClaim", Object.fromEntries(doc.claims.map((c, i) => [i, i + 1 + ". " + c.t.slice(0, 92)])), String(selected)) : ""}
 <div class="claim">${esc(q.t)}</div>
 <div class="row"><span class="badge">${esc(routes[q.path])}${q.ai ? " + A" : ""}</span>${small(rows().length + " ölçüt · " + (q.p < 0 ? "Yazar girişi" : locationOf(q.p, q.i)))}${btn("edit", "Düzenle", "smallbtn outline")}</div>
 ${
   doc.dual
     ? `<div class="row pt">${Object.entries(roles)
         .map(([k, t]) =>
           btn(
             "actor:" + k,
             t + (q[k].locked ? " ✓" : ""),
             actor === k ? "dark smallbtn" : "smallbtn outline",
             k === "cons" && !both() ? "disabled" : "",
           ),
         )
         .join(
           "",
         )}</div>${small(blind() ? "Sıralı mod · iki ilk yanıt kilitlenene kadar otomatik yorumlar gizli." : "İlk yanıtlar kilitli. Uzlaşı için iki kayıt karşılaştırılabilir.")}`
     : ""
 }</section>
 <div class="panel" id="review"><div class="tabs sub">${Object.entries(tabNames)
   .map(([k, t]) =>
     btn(
       "tab:" + k,
       t + (k === "criteria" ? " " + progress(r) + "/" + rows().length : ""),
       tab === k ? "on" : "",
     ),
   )
   .join("")}</div><div id="tab"></div></div></div></div>`;
  $("#search").oninput = (e) => reader(e.target.value);
  if ($("#chooseClaim"))
    $("#chooseClaim").onchange = (e) => {
      selected = +e.target.value;
      actor = "r1";
      tab = "feedback";
      workspace();
    };
  reader();
  drawTab();
  if (q.p >= 0) jump(key(q), false);
}
let filtered = [],
  shown = 0;
function reader(term = "") {
  filtered = term ? parts.filter((x) => norm(x.t).includes(norm(term))) : parts;
  shown = 0;
  $("#source").innerHTML = "";
  appendSource();
}
function appendSource() {
  let until = Math.min(filtered.length, shown + 120);
  $("#more")?.remove();
  let text = "";
  for (let j = shown; j < until; j++) {
    let x = filtered[j],
      k = key(x);
    if (!j || filtered[j - 1].p !== x.p)
      text += `<span class="loc">${esc(locationOf(x.p, x.i).split(" · ")[0])}</span>`;
    text += `<button class="line ${k === key(claim()) ? "selected" : ""}" data-do="pick:${k}" id="s${k}">${esc(x.t)}</button>`;
  }
  shown = until;
  $("#source").insertAdjacentHTML(
    "beforeend",
    text +
      (until < filtered.length
        ? btn("more", "Daha fazla göster", "outline full", 'id="more"')
        : "") +
      (!until ? small("Eşleşme yok.") : ""),
  );
}
function jump(k, scroll = true) {
  if (!lookup(k)) return toast("Bu iddia elle girildi. Metinden kanıt seçin.");
  if ($("#search").value) {
    $("#search").value = "";
    reader();
  }
  while (!$("#s" + k) && shown < filtered.length) appendSource();
  let t = $("#s" + k),
    s = $("#source");
  s.querySelectorAll(".selected").forEach((x) =>
    x.classList.remove("selected"),
  );
  t.classList.add("selected");
  s.scrollTop +=
    t.getBoundingClientRect().top - s.getBoundingClientRect().top - 55;
  if (scroll && innerWidth < 781) s.closest("aside").scrollIntoView();
}
function progress(r) {
  return rows().filter(([id]) => valid(r.rows[id])).length;
}
function drawTab() {
  $("#tab").innerHTML =
    tab === "feedback"
      ? feedback()
      : tab === "criteria"
        ? criteria()
        : decision();
  wireFields();
}
function findings(q, interactive = true) {
  let issues = scan(parts, q);
  if (!issues.length) return "";
  return (
    '<div class="stack compact">' +
    meta("Metinle eşleşen kontroller") +
    small(
      "Çalışma genelindeki eşleşmeler. Seçili iddiayla ilgisini doğrulayın.",
    ) +
    issues
      .map(
        (x) =>
          `<div class="tint printrow"><b>${x.id} · ${esc(x.name)}</b><p class="muted">${esc(x.text)}</p><div class="quote">${esc(lookup(x.source).t.slice(0, 300))}${lookup(x.source).t.length > 300 ? "…" : ""}</div>${interactive ? btn("loc:" + x.source, place(x.source) + " →", "smallbtn") + btn("pick:" + x.source + ":" + x.id, "Kanıtı incele", "smallbtn") : small(place(x.source))}</div>`,
      )
      .join("") +
    "</div>"
  );
}
function example(q) {
  return doc.sample &&
    samples[doc.sample - 1][2].at(-1).split("\n").at(-1) === q.t
    ? [
        "Örnek düzeltme · Geçerli yanıt veren 500 öğrencinin 400’ü (%80) memnun olduğunu bildirdi. 1.000 davetlinin tamamı için sonuç belirsizdir.",
        "Örnek düzeltme · Sekizinci haftada ortalama fark 4 puandı. Akran desteği olası bir açıklamadır. Kalıcılık ve nedensel aracılık sınanmadı.",
        "Örnek düzeltme · İki öğrenci çevrim içi ortamda daha rahat olduğunu belirtirken üç öğrenci bağlantı güçlüğünden söz etti.",
      ][doc.sample - 1]
    : "";
}
function feedback() {
  const q = claim();
  if (blind())
    return `<div class="stack">${call("İlk değerlendirmenizi yardım almadan yapın. Her iki kayıt da kilitlendikten sonra yorumlar ve uyum bilgisi açılır.")}${btn("tab:criteria", "Ölçütleri aç", "solid")}</div>`;
  return `<div class="stack">${aiView(q)}${findings(q)}${meta("Yerel metin taraması")}
 ${small("Dil kalıplarından üretilen kontrol sorularıdır. Bir sorun bulunduğu anlamına gelmez.")}
 ${tips(q.t, q.path)
   .map(
     (x) =>
       `<div class="linebox"><div class="row mb"><span class="badge">${x.id}</span><b>${x.name}</b></div><p>${x.why}</p><p class="muted">${x.action}</p>${btn("criterion:" + x.id, "Ölçüt ve kanıtı incele →", "smallbtn outline")}</div>`,
   )
   .join("")}
 ${example(q) ? call(example(q)) : ""}
 ${ratioBox()}<div>${meta("İddia kanıtları")}${evidence(q.evidence, "claim")}${small("Kaynak metinden bir cümle seçerek bu iddiaya bağlayın.")}</div>
 <div class="tint stack">${meta("SSAT · İsteğe bağlı yapay zekâ incelemesi")}${small("Seçtiğiniz modüldeki altı soru için kaynakla karşılaştırabileceğiniz bir yorum alın. Belgeyi göndermeden önce paylaşılacak metni siz seçersiniz.")}${btn("cloud", "Modülü ve metni seç")}</div>
 ${btn("tab:criteria", "Ölçütlere geç →", "solid")}</div>`;
}
function ratioBox() {
  if (
    !["B", "M-B"].includes(claim().path) &&
    !/%|yüzde|percent/.test(claim().t)
  )
    return "";
  let a = claim().ratio || [];
  return `<details><summary>Oran ve eksik yanıt sınırları</summary><div class="stack">${small("İkili sonuç ve kişi başına tek yanıt için kaynak sayılarını girin.")}
 ${["Olumlu yanıt", "Geçerli yanıt", "Uygun toplam kişi"].map((x, i) => `<label>${x}<input type="number" min="0" id="num${i}" value="${esc(a[i])}" ${review().locked ? "disabled" : ""}></label>`).join("")}
 ${review().locked ? "" : btn("calc", "Hesapla ve kaydet")}<div id="result">${a.length ? esc(ratio(a)) : ""}</div></div></details>`;
}
function ratio([a, b, n]) {
  let p = (x) =>
    (x * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
  return `${a} / ${b} = %${p(a / b)}. ${n - b} bilinmeyen yanıtla ${n} kişi için uç sınırlar %${p(a / n)} – %${p((a + n - b) / n)}. Bu bir güven aralığı değildir.`;
}
const evidenceRoles = asMap(["Bağlamsal", "Destekleyici", "Çelişen"]);
function linkInfo(owner, k) {
  const meta = owner?.links?.[k];
  return [meta?.relation, meta?.location, meta?.reason]
    .filter(Boolean)
    .join(" · ");
}
function quoteLine(owner, k) {
  return [place(k), linkInfo(owner, k), lookup(k)?.t]
    .filter(Boolean)
    .join(" · ");
}
function evidenceOwner(id) {
  return id === "claim" ? claim() : review().rows[id];
}
function evidence(arr = [], id) {
  return arr
    .map(
      (k) =>
        `<div class="tint pt"><div class="row between">${btn("loc:" + k, place(k) + " →", "smallbtn")}${review().locked ? "" : btn("pick:" + k + ":" + id, "Düzenle", "smallbtn") + btn("remove:" + id + ":" + k, "Kaldır", "smallbtn danger")}</div>${small(linkInfo(evidenceOwner(id), k))}<div class="quote">${esc(lookup(k)?.t)}</div></div>`,
    )
    .join("");
}
const labels = { a: "Yöntem", r: "Raporlama", note: "Gerekçe, kaynak ve etki" };
function criteria() {
  const r = review(),
    groups = [...new Set(rows().map((x) => x[0][0]))];
  return `<div class="row compact mb">${groups.map((k) => btn("module:" + k, k + " · " + rows().filter(([i]) => i[0] === k && valid(r.rows[i])).length + "/6", k === group ? "dark smallbtn" : "outline smallbtn")).join("")}</div>
 <h3>${esc(modules[group][0])}</h3>${small(modules[group][1])}
 <div class="pt">${rows()
   .filter(([id]) => id[0] === group)
   .map(([id, d, q, y, n]) => {
     const a = r.rows[id] || {},
       hits = blind() ? [] : findFor(id, parts),
       lock = r.locked ? "disabled" : "";
     return `<details id="m${id}" ${focusRow === id ? "open" : ""}><summary><span class="badge">${id}${valid(a) ? " ✓" : ""}</span> ${esc(q)}</summary><div class="stack">
 ${meta(d + " / " + dimensions[+d.slice(1) - 1])}
 <div class="tint"><b>Olumlu kanıt örneği</b>${small(y)}<div class="spacer"></div><b>Karşı örnek</b>${small(n)}</div>
 ${actor === "cons" ? compare(id) : ""}
 ${hits.length ? `<div>${small("Metinde geçen ilgili ifadeler · doğrulanmamış adaylar")}${hits.map((x) => btn("pick:" + key(x) + ":" + id, locationOf(x.p, x.i) + " · " + x.t.slice(0, 110) + "…", "outline smallbtn pt")).join("")}</div>` : ""}
 <div class="grid2">${["a", "r"].map((f) => `<label>${labels[f]}<select data-id="${id}" data-f="${f}" ${lock}>${opts({ "": "Seçin", ...(f === "a" ? answers : asMap(["Açık", "Kısmi", "Yok", "NA"])) }, a[f] || "")}</select></label>`).join("")}</div>
 <label>${labels.note}<textarea data-id="${id}" data-f="note" ${lock} rows="3">${esc(a.note)}</textarea></label>
 <div>${meta("Bağlı kanıtlar")}${evidence(a.e, id)}</div>
 ${lock ? "" : btn("find:" + id, "Kaynak metinden kanıt seç")}
 ${small("Y, PY, PN ve N için kaynak bağlayın. NI için eksik bilgiyi yazın. NA ise iki alanı da NA seçip gerekçelendirin.")}
 <div id="status${id}" class="tag">${valid(a) ? "Kayıt tam" : "Kayıt eksik"}</div></div></details>`;
   })
   .join("")}</div>
 <div class="row between pt">${btn("nextgroup", groups.at(-1) === group ? "Karara geç →" : "Sonraki modül →", "solid")}${small(status(r))}</div>`;
}
function compare(id) {
  return ["r1", "r2"]
    .map((k) => {
      let a = claim()[k].rows[id];
      return `<div class="tint"><b>${roles[k]} · ${esc(a?.a)} / ${esc(a?.r)}</b><p>${esc(a?.note)}</p>${(a?.e || []).map((x) => btn("loc:" + x, place(x), "smallbtn outline") + small(linkInfo(a, x))).join("")}</div>`;
    })
    .join("");
}
function stats(q) {
  const a = agreement(
    active(q.path, q.ai).map(([id]) => [q.r1.rows[id]?.a, q.r2.rows[id]?.a]),
  );
  return a.n
    ? `İlk yanıtlar · ${a.n} çift · %${(a.po * 100).toFixed(1)} uyum · κ ${a.k === null ? "tanımsız" : a.k.toFixed(3)} · ${active(q.path, q.ai).length - a.n} dışlama (NA). Uyum doğruluk ölçüsü değildir.`
    : "Karşılaştırılabilir yanıt çifti yok.";
}
const decisionFields = {
  reason: "Bilimsel gerekçe ve ölçüt kodları",
  narrow: "Savunulabilir ifade veya düzeltme",
  needed: "Eksik bilgi, itiraz veya kararı değiştirecek kanıt",
};
function choices() {
  return doc.kind === "plan"
    ? ["Plan açık", "Ayrıntı gerekli", "Yeniden tasarım gerekli"]
    : verdicts;
}
function decision() {
  let r = review(),
    q = claim(),
    missing = rows().filter(([id]) => !valid(r.rows[id]));
  return `<div class="stack">${both() ? call(stats(q)) : ""}${actor === "cons" ? ["r1", "r2"].map((k) => call(roles[k] + " · " + q[k].decision + " — " + q[k].reason + " " + q[k].narrow + " " + q[k].needed)).join("") : ""}
 ${missing.length ? `<div>${small(missing.length + " eksik kayıt. Düzenlemek için kodu seçin.")}<div class="row compact pt">${missing.map(([id]) => btn("criterion:" + id, id, "smallbtn outline")).join("")}</div></div>` : call("Seçili maddeler tamamlandı. Kararı kanıta göre gerekçelendirin.")}
 ${small(doc.kind === "plan" ? "Yalnız planlanan işlemlerin açıklığını değerlendirin." : "Kritik kusur için belgeli sorun, zorunlu bağlantıya etkisi ve bağımsız desteğin yokluğunu birlikte gösterin. Eksik bilgi tek başına kusur değildir.")}
 <label>Karar<select data-field="decision" ${r.locked ? "disabled" : ""}>${opts({ "": "Karar seçin", ...asMap(choices()) }, r.decision)}</select></label>
 ${Object.entries(decisionFields)
   .map(
     ([f, t]) =>
       `<label>${t}<textarea rows="3" data-field="${f}" ${r.locked ? "disabled" : ""}>${esc(r[f])}</textarea></label>`,
   )
   .join("")}
 ${r.locked ? call("Kayıt kilitlendi. Değişiklik için yeni sürüm açın.") : btn("lock", "İncelemeyi kilitle", "solid")}
 ${btn("report", "Taslak ve kararları görüntüle")}</div>`;
}
function wireFields() {
  view.querySelectorAll("[data-f],[data-field]").forEach(
    (el) =>
      (el.oninput = () => {
        let r = review(),
          { id, f, field } = el.dataset;
        if (r.locked) return;
        if (field) r[field] = el.value;
        else {
          let a = (r.rows[id] ??= { e: [] });
          a[f] = el.value;
          $("#status" + id).textContent = valid(a)
            ? "Kayıt tam"
            : "Kayıt eksik";
          $("#m" + id + " summary span").textContent =
            id + (valid(a) ? " ✓" : "");
          $('[data-do="module:' + group + '"]').textContent =
            group +
            " · " +
            rows().filter(([k]) => k[0] === group && valid(r.rows[k])).length +
            "/6";
          $('[data-do="tab:criteria"]').textContent =
            "Ölçütler " + progress(r) + "/" + rows().length;
        }
        save();
      }),
  );
}
import { db, request, verifiedQuote } from "./cloud.js?v=5";
let session = null;
function setUser(next) {
  const changed = session?.user.id !== next?.user.id;
  session = next;
  $("#acct").innerHTML = next
    ? btn("history", "Raporlarım") + btn("logout", "Çıkış")
    : btn("login", "Giriş yap") + btn("signup", "Kayıt ol", "pri");
  if (changed && dlg.open) dlg.close();
}
if (db) {
  db.auth.onAuthStateChange((event, s) => {
    setUser(s);
    if (event === "PASSWORD_RECOVERY") auth("newpass");
  });
}
function auth(mode) {
  const names = {
    login: "Giriş yap",
    signup: "Kayıt ol",
    reset: "Sıfırlama bağlantısı gönder",
    newpass: "Yeni şifreyi kaydet",
  };
  const base = new URL("./", location.href).href;
  dialog(
    names[mode],
    `<form id="access" class="stack">
 ${mode === "newpass" ? "" : '<label>E-posta<input type="email" id="mail" autocomplete="email" required></label>'}
 ${mode === "reset" ? "" : `<label>Şifre<input type="password" id="pass" minlength="${mode === "login" ? 1 : 8}" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required></label>`}
 ${mode === "signup" ? '<label><input type="checkbox" required> E-posta adresimin SSAT hesabı açılması için Supabase üzerinde saklanmasını kabul ediyorum.</label>' : ""}
 <button class="pri">${names[mode]}</button>
 <div class="row">${mode === "login" ? btn("signup", "Kayıt ol") + btn("reset", "Şifremi unuttum") : btn("login", "Giriş yap")}</div></form>`,
  );
  $("#access").onsubmit = async (e) => {
    e.preventDefault();
    const b = e.submitter;
    b.disabled = true;
    const email = $("#mail")?.value.trim(),
      password = $("#pass")?.value;
    try {
      const { error: err } =
        mode === "login"
          ? await db.auth.signInWithPassword({ email, password })
          : mode === "signup"
            ? await db.auth.signUp({
                email,
                password,
                options: { emailRedirectTo: base },
              })
            : mode === "reset"
              ? await db.auth.resetPasswordForEmail(email, { redirectTo: base })
              : await db.auth.updateUser({ password });
      if (err)
        throw Error(
          err.status === 429
            ? "Çok sık denediniz. Biraz bekleyin."
            : mode === "login"
              ? "E-posta, şifre ve hesap doğrulamasını kontrol edin."
              : "İşlem tamamlanamadı. Bilgilerinizi kontrol edin.",
        );
      dlg.close();
      toast(
        mode === "reset" || (mode === "signup" && !session)
          ? "E-posta kutunuzu kontrol edin."
          : "İşlem tamamlandı.",
      );
    } catch (e) {
      error(e);
    } finally {
      b.disabled = false;
    }
  };
}
async function historyList() {
  if (!session) return auth("login");
  const uid = session.user.id;
  const { data, error: err } = await db
    .from("ssat_reports")
    .select("id,title,created_at")
    .eq("owner_id", uid)
    .order("created_at", { ascending: false });
  if (uid !== session?.user.id) return;
  if (err)
    throw Error(
      "Hesap raporları açılamadı. SSAT veritabanı kurulumunu kontrol edin.",
    );
  dialog(
    "Raporlarım",
    small(session.user.email) +
      `<div class="stack">${data.map((r) => `<div class="linebox"><b>${esc(r.title)}</b>${small(date(r.created_at))}<div class="row">${btn("fetchreport:" + r.id, "Görüntüle")}${btn("fetchjson:" + r.id, "JSON")}${btn("erase:" + r.id, "Sil", "danger")}</div></div>`).join("") || small("Hesabınızda kayıtlı rapor yok. Rapor ekranından bir kopya kaydedebilirsiniz.")}</div>`,
  );
}
async function retrieve(id, op) {
  if (!session) return auth("login");
  const uid = session.user.id;
  if (op === "erase") {
    if (
      !confirm("Bu rapor hesabınızdan silinsin mi? Yerel çalışma etkilenmez.")
    )
      return;
    const { error: err } = await db
      .from("ssat_reports")
      .delete()
      .eq("id", id)
      .eq("owner_id", uid);
    if (err) throw Error("Rapor silinemedi.");
    return historyList();
  }
  const { data, error: err } = await db
    .from("ssat_reports")
    .select("title,report")
    .eq("owner_id", uid)
    .eq("id", id)
    .single();
  if (uid !== session?.user.id) return;
  if (err) throw Error("Rapor açılamadı.");
  if (op === "fetchjson")
    return download(
      "SSAT-" + id + ".json",
      JSON.stringify(data.report, null, 2),
      "application/json",
    );
  dialog(
    data.title,
    `<div class="stack">${data.report.claims
      .map(
        (q) =>
          `<div class="linebox"><b>${esc(q.t)}</b><p>${esc((data.report.dual ? q.cons : q.r1)?.decision || "Taslak")}</p>${(q.signals || []).map((x) => small(x.text)).join("")}${aiView(q, false)}${(
            q.ratings || []
          )
            .filter((a) => a.answer || a.note)
            .map(
              (a) =>
                `<p>${esc(a.id)} · ${esc(a.role)} · ${esc(a.answer)}<br>${esc(a.note)}</p>`,
            )
            .join("")}</div>`,
      )
      .join(
        "",
      )}<div class="row">${btn("history", "Geri")}${btn("fetchjson:" + id, "Tüm kaydı indir")}</div></div>`,
  );
}
async function uploadReport() {
  if (!session) return auth("login");
  if (
    pageMode !== "report" ||
    !confirm(
      "İddialar, seçilen alıntılar, kararlar ve varsa yapay zekâ yorumları Supabase hesabınıza kaydedilecek. Kaynak dosyası yüklenmez. Devam edilsin mi?",
    )
  )
    return;
  const report = exportData("object");
  if (new Blob([JSON.stringify(report)]).size > 2000000)
    throw Error("Rapor hesap sınırını aşıyor. Yerel JSON çıktısını alın.");
  const { error: err } = await db
    .from("ssat_reports")
    .insert({ title: doc.name.slice(0, 220), report });
  if (err)
    throw Error(
      "Rapor kaydedilemedi. SSAT veritabanı kurulumunu ve oturumu kontrol edin.",
    );
  toast("Rapor hesabınıza kaydedildi.");
}
function aiView(q, interactive = true) {
  return Object.values(q.assistance || {})
    .map(
      (res) =>
        `<div class="linebox"><b>${esc(res.group)} · Yapay zekâ incelemesi</b>${small(res.model + " · " + date(res.at))}<p>${esc(res.rewrite)}</p>${res.rows.map((r) => `<details><summary>${esc(r.id)} · ${esc(items.find((x) => x[0] === r.id)?.[2])}</summary><p>${esc(r.comment)}</p>${r.quote ? `<div class="quote">${esc(r.quote)}</div>` : small("Tekil kaynak eşleşmesi doğrulanamadı.")}<p>${esc(r.action)}</p>${interactive ? btn("criterion:" + r.id, "Ölçütü aç", "smallbtn") : ""}</details>`).join("")}</div>`,
    )
    .join("");
}
function previewAI() {
  if (blind()) return;
  if (!session) return auth("login");
  const q = claim(),
    groups = [...new Set(rows().map((x) => x[0][0]))];
  if (q.t.length > 1000)
    throw Error(
      "Yapay zekâ incelemesi için en fazla 1.000 karakterlik bir iddia seçin.",
    );
  dialog(
    "SSAT · Yapay zekâ incelemesi",
    `<div class="stack">${small("Seçili modülün altı sorusu, desen ve belge türü ile aşağıdaki iddia ve metin Supabase üzerinden Groq’a gönderilir. Kimlik bilgilerini çıkarın. Yorumlar yanıtlarınızı değiştirmez.")}
 <div class="quote">${esc(q.t)}</div><label>Modül${sel("aiGroup", Object.fromEntries(groups.map((k) => [k, k + " · " + modules[k][0]])), groups[0])}</label>
 <label>Gönderilecek kaynak parçaları<textarea id="excerpt" rows="8" maxlength="5500"></textarea></label>
 ${small("60–5.500 karakter. Seçimi düzenleyebilirsiniz. Modülü değiştirirseniz metin yeniden seçilir.")}
 <label><input type="checkbox" id="consent"> Bu metni paylaşmaya yetkiliyim ve aktarımı onaylıyorum.</label>
 ${btn("send", "Groq ile incele", "solid")}</div>`,
  );
  function excerpts() {
    const g = $("#aiGroup").value,
      reviewRows = rows().filter(([id]) => id.startsWith(g));
    const refs = [
      ...q.evidence,
      ...reviewRows.flatMap(([id]) => review().rows[id]?.e || []),
    ];
    const relevant = [
      ...refs.map(lookup),
      lookup(key(q)),
      ...reviewRows.flatMap(([id]) => findFor(id, parts)),
      ...scan(parts, q).map((e) => lookup(e.source)),
      ...parts.slice(0, 12),
    ];
    const set = new Set(relevant.filter(Boolean).map((x) => x.t));
    $("#excerpt").value =
      doc.pages.join("\n").length <= 5500
        ? doc.pages.join("\n")
        : [...set].join("\n").slice(0, 5500);
    $("#consent").checked = false;
  }
  $("#aiGroup").onchange = excerpts;
  $("#excerpt").oninput = () => ($("#consent").checked = false);
  excerpts();
}
async function sendAI(button) {
  if (blind() || loading || !$("#consent")?.checked)
    throw Error("Metni kontrol edip aktarımı onaylayın.");
  const target = doc,
    q = claim(),
    context = $("#excerpt").value.trim(),
    group = $("#aiGroup").value,
    user = session?.user.id;
  if (context.length < 60 || context.length > 5500)
    throw Error("60–5.500 karakterlik bir kaynak metin seçin.");
  if (
    q.assistance?.[group] &&
    !confirm("Bu modül için önceki yapay zekâ yorumu değiştirilsin mi?")
  )
    return;
  loading = true;
  button.disabled = true;
  button.textContent = "İnceleniyor…";
  try {
    const res = await request({
      claim: q.t,
      context,
      path: q.path,
      kind: doc.kind,
      ai: q.ai,
      group,
      consent: true,
    });
    if (
      !list.includes(target) ||
      !target.claims.includes(q) ||
      user !== session?.user.id
    )
      return;
    const source = target.pages.join("\n");
    for (const r of res.rows) r.quote = verifiedQuote(source, context, r.quote);
    (q.assistance ??= {})[group] = { ...res, at: Date.now() };
    if (target === doc) save();
    else if (target.saved) await persist("put", target);
    if (button.isConnected) dlg.close();
    if (target === doc && pageMode === "work") drawTab();
    toast("Modül incelemesi tamamlandı. Her yorumu kaynakla karşılaştırın.");
  } finally {
    loading = false;
    button.disabled = false;
    button.textContent = "Groq ile incele";
  }
}
function picker(k, id) {
  let x = lookup(k),
    r = review();
  dialog(
    place(k),
    `<div class="stack"><div class="quote" style="max-height:23vh;overflow:auto">${esc(x.t)}</div>${!r.locked ? `<label>Kanıtın bağlı olduğu alan${sel("target", { ...(!blind() ? { claim: "İddia" } : {}), ...Object.fromEntries(rows().map(([i, , q]) => [i, i + " · " + q])) }, id || "claim")}</label><label>Kanıtın rolü${sel("relation", evidenceRoles, "Bağlamsal")}</label><label>Kaynak ayrıntısı<input id="linkLocation" maxlength="160" placeholder="Örn. Tablo 3, satır 2, sütun B"></label><label>Kısa gerekçe<textarea id="linkReason" maxlength="1500" rows="2" placeholder="Bu bölüm iddiayı nasıl etkiliyor?"></textarea></label>${btn("attach:" + k, "Kanıtı bağla", "solid")}` : ""}${btn("add:" + k, "Ayrı iddia olarak incele")}</div>`,
  );
  if (!r.locked) {
    const target = $("#target");
    const loadLink = () => {
      const link = evidenceOwner(target.value)?.links?.[k];
      $("#relation").value = link?.relation || "Bağlamsal";
      $("#linkLocation").value = link?.location || "";
      $("#linkReason").value = link?.reason || "";
    };
    target.onchange = loadLink;
    loadLink();
  }
}
function edit(existing, k) {
  let q = claim(),
    x = k ? lookup(k) : null;
  dialog(
    existing ? "İddiayı düzenle" : "Yeni iddia",
    `<div class="stack"><label>İfade<textarea id="wording" rows="4">${esc(existing ? q.t : x?.t)}</textarea></label><label>Desen${sel("route", routes, q.path)}</label><label><input type="checkbox" id="ai2" ${q.ai ? "checked" : ""}>Yapay zekâ modülünü ekle</label>${existing ? small("Yanıt verilmiş veya kanıt bağlanmışsa yeni bir iddia açılır. Eski kayıt korunur.") : ""}${btn("apply:" + (existing ? "edit" : "new") + ":" + (k || ""), "Kaydet", "solid")}</div>`,
  );
}
const listFields = (r) =>
  Object.entries(decisionFields)
    .map(([k, v]) =>
      r[k] ? `<p class="break"><b>${v}</b><br>${esc(r[k])}</p>` : "",
    )
    .join("");
function report() {
  if (doc.dual && doc.claims.some((q) => !q.r1.locked || !q.r2.locked))
    return toast(
      "İki kişilik rapor için her iddianın iki ilk değerlendirmesini de kilitleyin.",
    );
  pageMode = "report";
  let parent = list.find((d) => d.id === doc.parent);
  view.innerHTML = `<div class="report"><div class="row between mb noprint">${btn("back", "← İncelemeye dön")}${btn("home", "Çalışma listesi")}<div class="row">${btn("cloudsave", "Hesabıma kaydet")}${btn("csv", "CSV")}${btn("json", "JSON")}${btn("print", "Yazdır / PDF", "solid")}</div></div>
 <div class="panel"><div class="row between mb">${meta("SSAT 2026 / İnceleme raporu")}${small("v" + doc.version + " · " + date(doc.updated))}</div><h1>${esc(doc.name)}</h1><div class="muted">${doc.sample ? "Kurgusal örnek · " : ""}${doc.kind === "plan" ? "Plan incelemesi" : "Araştırma incelemesi"} · ${doc.claims.length} iddia · ${doc.type} · ${doc.pages.filter((s) => s.trim().length < 40).length} az metinli bölüm</div>
 ${parent ? `<div class="pt">${meta("Önceki sürüm · v" + parent.version)}${parent.claims.map((q) => `<p>${esc(q.t)} · ${doc.claims.some((c) => c.t === q.t) ? "Aynı ifade" : "Değişti veya seçilmedi"}</p>`).join("")}</div>` : ""}</div>
 ${doc.claims
   .map((q, i) => {
     let r = doc.dual ? q.cons : q.r1,
       used = active(q.path, q.ai),
       done = used.filter(([k]) => valid(r.rows[k])).length;
     return `<article class="panel">${meta("İddia " + (i + 1) + " / " + routes[q.path])}<h2 class="pt">${esc(q.t)}</h2>
 ${small((q.p < 0 ? "Elle girildi" : locationOf(q.p, q.i)) + " · " + done + "/" + used.length + " madde · " + (q.ai ? "A modülü açık" : "A modülü kapalı"))}
 <div class="pt mb">${call((r.locked ? "Kilitli" : "Taslak") + " · " + (r.decision || "Karar verilmedi"))}</div>
 ${doc.dual ? small(stats(q)) : ""}${listFields(r)}
 ${q.ratio ? call(ratio(q.ratio)) : ""}
 ${q.evidence.map((k) => `<p class="quote">${esc(quoteLine(q, k))}</p>`).join("")}
 ${example(q) ? call(example(q)) : ""}${aiView(q, false)}${findings(q, false)}<h3 class="pt">Yerel kontrol soruları</h3>
 ${tips(q.t, q.path)
   .map(
     (x) =>
       `<p class="printrow"><b>${x.id} · ${x.name}</b><br>${x.why} ${x.action}</p>`,
   )
   .join("")}
 ${Object.entries(doc.dual ? roles : { r1: "Değerlendirme" })
   .map(([role, name]) => {
     let v = q[role];
     return `<h3 class="pt">${name} · ${esc(v.decision || "Açık")}</h3>${v !== r ? listFields(v) : ""}${used
       .filter(([id]) => v.rows[id])
       .map(([id, , t]) => {
         let a = v.rows[id];
         return `<div class="linebox printrow"><b>${id} · ${esc(a.a)} / ${esc(a.r)} ${valid(a) ? "" : "(Eksik)"}</b> ${esc(t)}<p>${esc(a.note)}</p>${(a.e || []).map((k) => `<p class="quote">${esc(quoteLine(a, k))}</p>`).join("")}</div>`;
       })
       .join("")}`;
   })
   .join("")}</article>`;
   })
   .join("")}
 ${small("SSAT 2026 · Kural seti 0.1 · Yerel dil kalıpları bilimsel hüküm değildir. Kararlar insan değerlendirmesidir. Geçerlik ve güvenirlik ampirik olarak sınanmadı.")}</div>`;
  scrollTo(0, 0);
}
function exportData(format) {
  const out = doc.claims.map((q) => ({
    ...q,
    example: example(q) || undefined,
    checks: tips(q.t, q.path),
    signals: scan(parts, q),
    ratings: Object.entries(doc.dual ? roles : { r1: roles.r1 }).flatMap(
      ([role]) =>
        active(q.path, q.ai).map(([id, d, t]) => {
          let a = q[role].rows[id] || {};
          return {
            role,
            id,
            d,
            t,
            answer: a.a || "",
            report: a.r || "",
            note: a.note || "",
            evidence: (a.e || []).map((k) => quoteLine(a, k)).join(" | "),
            verdict: q[role].decision,
            stage: status(q[role]),
          };
        }),
    ),
  }));
  const report = {
    ...doc,
    pages: undefined,
    abstract: undefined,
    cloud: undefined,
    claims: out.map((q) => ({
      ...q,
      source: q.evidence.map((k) => lookup(k)),
    })),
    rules: "0.1",
  };
  if (format === "object") return JSON.parse(JSON.stringify(report));
  if (format === "json")
    return download(
      "SSAT-v" + doc.version + ".json",
      JSON.stringify(report, null, 2),
      "application/json",
    );
  const rows = [
    [
      "Çalışma",
      "Sürüm",
      "İddia",
      "Desen",
      "Rol",
      "Madde",
      "Boyut",
      "Soru",
      "Yanıt",
      "Raporlama",
      "Gerekçe",
      "Kanıt",
      "Karar",
      "Durum",
    ],
    ...out.flatMap((q) =>
      q.ratings.map((r) => [
        doc.name,
        doc.version,
        q.t,
        q.path,
        ...Object.values(r),
      ]),
    ),
  ];
  download(
    "SSAT-v" + doc.version + ".csv",
    "\uFEFF" +
      rows
        .map((r) =>
          r
            .map(
              (x) =>
                '"' +
                String(x)
                  .replace(/^\s*[=+@-]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(";"),
        )
        .join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
function shift(k) {
  tab = k;
  drawTab();
  document
    .querySelectorAll(".sub button")
    .forEach((b) => b.classList.toggle("on", b.dataset.do === "tab:" + tab));
  $("#review").scrollIntoView({ block: "nearest" });
}
async function action(cmd, button) {
  const [op, k, j] = cmd.split(":"),
    d = list.find((x) => x.id === k);
  switch (op) {
    case "close":
      dlg.close();
      break;
    case "library":
      library();
      break;
    case "guide":
      guide();
      break;
    case "privacy":
      privacy();
      break;
    case "home":
      dlg.close();
      home();
      break;
    case "open":
      dlg.close();
      openDoc(d);
      break;
    case "keep":
      if (d.saved && !dlg.open && pageMode !== "home") {
        library();
        break;
      }
      if (!d.saved) {
        if (
          !confirm(
            "Makale metni ve yanıtlar bu tarayıcıda saklanacak. Bu cihazda kaydetmek istiyor musunuz?",
          )
        )
          return;
        await autosave;
        await persist("put", { ...d, saved: true });
        d.saved = true;
      } else {
        await autosave;
        await persist("delete", d.id);
        d.saved = false;
      }
      if (doc === d && pageMode === "work") workspace();
      if (dlg.open) library();
      else records();
      toast(d.saved ? "Bu tarayıcıya kaydedildi." : "Kalıcı kayıt kaldırıldı.");
      break;
    case "delete":
      if (!confirm("Bu sürüm ve değerlendirmeleri cihazdan silinsin mi?"))
        return;
      await autosave;
      if (d.saved) await persist("delete", d.id);
      list = list.filter((x) => x !== d);
      if (d === doc && pageMode !== "home") {
        doc = null;
        parts = [];
        home();
      }
      records();
      if (dlg.open) library();
      break;
    case "filemode":
    case "textmode":
      $("#revDrop").hidden = op === "textmode";
      $("#paste").hidden = op === "filemode";
      for (let b of document.querySelectorAll(".import .tabs button"))
        b.classList.toggle("on", b === button);
      break;
    case "begin": {
      let text = !$("#paste").hidden,
        f = candidate,
        st = $("#state");
      button.disabled = true;
      try {
        let pages = text
          ? [$("#paste").value]
          : await readFile(f, (t) => (st.textContent = t));
        if (!st.isConnected) return;
        setup(
          text
            ? pages[0].trim().split("\n")[0].slice(0, 95)
            : f.name.replace(/\.[^.]+$/, ""),
          pages,
          text ? "Metin" : f.name.split(".").at(-1).toUpperCase(),
        );
      } catch (e) {
        st.textContent = "Okuma hatası · " + e.message;
      } finally {
        button.disabled = false;
      }
      break;
    }
    case "sample":
      revision = false;
      setup(samples[k][0], samples[k][2], "Örnek", +k + 1);
      break;
    case "cancel":
      revision ? openDoc(doc) : home();
      break;
    case "start":
      start();
      break;
    case "revise":
      home(true);
      break;
    case "back":
      revision = false;
      workspace();
      scrollTo(0, 0);
      break;
    case "coverage":
      dialog(
        "Belge kapsamı",
        `<div class="stack">${call("Okunabilen metin incelenir. Görsel, taranmış belge ve tablo düzenini asıl dosyadan kontrol edin. Metin çıkarımı doğruluk garantisi değildir.")}${doc.pages.map((s, i) => small("Bölüm / sayfa " + (i + 1) + " · " + s.length + " karakter · " + (s.trim().length < 40 ? "Eksik olabilir" : "Metin alındı") + " · " + (doc.cloud ? "Bulut analizine dahil" : "Yerel"))).join("")}</div>`,
      );
      break;
    case "jump":
      jump(key(claim()));
      break;
    case "more":
      appendSource();
      break;
    case "pick":
      picker(
        k,
        j || document.querySelector('details[id^="m"][open]')?.id.slice(1),
      );
      break;
    case "loc":
      jump(k);
      break;
    case "find":
      focusRow = k;
      document
        .querySelectorAll('details[id^="m"]')
        .forEach((e) => (e.open = e.id === "m" + k));
      $("#search").focus();
      toast("Kaynak metinde cümle seçin.");
      break;
    case "add":
      edit(false, k);
      break;
    case "edit":
      edit(true);
      break;
    case "apply": {
      let t = $("#wording").value.trim();
      if (!t) throw Error("İddia yazın.");
      let x = lookup(j) || parts.find((x) => x.t === t);
      let v = makeClaim(
        t,
        x?.t === t ? x.p : -1,
        x?.t === t ? x.i : -1,
        $("#route").value,
        $("#ai2").checked,
      );
      let q = claim();
      if (
        k === "edit" &&
        !q.assistance &&
        !q.ratio &&
        !q.evidence.length &&
        Object.keys(roles).every(
          (r) =>
            !q[r].locked &&
            !q[r].decision &&
            !q[r].reason &&
            !q[r].needed &&
            !q[r].narrow &&
            !Object.keys(q[r].rows).length,
        )
      )
        doc.claims[selected] = v;
      else {
        doc.claims.push(v);
        selected = doc.claims.length - 1;
      }
      dlg.close();
      actor = "r1";
      tab = "feedback";
      save();
      workspace();
      break;
    }
    case "remove":
    case "attach": {
      if (review().locked) return;
      let id = op === "attach" ? $("#target").value : k,
        ref = op === "attach" ? k : j;
      let arr =
        id === "claim" ? claim().evidence : (review().rows[id] ??= { e: [] }).e;
      if (op === "attach") {
        if (!arr.includes(ref)) arr.push(ref);
        const links = (evidenceOwner(id).links ??= {});
        links[ref] = {
          relation: $("#relation").value,
          location: $("#linkLocation").value.trim(),
          reason: $("#linkReason").value.trim(),
        };
      } else if (arr.includes(ref)) {
        arr.splice(arr.indexOf(ref), 1);
        delete evidenceOwner(id).links?.[ref];
      }
      dlg.close();
      save();
      if (id === "claim") shift("feedback");
      else action("criterion:" + id);
      break;
    }
    case "calc": {
      let a = [0, 1, 2].map((i) => $("#num" + i).valueAsNumber);
      if (
        !a.every((x) => Number.isSafeInteger(x) && x >= 0) ||
        a[0] > a[1] ||
        !a[1] ||
        a[1] > a[2]
      )
        throw Error(
          "0 ≤ olumlu ≤ geçerli ≤ toplam olmalı. Payda sıfır olamaz.",
        );
      claim().ratio = a;
      save();
      $("#result").textContent = ratio(a);
      break;
    }
    case "tab":
      shift(k);
      break;
    case "actor":
      actor = k;
      focusRow = null;
      workspace();
      break;
    case "module":
      group = k;
      focusRow = null;
      drawTab();
      break;
    case "nextgroup": {
      let gs = [...new Set(rows().map((x) => x[0][0]))],
        next = gs[gs.indexOf(group) + 1];
      if (next) {
        group = next;
        focusRow = null;
        drawTab();
      } else shift("decision");
      $("#review").scrollIntoView();
      break;
    }
    case "criterion":
      group = k[0];
      focusRow = k;
      shift("criteria");
      $("#m" + k).scrollIntoView({ block: "nearest" });
      break;
    case "lock": {
      let r = review();
      if (
        progress(r) !== rows().length ||
        !r.decision ||
        !r.reason.trim() ||
        !r.narrow.trim()
      )
        throw Error(
          "Tüm maddeleri, kararı, gerekçeyi ve sonuç ifadesini tamamlayın.",
        );
      if (
        ["Belirsiz", "Desteklenmiyor"].includes(r.decision) &&
        !r.needed.trim()
      )
        throw Error("Kararı değiştirecek kanıtı belirtin.");
      if (doc.pages.some((s) => s.trim().length < 40) && !r.needed.trim())
        throw Error(
          "Eksik sayfaların etkisini önce eksik bilgi alanında belirtin.",
        );
      if (
        !Object.values(r.rows).some((x) => x.e?.length) &&
        r.decision !== "Belirsiz" &&
        r.decision !== "Ayrıntı gerekli"
      )
        throw Error("Bu karar için kaynak metinden en az bir kanıt bağlayın.");
      if (
        !confirm(
          "Bu kayıt kilitlenecek. Bu sürümde düzenlenemez. Devam edilsin mi?",
        )
      )
        return;
      r.locked = true;
      r.at = Date.now();
      save();
      if (doc.dual && actor !== "cons") {
        actor = both() ? "cons" : claim().r1.locked ? "r2" : "r1";
        tab = "criteria";
        focusRow = null;
      }
      workspace();
      toast("Değerlendirme kilitlendi.");
      break;
    }
    case "inspect":
      reviewSource(queue[+k]);
      break;
    case "discard":
      queue.splice(+k, 1);
      pending();
      $("#pdfstate").textContent = "";
      break;
    case "login":
    case "signup":
    case "reset":
    case "newpass":
      auth(op);
      break;
    case "logout":
      await db.auth.signOut({ scope: "local" });
      toast("Oturum kapatıldı.");
      break;
    case "history":
      await historyList();
      break;
    case "fetchjson":
    case "fetchreport":
    case "erase":
      await retrieve(k, op);
      break;
    case "cloudsave":
      button.disabled = true;
      try {
        await uploadReport();
      } finally {
        button.disabled = false;
      }
      break;
    case "cloud":
      previewAI();
      break;
    case "send":
      await sendAI(button);
      break;
    case "report":
      report();
      break;
    case "print":
      document
        .querySelectorAll(".report details")
        .forEach((x) => (x.open = true));
      window.print();
      break;
    case "json":
    case "csv":
      exportData(op);
      break;
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-do]");
  if (!b) return;
  action(b.dataset.do, b).catch(error);
});

window.addEventListener("beforeunload", (e) => {
  if (loading || list.some((d) => !d.saved)) {
    e.preventDefault();
    e.returnValue = true;
  }
});
if (await dbReady)
  try {
    list = await persist("getAll");
    for (const entry of list) delete entry.cloud;
  } catch (e) {
    error(e);
  }
records();
