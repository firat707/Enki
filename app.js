import { db, assess } from "./account.js";
import { readFile } from "./files.js";
import {
  groups,
  groupIds,
  questions,
  categories,
  answers,
  codes,
  summary,
  agreement,
  selection,
  passes,
  verify,
  norm,
} from "./mmat.js";
const $ = (s) => document.querySelector(s),
  dlg = $("#dialog"),
  screen = $("#result");
const esc = (v) =>
  String(v ?? "").replace(
    /[<>&"']/g,
    (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const btn = (cmd, t, cls = "", attrs = "") =>
  `<button type="button" class="${cls}" data-do="${esc(cmd)}" ${attrs}>${esc(t)}</button>`;
const small = (s) => `<div class="muted">${esc(s)}</div>`;
function dialog(title, body) {
  dlg.innerHTML = `<div class="row between"><h2 id="dlgtitle">${esc(title)}</h2>${btn("close", "×", "x", 'aria-label="Kapat"')}</div>${body}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
let timer;
function toast(s) {
  const t = $("#toast");
  t.hidden = false;
  t.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (t.hidden = true), 5000);
}
function error(e) {
  const message = e.message || "İşlem tamamlanamadı.";
  if (dlg.open) {
    dlg.querySelector(".alert")?.remove();
    dlg.insertAdjacentHTML(
      "beforeend",
      `<div class="warn alert" role="alert">${esc(message)}</div>`,
    );
    dlg.scrollTop = dlg.scrollHeight;
  } else toast(message);
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
let session = null;
function setUser(next) {
  const changed = session?.user.id !== next?.user.id;
  session = next;
  $("#acct").innerHTML = next
    ? btn("history", "Hesabım") + btn("logout", "Çıkış")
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
  if (waiting && $("#context")) waiting.text = $("#context").value;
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
 ${mode === "signup" ? '<label><input type="checkbox" required> E-posta adresimin Enki hesabı açılması için Supabase üzerinde saklanmasını kabul ediyorum.</label>' : ""}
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
      if (mode === "login" && waiting && session) {
        const w = waiting;
        preview(w.d, w.forced);
        if (w.text != null) $("#context").value = w.text;
      }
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
const roles = {
  ai: "İlk değerlendirme",
  r1: "Değerlendirici 1",
  r2: "Değerlendirici 2",
  cons: "Uzlaşı",
};
const list = [],
  queue = [];
let current = null,
  role = "ai",
  paste = false,
  english = false,
  busy = false,
  chosen = 0,
  waiting = null,
  editing = null;
const ids = (d) => groups(d.category, d.quant).flatMap(groupIds);
const label = (d) =>
  d.category === "5"
    ? categories[5] + " · " + categories[d.quant]
    : categories[d.category] || "Tür belirlenemedi";

function study(name, pages = [], type = "Metin") {
  return {
    id: crypto.randomUUID(),
    created: Date.now(),
    name,
    pages,
    type,
    category: "",
    quant: "",
    ai: {},
    r1: {},
    r2: {},
    cons: {},
    selected: "r1",
    dirty: false,
  };
}
function records() {
  $("#studies").hidden = !list.length;
  $("#records").innerHTML = list
    .map((d, i) => {
      const value = summary(d, d[d.selected]).score;
      return `<div class="item"><div><b>${esc(d.name)}</b>${small(label(d) + " · " + (value === null ? "Puan yok" : value + "/5 · %" + value * 20) + " · " + (d.example ? "Kurgusal örnek" : d.dirty ? "Geçici" : "Hesap kaydı"))}</div><div class="row">${btn("open:" + i, "Aç")}${btn("remove:" + i, "Kaldır", "link")}</div></div>`;
    })
    .join("");
}
function home() {
  current = null;
  waiting = null;
  screen.hidden = true;
  screen.innerHTML = "";
  $("#home").hidden = false;
  records();
  scrollTo(0, 0);
}
function open(d, r = d.selected) {
  if (!list.includes(d)) list.unshift(d);
  current = d;
  role = r;
  d.selected = r;
  $("#home").hidden = true;
  screen.hidden = false;
  render();
  records();
  scrollTo(0, 0);
}
function showQueue() {
  $("#queue").innerHTML = paste
    ? ""
    : queue
        .map(
          (item, i) =>
            `<div class="row between">${btn("select:" + i, (chosen === i ? "✓ " : "") + item.name, chosen === i ? "picked" : "link")}${btn("unload:" + i, "×", "link", 'aria-label="Dosyayı kaldır"')}</div>`,
        )
        .join("");
}
function inputMode(mode) {
  paste = mode;
  $("#drop").hidden = paste;
  $("#text").hidden = !paste;
  $("#upload").classList.toggle("on", !paste);
  $("#paste").classList.toggle("on", paste);
  showQueue();
}
async function load(files) {
  const status = $("#state"),
    errors = [];
  $("#begin").disabled = true;
  try {
    for (const f of files) {
      try {
        const pages = await readFile(f, (t) => (status.textContent = t));
        if (pages.join("").length > 1200000)
          throw Error("Metin 1.200.000 karakterden uzun.");
        if (pages.join("").trim().length < 100)
          throw Error(
            "Okunabilir metin çok kısa. Taranmış dosyayı önce OCR ile metne dönüştürün.",
          );
        queue.push(
          study(
            f.name.replace(/\.[^.]+$/, "").slice(0, 200),
            pages,
            f.name.split(".").at(-1).toUpperCase(),
          ),
        );
        showQueue();
      } catch (e) {
        errors.push(f.name + " · " + e.message);
      }
    }
    status.textContent =
      errors.join(" / ") ||
      queue.length + " çalışma hazır. İşaretli çalışma değerlendirilecek.";
  } finally {
    $("#begin").disabled = false;
  }
}
const drop = $("#drop");
drop.onclick = () => $("#file").click();
drop.onkeydown = (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    drop.click();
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
  load([...e.dataTransfer.files]);
};
$("#file").onchange = (e) => {
  load([...e.target.files]);
  e.target.value = "";
};
function source(manual = false) {
  const name = $("#name").value.trim(),
    t = paste ? $("#text").value.trim() : "";
  if (paste && t.length > 1200000)
    throw Error("Metin 1.200.000 karakterden uzun.");
  if (!manual && (paste ? t.length < 100 : !queue[chosen]))
    throw Error(
      "Dosya ekleyin veya en az 100 karakterlik araştırma metni yapıştırın.",
    );
  const d =
    (!paste && queue[chosen]) ||
    study(
      name || t.split("\n")[0].slice(0, 90) || "Adsız çalışma",
      t ? [t] : [],
    );
  if (name) d.name = name;
  return d;
}
function release(d) {
  const i = queue.indexOf(d);
  if (i !== -1) queue.splice(i, 1);
  chosen = 0;
  $("#name").value = "";
  $("#text").value = "";
  $("#state").textContent = "Metin önizlemesinden sonra onayınızla gönderilir.";
  showQueue();
}
function preview(d, forced = null) {
  waiting = { d, forced };
  const excerpt = selection(d.pages);
  const partial = norm(excerpt) !== norm(d.pages.join("\n"));
  dialog(
    "Yapay zekâ ile ilk değerlendirme",
    `<div class="stack"><b>${esc(d.name)}</b>${forced ? small("Seçilen tür · " + label(forced)) : ""}
 ${partial ? '<div class="warn">Belge uzun olduğu için metinden seçilmiş bölümler gösteriliyor. Amaç, yöntem ve bulguların kapsandığını kontrol edin.</div>' : ""}
 ${small("Yalnızca aşağıdaki metin, varsa seçilen tür ve MMAT soruları Supabase üzerinden Groq’a iletilecek. Kimlik bilgilerini çıkarın.")}
 <label>Gönderilecek metin<textarea id="context" maxlength="14000" rows="9">${esc(excerpt)}</textarea></label>
 ${small("100–14.000 karakter · Otomatik yanıtlar araştırmacı tarafından doğrulanmalıdır.")}
 <label><input type="checkbox" id="consent"> Bu metni paylaşmaya yetkiliyim ve aktarımı onaylıyorum.</label>
 ${session ? btn("send", "İlk değerlendirmeyi başlat", "pri") : btn("login", "Giriş yap ve devam et", "pri")}
 <div id="activity" role="status"></div></div>`,
  );
  $("#context").oninput = () => ($("#consent").checked = false);
  const activity = $("#activity");
  fetch(window.ENKI_CONFIG.url + "/functions/v1/enki-mmat", {
    method: "OPTIONS",
    signal: AbortSignal.timeout(8000),
  })
    .then((response) => {
      if (!response.ok) throw Error();
    })
    .catch(() => {
      if (!activity.isConnected || busy || activity.textContent) return;
      activity.innerHTML = '<div class="warn">Yapay zekâ hizmetine şu anda ulaşılamıyor. Dosyanız gönderilmedi. Daha sonra yeniden deneyebilir veya boş MMAT formuyla devam edebilirsiniz.</div>' +
        btn("offline", "Boş MMAT formuna geç", "link");
    });
}
async function runAI(b) {
  if (busy || !waiting) return;
  if (!$("#consent").checked)
    throw Error("Önce gönderilecek metni inceleyip onaylayın.");
  const { d, forced } = waiting,
    text = $("#context").value.trim();
  if (text.length < 100 || text.length > 14000)
    throw Error("100–14.000 karakterlik bir bölüm seçin.");
  const user = session?.user.id;
  busy = true;
  b.disabled = true;
  const state = $("#activity");
  state.textContent =
    "Araştırma türü, ön eleme soruları ve ölçütler inceleniyor…";
  try {
    const v = await assess({ text, consent: true, ...forced });
    if (session?.user.id !== user)
      throw Error("Oturum değişti. Sonuç gösterilmedi.");
    const result = study(d.name, d.pages, d.type);
    Object.assign(result, {
      category: v.category,
      quant: v.quant,
      reason: v.why,
      model: v.model,
      partial: norm(text) !== norm(d.pages.join("\n")),
      dirty: true,
    });
    if (!v.results?.S1 || !v.results.S2) throw Error("Ön eleme sonucu eksik.");
    for (const id of [...codes, ...ids(result)]) {
      const a = v.results[id];
      if (!a) continue;
      const match = verify(d.pages, a.quote);
      result.ai[id] =
        !match && a.a !== "U"
          ? { a: "U", note: "Kaynak alıntısı tek konumda doğrulanamadı." }
          : { a: a.a, note: a.note, ...match };
    }
    if (!passes(result.ai)) for (const id of ids(result)) delete result.ai[id];
    if (!list.includes(d)) release(d);
    if (b.isConnected) dlg.close();
    waiting = null;
    open(result, "ai");
  } finally {
    state.textContent = "";
    busy = false;
    b.disabled = false;
  }
}
function changeType(d) {
  editing = d;
  dialog(
    "Çalışma türünü seçin",
    `<div class="stack">${small("Araştırmanın yöntem bölümüne göre seçim yapın. Karma yöntem için nicel bileşeni de belirtin.")}
 ${Object.entries(categories)
   .map(([id, t]) => btn("cat:" + id, id + " · " + t, "choice"))
   .join("")}
 <div id="quant"></div>${small("Bağımsız bir form açılır. Önceki değerlendirme korunur.")}</div>`,
  );
}
function chooseType(category, quant = "") {
  if (category === "5" && !quant) {
    $("#quant").innerHTML =
      `<h3>Nicel bileşen</h3><div class="stack">${["2", "3", "4"].map((g) => btn("cat:5:" + g, categories[g], "choice")).join("")}</div>`;
    dlg.scrollTop = dlg.scrollHeight;
    return;
  }
  const d = editing;
  if (list.includes(d) && d.pages.length && !d.example) {
    dialog(
      "Yeni değerlendirme",
      `<p>${esc(label({ category, quant }))}</p><div class="stack">${btn("rerun:" + category + ":" + quant, "Bu türle yapay zekâya yeniden değerlendir", "pri")}${btn("blank:" + category + ":" + quant, "Boş MMAT formu aç")}</div>`,
    );
    return;
  }
  blank(category, quant);
}
function blank(category, quant) {
  const d = study(editing.name, editing.pages, editing.type);
  Object.assign(d, {
    category,
    quant,
    dirty: true,
    example: !!editing.example,
  });
  if (!list.includes(editing)) release(editing);
  dlg.close();
  open(d, "r1");
}
function example() {
  const prior = list.find((x) => x.demo);
  if (prior) return open(prior, "ai");
  const lines = [
    "Öğrenci memnuniyet düzeyi nedir?",
    "Memnuniyet, geçerliği ve güvenirliği gösterilmiş beş maddelik bir ölçekle ölçüldü.",
    "Öğrenciler fakültelere göre tabakalı rastgele örneklemeyle seçildi.",
    "Örneklemin yaş, sınıf ve fakülte dağılımı hedef öğrenci nüfusuyla karşılaştırıldı ve benzer bulundu.",
    "Geçerli Türkçe form aynı yönergeyle tüm öğrencilere uygulandı.",
    "Davet edilen 1.000 öğrencinin 500’ü yanıt verdi. Yanıt vermeyenlere ilişkin ek bilgi toplanmadı.",
    "Tabaka ağırlıkları kullanılarak memnuniyet oranı ve %95 güven aralığı hesaplandı.",
  ];
  const notes = [
    "Araştırmanın sorusu açıkça belirtilmiş.",
    "Ölçek, araştırma sorusundaki memnuniyet düzeyini ölçüyor.",
    "Tabakalı seçim, fakültelerin kapsanmasını sağlıyor.",
    "Örneklem ve hedef evrenin önemli özellikleri karşılaştırılmış.",
    "Ölçüm aracı ve uygulama yöntemi açıklanmış.",
    "Yanıt oranı tek başına yanlılığın düşük olduğunu göstermez. Yanıtlayanlar ile yanıtlamayanları karşılaştıracak bilgi eksik.",
    "Ağırlıklar ve belirsizlik aralığı örnekleme düzenine uygun.",
  ];
  const d = study("Üniversite öğrencilerinin memnuniyeti", [lines.join("\n")]);
  Object.assign(d, {
    category: "4",
    demo: true,
    example: true,
    reason:
      "Amaç, bir öğrenci grubunda memnuniyet oranını betimlemek. Müdahale veya gruplar arası etki karşılaştırması yok.",
  });
  [...codes, ...ids(d)].forEach(
    (id, i) =>
      (d.ai[id] = {
        a: i === 5 ? "U" : "Y",
        note: notes[i],
        quote: lines[i],
        p: 0,
      }),
  );
  open(d, "ai");
}
const titleOf = (d, r) =>
  r === "ai"
    ? d.example
      ? "Örnek ilk değerlendirme"
      : "Yapay zekâ"
    : roles[r];
const loc = (d, p) => (d.type === "PDF" ? "s. " + (p + 1) : "Kaynak metin");
function scoreBlock(d, r) {
  const rows = d[r],
    { components, score } = summary(d, rows);
  if (!passes(rows))
    return `<div class="warn">${codes.some((id) => rows[id]?.a && rows[id].a !== "Y") ? "Ön eleme uygunluğu doğrulanmadı. İleri değerlendirme uygun olmayabilir. Soru ve veri uyumunu kontrol edin. Puan hesaplanmadı." : "Önce iki ön eleme sorusunu yanıtlayın."}</div>`;
  if (!components.length)
    return '<div class="warn">Çalışma türü belirlenemedi veya çalışma MMAT kapsamı dışında. Yalnızca ön eleme gösteriliyor.</div>';
  return `<div class="scores"><div class="score"><div class="label">MMAT ölçüt özeti</div><div class="ratio">${score === null ? "Eksik" : score + "/5 <span>· %" + score * 20 + "</span>"}</div>
 ${small(d.category === "5" ? "En düşük bileşen esas alınır." : "Karşılanan ölçüt sayısı")}</div>
 <div class="bars">${components
   .map(
     (c) =>
       `<div><b>${esc(categories[c.g])}</b><div class="meter">${groupIds(c.g)
         .map(
           (id) =>
             `<span class="bg${rows[id]?.a || ""}" title="${id} · ${answers[rows[id]?.a] || "Bekliyor"}"></span>`,
         )
         .join(
           "",
         )}</div>${small((c.complete ? c.y + "/5 · " : "") + c.y + " Evet · " + c.n + " Hayır · " + c.u + " Belirtilmemiş" + (!c.complete ? " · " + (5 - c.y - c.n - c.u) + " boş" : ""))}</div>`,
   )
   .join("")}</div></div>
 <p class="muted">Ön eleme puana katılmaz. Her “Evet” bir ölçütü karşılar. “Belirtilmemiş” bilgi eksikliğini gösterir. MMAT 2018, sonucu tek bir puanla yorumlamaktan kaçınmayı önerir.</p>`;
}
function row(d, id, r) {
  const a = d[r][id] || {},
    ai = r === "ai";
  const [tr, en, tip] = questions[id];
  return `<article class="criterion"><div class="ctitle"><h3><span class="num">${id}</span>${esc(english ? en : tr)}</h3>
 ${
   ai
     ? `<span class="badge ${a.a}">${answers[a.a] || "Bekliyor"}</span>`
     : `<div class="row opts">${Object.entries(answers)
         .map(([k, v]) =>
           btn(
             "rate:" + id + ":" + k,
             v,
             a.a === k ? "picked " + k : "",
             'aria-pressed="' + (a.a === k) + '"',
           ),
         )
         .join("")}</div>`
 }</div>
 ${r === "cons" ? small("Değerlendirici 1 · " + (answers[d.r1[id]?.a] || "—") + "  /  Değerlendirici 2 · " + (answers[d.r2[id]?.a] || "—")) : ""}
 ${a.note && ai ? `<p>${esc(a.note)}</p>` : ""}
 ${a.quote ? `<blockquote>${esc(a.quote)}<small>${loc(d, a.p)} · ${d.example ? "Örnek alıntı" : "Metin eşleşmesi"}</small></blockquote>` : ""}
 ${ai ? "" : `<textarea rows="2" data-note="${id}" aria-label="${id} yorumu" placeholder="Yorum, gerekçe veya kaynak konumu">${esc(a.note)}</textarea>`}
 ${id === "5.5" ? small("Nitel ve nicel ölçütleri birlikte kontrol edin. Bileşenlerden birinin zayıflığı genel sonucu sınırlar.") : ""}
 ${btn("hint:" + id, "Ölçütün açıklaması", "link hint")}</article>`;
}
function render() {
  const d = current,
    r = role,
    rows = d[r],
    ai = !!d.ai.S1,
    mode = r === "ai",
    a = agreement(d);
  const gs = passes(rows) ? groups(d.category, d.quant) : [];
  const results = gs.flatMap(groupIds);
  const uncertain = results.filter((id) => rows[id]?.a === "U"),
    no = results.filter((id) => rows[id]?.a === "N");
  screen.innerHTML = `<div class="row between gap noprint">${btn("home", "← Çalışma ekle", "link")}<div class="row">${btn("guide", "Kılavuz", "link")}${btn("lang", english ? "Türkçe sorular" : "İngilizce sorular", "link")}${btn("print", "Yazdır / PDF")}${btn("csv", "CSV")}${!d.example ? btn("save", "Hesabıma kaydet", "pri") : ""}</div></div>
 <div class="label">${esc(titleOf(d, r))} · MMAT 2018${d.example ? " · Kurgusal çalışma" : ""}</div><h1>${esc(d.name)}</h1>
 <div class="row"><b class="category">${esc(label(d))}</b>${btn("type", "Türü değiştir", "link noprint")}</div>${d.reason ? `<p>${esc(d.reason)}</p>` : ""}
 ${mode ? small(d.example ? "Kurgusal sonuç. Bu örnek için yapay zekâ çağrısı yapılmadı." : d.model + " · " + (d.partial ? "Seçilmiş metin bölümleri incelendi." : "Okunabilir metnin tamamı incelendi.") + " Sonuçları kaynakla doğrulayın.") : ""}
 <div class="tabs gap noprint">${Object.keys(roles)
   .filter((k) => k !== "ai" || ai)
   .map((k) => btn("role:" + k, titleOf(d, k), r === k ? "on" : ""))
   .join("")}</div>
 ${mode ? `<div class="row noprint">${btn("copy", "İlk değerlendirmeyi düzenle")}${d.pages.length ? btn("source", "Metni göster", "link") : ""}</div>` : small(r === "cons" ? "İki değerlendiricinin yanıtlarını karşılaştırıp ortak kararı kaydedin." : d.copied && r === "r1" ? "İlk değerlendirmeden kopyalanmış düzenlenebilir yanıtlar." : "Yanıtınızı seçin ve gerekiyorsa yorumunuzu ekleyin.")}
 ${!mode && d.pages.length ? btn("source", "Metni göster", "link noprint") : ""}
 ${r === "cons" ? btn("agree", "Uyuşan yanıtları doldur", "noprint") : ""}
 <div id="scoreBlock">${scoreBlock(d, r)}</div>
 ${no.length || uncertain.length ? `<div class="warn"><b>İncelenecek ölçütler</b> ${[...no, ...uncertain].map((id) => `<a href="#row-${id}">${id} · ${answers[rows[id].a]}</a>`).join(" &nbsp; ")}</div>` : ""}
 ${!d.example ? `<div class="row between expert noprint"><div><b>İnsan değerlendirmesi · 1.000 TL</b>${small("İsteğe bağlı, çalışma başına uzman incelemesi.")}</div>${btn("expert", "Uzman incelemesi talep et", "pri")}</div>` : ""}
 ${["S", ...gs].map((g) => `<section class="group"><h2>${g === "S" ? "Ön eleme soruları" : g + " · " + categories[g]}</h2>${(g === "S" ? codes : groupIds(g)).map((id) => `<div id="row-${id}">${row(d, id, r)}</div>`).join("")}</section>`).join("")}
 ${a ? `<p>İki değerlendiricinin ${a.n} ortak yöntem yanıtında uyum %${(100 * a.p).toFixed(1)}, Cohen κ ${a.k === null ? "tanımsız" : a.k.toFixed(3)}. ${d.copied ? "İlk yanıtlardan kopyalama yapıldı. Bağımsız değerlendirme olarak yorumlamayın." : ""}</p>` : ""}
 <p class="muted">Hong ve ark. (2018) · Mixed Methods Appraisal Tool, version 2018 · Enki</p>`;
  screen.querySelectorAll("[data-note]").forEach(
    (el) =>
      (el.oninput = () => {
        (rows[el.dataset.note] ??= {}).note = el.value;
        d.dirty = true;
      }),
  );
}
function exportCSV(matrix = false) {
  const data = [
    [
      "Çalışma",
      "Tür",
      "Değerlendiren",
      "Puan /5",
      "Yüzde",
      "Ölçüt",
      "Soru",
      "Yanıt",
      "Yorum",
      "Alıntı",
      "Konum",
    ],
  ];
  for (const d of matrix ? list : [current]) {
    for (const r of matrix
      ? [d.selected]
      : Object.keys(roles).filter((k) => Object.keys(d[k]).length)) {
      const { score } = summary(d, d[r]);
      for (const id of [...codes, ...(passes(d[r]) ? ids(d) : [])]) {
        const a = d[r][id] || {};
        data.push([
          d.name,
          label(d),
          titleOf(d, r),
          score ?? "",
          score === null ? "" : score * 20,
          id,
          questions[id][english ? 1 : 0],
          answers[a.a] || "",
          a.note || "",
          a.quote || "",
          a.quote ? loc(d, a.p) : "",
        ]);
      }
    }
  }
  const csv = data
    .map((arr) =>
      arr
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^\s*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(";"),
    )
    .join("\r\n");
  download("Enki-MMAT.csv", "\uFEFF" + csv, "text/csv;charset=utf-8");
}
function matrix() {
  const all = [
    ...codes,
    ...Object.keys(questions).filter((id) =>
      list.some((d) => ids(d).includes(id)),
    ),
  ];
  dialog(
    "Ölçüt karşılaştırması",
    `<div class="stack">${small("Her çalışmanın son açılan değerlendirmesi gösterilir. Çizgi, kapsam dışı veya boş ölçütü gösterir.")}<div class="scroll"><table><thead><tr><th>Ölçüt</th>${list.map((d) => `<th>${esc(d.name)}<br>${esc(titleOf(d, d.selected))}</th>`).join("")}</tr></thead><tbody>${all.map((id) => `<tr><th>${id}</th>${list.map((d) => `<td>${codes.includes(id) || passes(d[d.selected]) ? answers[d[d.selected][id]?.a] || "—" : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${btn("tablecsv", "CSV indir")}</div>`,
  );
}
function guide() {
  dialog(
    "MMAT 2018",
    `<div class="stack"><p>Birincil ampirik çalışmalar için kullanın. Derleme, kuramsal makale ve henüz veri toplamamış araştırma planlarında puanlama yapılmaz. Ekonomik değerlendirmeler ve tanısal doğruluk çalışmaları için özel araçlar gerekir.</p>
 <p>Önce iki ön eleme sorusunu inceleyin. Bir soruya “Hayır” veya “Belirtilmemiş” yanıtı verilirse çalışmanın uygunluğunu kontrol edin. Kapsam netleşene kadar Enki puan hesaplamaz.</p>
 <p>Çalışma türü için yöntem bölümünü inceleyin. Rastgele örnekleme, müdahale gruplarına rastgele atama anlamına gelmez.</p>
 <ol><li><b>Nitel</b> · Örneğin etnografi, fenomenoloji veya nitel durum çalışması.</li>
 <li><b>Randomize kontrollü nicel</b> · Katılımcı veya kümelerin gruplara rastgele atandığı deneyler.</li>
 <li><b>Randomize kontrollü olmayan nicel</b> · Yarı deneysel, kohort, olgu-kontrol veya analitik kesitsel çalışmalar.</li>
 <li><b>Nicel betimsel</b> · Betimsel tarama, prevalans çalışması veya olgu serisi.</li>
 <li><b>Karma yöntem</b> · Türkçe formdaki “Karışık yöntemli çalışmalar” grubu. Nitel ve nicel bileşenler ile bunların bütünleştirilmesi ayrı değerlendirilir.</li></ol>
 <p><b>Evet</b> ölçüt karşılanıyor. <b>Hayır</b> karşılanmıyor. <b>Belirtilmemiş</b> (Can’t tell) yeterli veya açık bilgi yok. Gerekirse ek yayını inceleyin ya da yazara danışın.</p>
 <p>Beş yanıtta her Evet bir puan getirir. Karma yöntemde üç grubun en düşük puanı kullanılır. Bu isteğe bağlı özet tek başına kalite kararı veya dışlama eşiği değildir.</p>
 <p>İki araştırmacının bağımsız değerlendirme yapması önerilir. Bunun için boş formdan başlayın ve ilk yanıtları aktarmayın. Aynı sekmedeki iki rol birbirine açıktır. Yapay zekâ bir insan değerlendiricinin yerini tutmaz.</p>
 <a href="https://mixedmethodsappraisaltoolpublic.pbworks.com/w/page/24607821/FrontPage" target="_blank" rel="noopener">Resmî MMAT kaynakları ↗</a></div>`,
  );
}
const archive = () => db.from("ssat_reports");
const recordKey = "enki-mmat-2018";
function checkSession() {
  if (!session) {
    auth("login");
    return false;
  }
  return true;
}
async function save() {
  if (!checkSession()) return;
  const d = current;
  if (
    d.example ||
    !confirm(
      "Başlık, yanıtlar, gerekçeler ve seçili alıntılar Supabase hesabınıza kaydedilsin mi? Tam metin gönderilmez.",
    )
  )
    return;
  const { pages, dirty, ...study } = d;
  const { error: err } = await archive().insert({
    title: d.name.slice(0, 220),
    report: { product: recordKey, kind: "report", claims: [], study },
  });
  if (err) throw Error("Rapor kaydedilemedi. Bağlantınızı kontrol edin.");
  d.dirty = false;
  records();
  toast("Raporun bir kopyası hesabınıza kaydedildi.");
}
function expert() {
  if (!checkSession()) return;
  if (current.example) return;
  dialog(
    "İnsan değerlendirmesi",
    `<form id="request" class="stack"><h3>${esc(current.name)}</h3><strong>Çalışma başına 1.000 TL</strong>
 <p>Bir uzman, araştırmanızı MMAT 2018 ölçütleriyle değerlendirecek. Talep şimdi kaydedilir. Ödeme ve belge paylaşımı için ekip sizinle ayrıca iletişim kurar. Bu işlem ücret tahsil etmez.</p>
 ${small("İletişim · " + session.user.email)}<label>Adınız ve soyadınız<input type="text" id="person" required maxlength="120"></label><label>Not (isteğe bağlı)<textarea id="details" maxlength="900" placeholder="Özel inceleme ihtiyacınızı yazın."></textarea></label>
 <label><input type="checkbox" required> Başlık, ad, e-posta ve notumu uzman incelemesi için Mitranlil ile paylaşmayı kabul ediyorum. Makale dosyası aktarılmaz.</label>
 <button class="pri">1.000 TL için talep oluştur</button></form>`,
  );
  const d = current;
  $("#request").onsubmit = async (e) => {
    e.preventDefault();
    const b = e.submitter;
    b.disabled = true;
    try {
      const name = $("#person").value.trim();
      if (!name) throw Error("Adınızı girin.");
      const entry = {
        product: recordKey,
        kind: "expert",
        claims: [],
        name,
        email: session.user.email,
        studyTitle: d.name,
        priceTRY: 1000,
        comment: $("#details").value.trim(),
        status: "Talep alındı",
      };
      const { data, error: err } = await archive()
        .insert({
          title: ("Enki · Uzman talebi · " + d.name).slice(0, 220),
          report: entry,
        })
        .select("id")
        .single();
      if (err) throw Error("Talep kaydedilemedi. Lütfen yeniden deneyin.");
      dialog(
        "Talebiniz kaydedildi",
        `<p>${esc(d.name)}</p><p>Talep numarası <b>${esc(data.id)}</b></p><p>Henüz ücret alınmadı. Talep kaydınızı Hesabım bölümünden açabilirsiniz.</p>${btn("close", "Tamam", "pri")}`,
      );
    } catch (e) {
      error(e);
    } finally {
      b.disabled = false;
    }
  };
}
async function historyList() {
  if (!checkSession()) return;
  const uid = session.user.id;
  const { data, error: err } = await archive()
    .select("id,title,created_at,kind:report->>kind")
    .eq("owner_id", uid)
    .eq("report->>product", recordKey)
    .order("created_at", { ascending: false });
  if (uid !== session?.user.id) return;
  if (err) throw Error("Hesap kayıtları alınamadı.");
  dialog(
    "Hesabım",
    `<div class="stack">${small(session.user.email)}${data.map((r) => `<div class="linebox"><b>${esc(r.title)}</b>${small(new Date(r.created_at).toLocaleString("tr-TR"))}<div class="row">${btn("fetch:" + r.id, "Aç")}${r.kind === "report" ? btn("erase:" + r.id, "Sil", "link") : ""}</div></div>`).join("") || small("Hesabınızda henüz Enki kaydı yok.")}</div>`,
  );
}
async function fetchItem(id, remove) {
  if (!checkSession()) return;
  const uid = session.user.id;
  if (remove && !confirm("Bu rapor kopyası hesabınızdan silinsin mi?")) return;
  const q = remove
    ? archive().delete().eq("report->>kind", "report")
    : archive().select("report");
  const { data, error: err } = await q
    .eq("owner_id", uid)
    .eq("report->>product", recordKey)
    .eq("id", id);
  if (uid !== session?.user.id) return;
  if (err) throw Error("İşlem tamamlanamadı.");
  if (remove) return historyList();
  const r = data[0]?.report;
  if (r?.kind === "expert")
    return dialog(
      "Uzman talebi",
      `<p>${esc(r.studyTitle)}</p><p>${esc(r.status)} · 1.000 TL</p>${small(id)}<p>${esc(r.comment)}</p>${btn("history", "Hesabım")}`,
    );
  const s = r?.study;
  if (
    !s ||
    !Object.hasOwn(roles, s.selected) ||
    !Object.hasOwn({ ...categories, 0: "" }, s.category)
  )
    throw Error("Rapor biçimi geçersiz.");
  const d = study(String(s.name), [], s.type === "PDF" ? "PDF" : "Metin");
  for (const key of ["category", "quant", "selected", "model", "reason"])
    d[key] = String(s[key] || "");
  d.partial = !!s.partial;
  d.copied = !!s.copied;
  for (const k of Object.keys(roles))
    for (const id of [...codes, ...ids(d)]) {
      const a = s[k]?.[id];
      if (!a) continue;
      d[k][id] = {
        a: Object.hasOwn(answers, a.a) ? a.a : "",
        quote: String(a.quote || ""),
        note: String(a.note || ""),
        p: Math.max(0, Number(a.p) || 0),
      };
    }
  dlg.close();
  open(d);
}
async function action(cmd, b) {
  const [op, k, j] = cmd.split(":"),
    d = current;
  switch (op) {
    case "upload":
      inputMode(false);
      break;
    case "paste":
      inputMode(true);
      break;
    case "select":
      chosen = +k;
      showQueue();
      break;
    case "unload":
      queue.splice(+k, 1);
      chosen = 0;
      showQueue();
      break;
    case "example":
      example();
      break;
    case "home":
      home();
      break;
    case "offline": {
      if (!waiting || busy) return;
      const original = waiting.d;
      waiting = null;
      changeType(original);
      break;
    }
    case "begin":
      preview(source());
      break;
    case "manual":
      changeType(source(true));
      break;
    case "close":
      waiting = null;
      dlg.close();
      break;
    case "login":
    case "signup":
    case "reset":
    case "newpass":
      auth(op);
      break;
    case "logout":
      await db.auth.signOut({ scope: "local" });
      toast("Oturum kapatıldı. Açık çalışmaları ortak cihazda bırakmayın.");
      break;
    case "send":
      await runAI(b);
      break;
    case "save":
      b.disabled = true;
      try {
        await save();
      } finally {
        b.disabled = false;
      }
      break;
    case "expert":
      expert();
      break;
    case "history":
      await historyList();
      break;
    case "fetch":
    case "erase":
      await fetchItem(k, op === "erase");
      break;
    case "guide":
      guide();
      break;
    case "privacy":
      dialog(
        "Veri ve gizlilik",
        `<p>Yerel dosya okuma ve boş form bu sekmede çalışır. Metinler otomatik olarak hesaba kaydedilmez.</p><p>Yapay zekâ ilk incelemesi, onayladığınız metni Supabase üzerinden Groq’a gönderir. Araştırma izninizi kontrol edin ve kimlik bilgilerini çıkarın.</p><p>Hesap kaydı seçildiğinde rapor, başlık, alıntılar ve notlar Supabase üzerinde saklanır. Uzman talebi iletişim ve başlık bilgilerinizi içerir. Hesabınızdan çıkmanız açık sekmedeki verileri temizlemez.</p><a href="assets/NOTICE.txt">Yazılım lisansları</a>`,
      );
      break;
    case "lang":
      english = !english;
      render();
      break;
    case "type":
      changeType(d);
      break;
    case "cat":
      chooseType(k, j);
      break;
    case "rerun":
      preview(editing, { category: k, quant: j });
      break;
    case "blank":
      blank(k, j);
      break;
    case "role":
      role = k;
      d.selected = k;
      render();
      records();
      break;
    case "copy":
      if (
        Object.keys(d.r1).length &&
        !confirm(
          "Değerlendirici 1 yanıtları ilk değerlendirmeyle değiştirilsin mi?",
        )
      )
        return;
      d.r1 = structuredClone(d.ai);
      d.copied = true;
      d.dirty = true;
      open(d, "r1");
      break;
    case "rate": {
      if (role === "ai") return;
      const rows = d[role],
        a = (rows[k] ??= {});
      if (a.a !== j) {
        a.a = j;
        if (d.copied && role === "r1" && a.note === d.ai[k]?.note) {
          a.note = "";
          delete a.quote;
        }
      }
      d.dirty = true;
      const y = b.getBoundingClientRect().top;
      render();
      records();
      const t = document.querySelector('[data-do="' + cmd + '"]');
      if (t) {
        t.focus({ preventScroll: true });
        scrollBy(0, t.getBoundingClientRect().top - y);
      }
      break;
    }
    case "hint":
      dialog(
        k + " · Ölçüt açıklaması",
        `<p>${esc(questions[k][0])}</p><p><i>${esc(questions[k][1])}</i></p><p>${esc(questions[k][2])}</p>${btn("close", "Tamam")}`,
      );
      break;
    case "source":
      dialog(
        "Kaynak metin",
        d.pages
          .map((t, i) => `<h3>${loc(d, i)}</h3><p class="source">${esc(t)}</p>`)
          .join(""),
      );
      break;
    case "agree":
      for (const id of [
        ...codes,
        ...(passes(d.r1) && passes(d.r2) ? ids(d) : []),
      ]) {
        const a = d.r1[id]?.a;
        if (a && a === d.r2[id]?.a && !d.cons[id]?.a) (d.cons[id] ??= {}).a = a;
      }
      d.dirty = true;
      render();
      records();
      break;
    case "remove":
      if (
        list[k].dirty &&
        !confirm(
          "Bu sekmedeki kaydedilmemiş değişiklikler kaybolacak. Kaldırılsın mı?",
        )
      )
        return;
      if (list[k] === d) home();
      list.splice(+k, 1);
      records();
      break;
    case "open":
      open(list[k]);
      break;
    case "matrix":
      matrix();
      break;
    case "csv":
      exportCSV();
      break;
    case "tablecsv":
      exportCSV(true);
      break;
    case "print":
      window.print();
      break;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (b) action(b.dataset.do, b).catch(error);
});
dlg.oncancel = () => {
  waiting = null;
};
$("#brand").onclick = (e) => {
  e.preventDefault();
  home();
};
window.addEventListener("beforeunload", (e) => {
  if (busy || list.some((d) => d.dirty && !d.example)) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener("beforeprint", () => {
  screen.querySelectorAll(".printnote").forEach((el) => el.remove());
  for (const field of screen.querySelectorAll("[data-note]")) {
    if (!field.value.trim()) continue;
    const note = document.createElement("p");
    note.className = "printnote";
    note.textContent = field.value;
    field.after(note);
  }
});
