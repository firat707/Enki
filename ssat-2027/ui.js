import {
  localReading,
  types,
  statuses,
  verdicts,
  domains,
  blank,
  detectType,
  analyse,
  assessment,
  reviewText,
} from "./publication.js";
import {
  checks,
  agreement,
  paths,
  groups,
  quant,
  labels,
  symbols,
  status,
  sections,
  isPlan,
  route,
  stats,
  report,
  passages,
  find,
  suggest,
  restore,
  demo,
} from "./engine.js";
import { refs } from "./sources.js";
import { readFile } from "../files.js";
const $ = (s) => document.querySelector(s),
  main = $("#main"),
  dlg = $("#modal");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const btn = (a, t, cl = "", extra = "") =>
  `<button type="button" class="${cl}" data-act="${a}" ${extra}>${esc(t)}</button>`;
const sm = (t) => `<small>${esc(t)}</small>`;
const arrow =
  '<svg width="14" height="14" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 13 13 3M4 3h9v9"/></svg>';
const link = (k) =>
  `<a href="${refs[k].url}" target="_blank" rel="noopener noreferrer">${esc(refs[k].title)} ${arrow}</a>`;
const sourceList = (ids) =>
  ids
    .map((k) => `<div class="sep">${link(k)}<p>${esc(refs[k].note)}</p></div>`)
    .join("");
const total = Object.values(sections).reduce((s, b) => s + b.items.length, 0);
const glyph = {
  R: "Öncelikli sorun",
  N: "Karşılanmadı",
  U: "Bilgi eksik",
  Y: "Karşılandı",
  B: "Bekliyor",
  X: "Uygulanamaz",
};
let d = demo(),
  signals = [],
  parts = [],
  active = "3.4",
  filter = "all",
  dirty = false,
  pending = null,
  timer,
  reading = 0;
const roleName = () =>
  paths[d.path][0] + (d.path === "mixed" ? " · " + paths[d.quant][0] : "");
function popup(title, body) {
  dlg.classList.remove("wide");
  dlg.innerHTML = `<div class="flex dhead"><h2 id="title">${esc(title)}</h2>${btn("close", "×", "", "aria-label='Kapat'")}</div><div class="content stack">${body}<div id="error" role="alert" hidden></div></div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function notify(s) {
  if (dlg.open) {
    const el = $("#error");
    el.hidden = false;
    el.className = "note";
    el.textContent = s;
    el.scrollIntoView({ block: "nearest" });
    return;
  }
  $("#toast").textContent = s;
  $("#toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").hidden = true), 3800);
}
const okReplace = () =>
  !dirty ||
  confirm(
    "Kaydedilmemiş değerlendirme bu sekmeden kaldırılacak. Devam edilsin mi?",
  );
function use(doc, source = [], changed = false) {
  d = doc;
  detected = null;
  pubMode = "peer";
  pubIndex = d.demo ? 9 : 0;
  dirty = changed;
  active = d.demo ? "3.4" : "";
  parts = source;
  signals = checks(doc, parts);
  filter = "all";
  pending = null;
  dlg.close();
  render();
  window.scrollTo(0, 0);
}
const pct = (n) => (n === null ? "—" : "%" + n);
function card(a, title, value, sub, c = "") {
  return `<button class="card ${c}" data-act="${a}"><span class="flex">${title}<i aria-hidden="true">${arrow}</i></span><b>${value}</b><small>${sub}</small></button>`;
}
function matches(it, f = filter) {
  const s = status(it, d.rows[it.id]);
  return (
    f === "all" ||
    f === s ||
    (f === "issues" && ["R", "N"].includes(s)) ||
    (f === "core" && !!it.en)
  );
}
function tile(it, index) {
  const s = status(it, d.rows[it.id]),
    sel = active === it.id;
  const desc = esc(it.id + " · " + it.q + " · " + glyph[s]);
  return `<button aria-label="${desc}" title="${desc}" aria-pressed="${sel}" class="tile ${s}${sel ? " sel" : ""}${matches(it) ? "" : " fade"}" data-act="item:${it.id}"><i>${symbols[s]}</i>${it.en ? it.id : index + 1}</button>`;
}
function row(b) {
  const s = stats(b.items, d.rows),
    selected = b.items.some((i) => i.id === active),
    screen = b.code === "M0";
  const relevant = stats(
    b.items.filter((it) => matches(it)),
    d.rows,
  );
  const type = relevant.R
    ? "R"
    : relevant.N
      ? "N"
      : relevant.U
        ? "U"
        : relevant.B
          ? "B"
          : relevant.Y
            ? "Y"
            : "X";
  const title = relevant.R
    ? relevant.R + " öncelikli"
    : relevant.N
      ? relevant.N + " sorun"
      : relevant.U
        ? relevant.U + " belirsiz"
        : relevant.B
          ? relevant.B + " bekliyor"
          : relevant.Y
            ? "Karşılandı"
            : "Uygulanamaz";
  const short = b.title;
  const sub = b.kind + (s.X ? " · " + s.X + " uygulanamaz" : "");
  const id =
    b.items.find((x) => matches(x) && status(x, d.rows[x.id]) === type) ||
    b.items.find((x) => matches(x));
  return `<tr class="${selected ? "active" : ""}"><td><span class="area">${short}</span>${sm(sub)}</td><td><div class="tiles">${b.items.map(tile).join("")}</div></td><td title="${screen ? "Puana katılmaz" : "Karşılanan / uygulanabilir · Karar kapsamı " + pct(s.coverage)}"><div class="num">${screen ? (s.Y === 2 ? "✓" : "—") : s.d ? s.Y + " / " + s.d : "—"}</div>${!screen && s.d ? `<div class="bar"><i style="width:${(100 * s.Y) / s.d}%"></i></div>` : ""}</td><td>${btn("item:" + id.id, title, "state " + type)}</td></tr>`;
}
function render() {
  const r = report(d),
    t = r.totals,
    m = paths[d.path][2];
  if (!r.items.some((i) => i.id === active)) active = r.items[0].id;
  const filtered = r.blocks.filter((b) => b.items.some((i) => matches(i)));
  const advanced = !!m && !r.gate;
  const warning = r.gate
    ? `<div class="note"><b>Önce iki uygunluk sorusunu yanıtlayın.</b> ${r.items.some((it) => ["N", "U"].includes(d.rows[it.id]?.a)) ? "Araştırma sorusunu, sunulan verileri ve çalışmanın kapsama uygunluğunu kontrol edin. Puan hesaplanmadı." : "Her iki yanıt da Evet olduğunda desene özgü ölçütler açılır."}</div>`
    : "";
  const counts = (f) => r.items.filter((i) => matches(i, f)).length;
  const first = m
    ? card(
        "core",
        "MMAT özeti",
        r.score === null ? "—" : r.score + "<strong> / 5</strong>",
        r.score === null
          ? "Uygunluk ve yanıtlar bekleniyor"
          : d.path === "mixed"
            ? "En düşük bileşen puanı"
            : "Karşılanan çekirdek ölçüt",
        "main",
      )
    : card(
        "score",
        isPlan(d) ? "Planın incelenmesi" : "İncelenen ölçüt",
        `${t.d - t.B}<strong> / ${t.d}</strong>`,
        "MMAT kapsamı dışında",
        "main",
      );
  const findings = parts.length ? dossier().alerts : [];
  main.innerHTML = `<div class="flex"><div><h1>Analitik puan tablosu</h1><div class="row sub">${d.demo ? '<span class="pill">Kurgusal örnek</span>' : ""}<b>${esc(d.title)}</b></div></div>
 <div class="actions">${btn("pub", "Yayın incelemesi", "outline")}${btn("export", "Rapor ve kayıt", "outline")}${btn("new", "＋ Yeni değerlendirme", "primary")}</div></div>
 <div class="flex sub"><span>${esc(roleName())} ${btn("change", "Düzenle", "link")}</span><div class="actions">${parts.length ? btn("source", "Kaynak metin", "link") : ""}${btn("compare", "İkinci görüş", "link")}${btn("score", "Puanlama nasıl çalışır?", "link")}</div></div>
 ${d.focus ? `<p class="small"><b>İncelenen soru</b> · ${esc(d.focus)}</p>` : ""}
 ${findings.length ? `<div class="signals flex inset"><span><b>Yayın incelemesi</b> · ${findings.length} kontrol noktası · ${esc(findings[0].title)}</span>${btn("inspect", "Kanıtı incele", "link")}</div>` : ""}
 <section class="cards" aria-label="Değerlendirme özeti">
 ${first}
 ${card("score", "Karar kapsamı", pct(t.coverage), r.gate ? "Önce uygunluğu kontrol edin" : t.k + " / " + t.d + " ölçütte evet veya hayır")}
 ${card("filter:R", "Öncelikli sorun", counts("R"), "İncelenecek olumsuz yanıt", counts("R") ? "alert" : "")}
 ${card("filter:U", "Bilgi eksik", counts("U"), "Karar verilemeyen ölçüt", counts("U") ? "uncertain" : "")}
 </section>
 ${warning}
 ${!r.gate && signals.length ? `<div class="signals flex"><span><b>Metin taraması</b> · ${signals.length} kontrol noktası. Bu eşleşmeler puanı değiştirmez.</span>${btn("checks", "İlgili bölümleri incele", "link")}</div>` : ""}
 ${r.inconsistent ? `<div class="note">5.5 için “Evet” seçildi. Nitel veya nicel bileşende karşılanmayan ya da henüz doğrulanmamış bir ölçüt var. ${btn("item:5.5", "5.5’i incele")}</div>` : ""}
 <div class="grid"><section class="box" id="matrix"><div class="topbox"><div class="flex"><h2>Değerlendirme alanları</h2>${sm(r.items.length + " ölçüt · " + counts("B") + " bekliyor")}</div>
 <div class="filters">${Object.entries({
   all: "Tümü",
   issues: "Sorunlar",
   R: "Öncelikli",
   U: "Bilgi eksik",
   B: "Bekleyenler",
   ...(advanced ? { core: "MMAT" } : {}),
 })
   .map(([f, n]) =>
     btn(
       "filter:" + f,
       n + (f === "all" ? "" : " " + counts(f)),
       filter === f ? "on" : "",
       'aria-pressed="' + (filter === f) + '"',
     ),
   )
   .join("")}</div></div>
 <table aria-label="Ölçüt ve puan tablosu"><thead><tr><th>Alan</th><th>Ölçütler</th><th>Evet / Tümü</th><th>Durum</th></tr></thead><tbody>${filtered.map(row).join("")}</tbody></table>
 ${filtered.length ? "" : '<div class="topbox">Bu süzgece uyan ölçüt yok. ' + btn("filter:all", "Tümünü göster") + "</div>"}
 <div class="legend">${["Y", "N", "R", "U", "B", "X"].map((k) => `<span><i class="${k}">${symbols[k]}</i>${glyph[k]}</span>`).join("")}</div>
 <p class="small topbox">Bir hücreye dokunarak ölçütü inceleyin. Satırdaki puan, karşılanan ölçütlerin uygulanabilir ölçütlere oranını gösterir. ${btn("score", "Ayrıntılar", "link")}</p>
 </section><aside class="box detail" id="detail" aria-label="Ölçüt incelemesi"></aside></div>`;
  detail(r);
}
function current() {
  const r = report(d),
    b = r.blocks.find((b) => b.items.some((it) => it.id === active)),
    it = b.items.find((it) => it.id === active);
  return { r, b, it, entry: d.rows[active] || { a: "", note: "", quote: "" } };
}
function detail(r) {
  const { b, it, entry: v } = current(),
    s = status(it, v);
  const control = it.optional ? ["Y", "N", "U", "X"] : ["Y", "N", "U"];
  const result = stats(b.items, d.rows);
  $("#detail").innerHTML =
    `<div class="flex"><span class="code">${it.id} · ${esc(b.kind)}</span><span class="state ${s}">${symbols[s]} ${glyph[s]}</span></div>
 <h2>${esc(it.q)}</h2>
 ${it.en ? `<details class="small"><summary>Özgün MMAT sorusu</summary><p lang="en">${esc(it.en)}</p></details>` : ""}
 <div class="opt inset">${control.map((k) => btn("rate:" + k, labels[k], v.a === k ? "chosen " + k : "", 'aria-pressed="' + (v.a === k) + '"')).join("")}</div>
 <div class="info"><b>${s === "R" ? "Öncelikle inceleyin" : s === "U" ? "Hangi bilgi gerekli?" : "Nasıl değerlendirilir?"}</b>${esc(it.tip)}</div>
 ${signals.some((sig) => sig.id === it.id) ? btn("checks", "Metindeki eşleşmeyi incele", "link") : ""}
 ${it.priority ? '<p class="small inset">SSAT önceliği · Olumsuz yanıt, çıkarımı yakından etkileyebilir. Otomatik dışlama yapılmaz.</p>' : ""}
 <div class="flex inset"><label for="quote">Kanıt veya sayfa</label>${parts.length ? btn("source", "Metinde ara", "link") : ""}</div>
 <textarea id="quote" rows="2" maxlength="1200" placeholder="İlgili alıntıyı veya konumu ekleyin.">${esc(v.quote)}</textarea>
 <label for="note">Gerekçe ve düzeltme notu</label>
 <textarea id="note" maxlength="3000" rows="3" placeholder="Kararınızı neye dayandırdınız?">${esc(v.note)}</textarea>
 <div class="flex">${btn("refs", "Bilimsel dayanak", "link")}${btn("clear", "Yanıtı temizle", "link")}</div>
 <div class="flex sep">${btn("prev", "← Önceki", "outline")}${btn("next", "Sonraki →", "primary")}</div>
 <p class="small inset">${b.title} · ${b.code === "M0" ? "Puana katılmaz" : result.d ? "Karar kapsamı " + pct(result.coverage) + " · " + result.Y + " evet, " + result.N + " hayır, " + result.U + " belirsiz, " + result.B + " bekliyor" : "Uygulanabilir ölçüt yok"}</p>
 ${btn("back", "Tabloya dön ↑", "link")}`;
  for (const k of ["note", "quote"]) {
    const field = $("#" + k);
    field.oninput = () => {
      (d.rows[active] ??= v)[k] = field.value;
      dirty = true;
    };
    field.onchange = () => {
      if (k === "note" && v.a === "X" && !v.note.trim()) {
        v.a = "";
        render();
        notify("Gerekçe silindiği için ölçüt beklemeye alındı.");
      }
    };
  }
}
function goto(id, scroll = true) {
  active = id;
  if (!report(d).items.some((it) => it.id === id && matches(it)))
    filter = "all";
  render();
  if (scroll && innerWidth <= 1000)
    $("#detail").scrollIntoView({ block: "start" });
  else if (scroll) $(".tile.sel")?.scrollIntoView({ block: "nearest" });
}
function rating(a) {
  const { it, entry } = current();
  if (a === "X" && !entry.note.trim()) {
    notify("Bu ölçütün neden uygulanamadığını gerekçe alanına yazın.");
    $("#note").focus();
    return;
  }
  const was = $("#detail").getBoundingClientRect().top;
  if (d.demo && entry.a !== a && demo().rows[active]?.note === entry.note)
    entry.note = "";
  d.rows[active] = { ...entry, a };
  dirty = true;
  if (!matches(it) || report(d).gate) filter = "all";
  render();
  if (innerWidth <= 1000)
    scrollBy(0, $("#detail").getBoundingClientRect().top - was);
  const target = $("#detail [aria-pressed=true]");
  target?.focus({ preventScroll: true });
}
function score() {
  const { totals: t, blocks } = report(d);
  popup(
    "Puanlama ve yorum",
    `
 <p><b>Alan puanı</b> · Her Evet bir puandır. Payda o alandaki uygulanabilir ölçüt sayısıdır. Örneğin 3 Evet, 1 Hayır ve 1 belirsiz yanıt için 3/5 ölçüt doğrulanmıştır. Belirsiz yanıt olumsuz bir karar sayılmaz.</p>
 <p><b>Karar kapsamı</b> · (Evet + Hayır) / uygulanabilir ölçüt sayısı. Örnekte 4/5, yani %80’dir. Kapsam, karar verebildiğiniz ölçütlerin oranını gösterir. Evet ve Hayır için dayanak arayın. Açıklama yetersizse “Karar verilemiyor” seçin. Yüksek kapsam, yüksek kalite anlamına gelmez.</p>
 <p><b>Belirsizliğin etkisi</b> · Bilgi eksikliği giderildiğinde ve boşlar yanıtlandığında ulaşılabilecek Evet sayısı aşağıdadır. Mevcut uygulanabilirlik kararları sabit tutulur. Aralık istatistiksel güven aralığı değildir.</p>
 ${blocks
   .filter((b) => b.code !== "M0")
   .map((b) => {
     const s = stats(b.items, d.rows);
     return `<div class="flex"><span>${b.title}</span><b>${s.d ? s.low + (s.high === s.low ? "" : "–" + s.high) + " / " + s.d + " · " + pct(s.coverage) + " kapsam" : "Uygulanamaz"}</b></div>`;
   })
   .join("")}
 <p>Uygunluk soruları puana katılmaz. Bekleyenler ve “Karar verilemiyor” paydada kalır. Gerekçeli “Uygulanamaz” yalnızca koşullu ek ölçütlerde kullanılabilir ve paydadan çıkar. Tüm yanıtlar uygulanamazsa puan üretilmez.</p>
 <p><b>MMAT özeti</b> · Uygunluk soruları geçildiğinde ve tüm ilgili MMAT ölçütleri yanıtlandığında beş üzerinden Evet sayısı gösterilir. Karma yöntemde nitel, nicel ve bütünleştirme puanlarının en düşüğü alınır. Bu isteğe bağlı özet 2020 raporlama notuna dayanır.</p>
 <p><b>SSAT önceliği</b> · Önceden işaretlenmiş bir ölçütte Hayır, kırmızı ünlem oluşturur. Birbiriyle ilişkili iki uyarı aynı sorundan kaynaklanabilir. İşaretler SSAT’ın inceleme sırasına ilişkin tercihidir. Doğrulanmış bir risk sınıfı veya dışlama eşiği yoktur.</p>
 <p>Alanlar toplanmaz, ağırlıklandırılmaz ve araştırmalar sıralanmaz. Raporlama eksikliği tek başına yöntem hatası göstermez. Protokoller yalnızca plan üzerinden incelenir.</p>
 ${sourceList(["mmreport", "coch", "amstarpmc"])}`,
  );
}
function start(change) {
  pending = change
    ? { ...d, change: true, source: parts }
    : {
        title: "",
        focus: "",
        path: "",
        quant: "",
        version: "ssat2027.1",
        source: [],
      };
  if (change) return choose();
  popup(
    "Yeni değerlendirme",
    `
 <p>Tez, makale, bildiri veya araştırma raporu ekleyin veya boş formla başlayın. Dosya bu tarayıcıda işlenir.</p>
 <label class="drop" id="drop">PDF, DOCX veya TXT ekleyin · En fazla 20 MB<input id="upload" type="file" accept=".pdf,.docx,.txt"></label>
 <label>Ya da araştırma metnini yapıştırın<textarea id="paste" rows="4" maxlength="1200000" placeholder="Amaç, yöntem ve bulgular…"></textarea></label>
 <div id="progress" role="status" class="small"></div>
 <div class="flex">${btn("empty", "Boş formla başla", "outline")}${btn("continue", "Deseni seç →", "primary")}</div>
 <div class="sep flex"><label>Kayıttan devam et<input type="file" id="restore" accept=".json"></label>${btn("demo", "Örneği aç", "outline")}</div>
 ${sm("Kayıt için SSAT 2027 ile indirdiğiniz JSON dosyasını kullanın. Taranmış belgeler için önce metin tanıma gerekir.")}`,
  );
  const load = async (file) => {
    if (!file) return;
    const seq = ++reading,
      pg = $("#progress"),
      inp = $("#paste"),
      go = $('[data-act="continue"]');
    go.disabled = true;
    inp.value = "";
    pending.source = [];
    pg.textContent = "Okunuyor…";
    try {
      const pages = await readFile(file, (v) => (pg.textContent = v));
      if (!pg.isConnected || seq !== reading) return;
      const size = pages.join(" ").trim().length;
      if (size < 30 || size > 1200000)
        throw Error(
          "Okunabilir metin 30 ile 1.200.000 karakter arasında olmalıdır.",
        );
      pending.source = passages(pages);
      pending.title = file.name.replace(/\.[^.]+$/, "").slice(0, 240);
      pg.textContent =
        file.name + " · " + size.toLocaleString("tr-TR") + " karakter okundu.";
    } catch (e) {
      pg.textContent = e.message;
    } finally {
      if (seq === reading) go.disabled = false;
    }
  };
  $("#upload").onchange = (e) => load(e.target.files[0]);
  $("#drop").ondragover = (e) => e.preventDefault();
  $("#drop").ondrop = (e) => {
    e.preventDefault();
    load(e.dataTransfer.files[0]);
  };
  $("#restore").onchange = async (e) => {
    try {
      const doc = await fileDoc(e.target.files[0]);
      if (okReplace()) use(doc);
    } catch (e) {
      notify(e.message);
    }
  };
}
async function fileDoc(file) {
  if (!file || file.size > 3000000)
    throw Error("3 MB altında bir SSAT kayıt dosyası seçin.");
  try {
    const raw = JSON.parse(await file.text());
    const restored = restore(raw);
    if (raw.pub) restored.pub = blank(raw.pub);
    return restored;
  } catch {
    throw Error("Kayıt okunamadı. SSAT 2027 JSON dosyasını kontrol edin.");
  }
}
function choose() {
  const p = pending;
  const hint = suggest(
    p.source
      .slice(0, 35)
      .map((x) => x.text)
      .join(" "),
  );
  popup(
    p.change ? "Değerlendirme kapsamı" : "Araştırmayı tanımlayın",
    `
 <label>Yayın türü · Öneriyi kontrol edin<select id="doctype">${["Belirtilmedi", ...types].map((t, i) => `<option value="${i}" ${(p.change ? types.indexOf(d.pub?.type) : detectType(p.source)) === i - 1 ? "selected" : ""}>${t}</option>`).join("")}</select></label>
 <label>Başlık<input id="name" maxlength="240" value="${esc(p.title)}" placeholder="Araştırmanın kısa adı"></label>
 <label>İncelenen soru veya sonuç<input id="focus" maxlength="400" value="${esc(p.focus)}" placeholder="Örneğin altıncı ayda okuma başarısındaki değişim"></label>
 ${sm("Farklı sonuçlar için ayrı değerlendirme yapın. Deseni, araştırma sorusu ve yöntem bölümünden belirleyin.")}
 ${hint ? `<div class="note">Metinde “${esc(hint.match)}” ifadesi bulundu. Bu yerel sözcük eşleşmesi bir ipucudur. ${btn("path:" + hint.id, paths[hint.id][0] + " seç")}</div>` : ""}
 ${groups
   .map(
     ([group, a, b]) =>
       `<h3>${group}</h3><div class="routes">${Object.keys(paths)
         .slice(a, b)
         .map((id) => choice(id, "path", p.path))
         .join("")}</div>`,
   )
   .join("")}
 <div id="options" class="stack"></div>
 <div class="flex">${btn("close", "Vazgeç", "outline")}${btn("begin", p.change ? "Değişiklikleri uygula" : "Tabloyu aç", "primary")}</div>`,
  );
  options();
}
const choice = (id, name, sel) =>
  `<button class="choice ${id === sel ? "on" : ""}" aria-pressed="${id === sel}" data-act="${name}:${id}">${esc(paths[id][0])}${sm(paths[id][1])}</button>`;
function options() {
  const p = pending;
  if (!p.path) return;
  const check = (k, t) =>
    `<label><input type="checkbox" id="${k}" ${p[k] ? "checked" : ""}> ${t}</label>`;
  $("#options").innerHTML = `<h3 class="sep">Seçim · ${paths[p.path][0]}</h3>
 ${p.path === "mixed" ? '<b>Nicel bileşenin desenini seçin</b><div class="routes">' + quant.map((id) => choice(id, "quant", p.quant)).join("") + "</div>" : ""}
 ${paths[p.path][2] ? check("db", "Tasarım tabanlı araştırma döngülerini de incele") + check("scale", "Ölçme aracının geliştirilmesini veya uyarlanmasını da incele") : sm("Bu desen için özel SSAT ölçütleri kullanılır. MMAT puanı hesaplanmaz.")}
 ${isPlan(p) ? "" : check("ai", "Araştırmada kullanılan yapay zekâyı ayrıca değerlendir")}
 ${p.change ? sm("Desen veya incelenen soru değişirse önceki kararlar yeni değerlendirmeye aktarılmaz. Önce kayıt indirebilirsiniz.") : ""}`;
  for (const key of ["scale", "db", "ai"])
    if ($("#" + key))
      $("#" + key).onchange = (e) => (p[key] = e.target.checked);
}
function begin() {
  const p = pending;
  if (!p.path || (p.path === "mixed" && !p.quant))
    return notify("Araştırma desenini ve gerekiyorsa nicel bileşeni seçin.");
  const opt = !!paths[p.path][2];
  const next = {
    version: "ssat2027.1",
    title: $("#name").value.trim() || "Adsız araştırma",
    focus: $("#focus").value.trim(),
    path: p.path,
    quant: p.path === "mixed" ? p.quant : "",
    ai: !!p.ai && !isPlan(p),
    db: opt && !!p.db,
    scale: opt && !!p.scale,
    rows: {},
    demo: !!p.demo,
  };
  const keep =
    p.change &&
    next.path === d.path &&
    next.quant === d.quant &&
    next.focus === d.focus;
  if (keep) {
    const ids = route(next, true).flatMap((b) => b.items.map((i) => i.id));
    if (
      Object.keys(d.rows).some((k) => !ids.includes(k)) &&
      !confirm("Kaldırılan alanlardaki yanıtlar silinecek. Devam edilsin mi?")
    )
      return;
    next.rows = Object.fromEntries(
      Object.entries(d.rows).filter(([k]) => ids.includes(k)),
    );
  } else if (
    p.change && (Object.keys(d.rows).length || d.pub)
      ? !confirm(
          "Yeni desen veya soru için yanıtlar temizlenecek. Devam edilsin mi?",
        )
      : !okReplace()
  )
    return;
  next.pub = blank(keep ? d.pub : null);
  next.pub.type = types[+$("#doctype").value - 1] || "";
  use(next, p.source, true);
}
function source() {
  const { it } = current();
  popup(
    "Kaynakta kanıt arayın",
    `<h3>${esc(it.q)}</h3>${sm("İlk sonuçlar ölçütle ilişkili sözcüklere göre sıralanır. Eşleşme, ölçütün karşılandığını kanıtlamaz. Alıntının bağlamını kontrol edin.")}
 <input id="search" aria-label="Kaynakta ara" placeholder="Anahtar sözcük girin">
 <div id="matches" class="stack"></div><details><summary>Tüm metin</summary><div id="whole"></div></details>`,
  );
  const run = () => {
    const found = find(parts, it, $("#search").value);
    $("#matches").innerHTML =
      found
        .map(
          (p, i) =>
            `<div class="sep"><p>${esc(p.text)}</p><div class="flex">${sm("Sayfa / bölüm " + p.page)}<button class="link" data-pick="${i}">Kanıt alanına ekle</button></div></div>`,
        )
        .join("") ||
      "Bu sözcüklerle eşleşme bulunamadı. Farklı bir terim deneyin.";
    document.querySelectorAll("[data-pick]").forEach(
      (b) =>
        (b.onclick = () => {
          const p = found[+b.dataset.pick],
            e = current().entry;
          const q = (
            e.quote +
            "\n[s. / bölüm " +
            p.page +
            "] " +
            p.text
          ).trim();
          if (q.length > 1200)
            return notify(
              "Kanıt alanı 1.200 karakteri aşamaz. Önce alıntıyı kısaltın.",
            );
          d.rows[it.id] = { ...e, quote: q };
          dirty = true;
          dlg.close();
          render();
        }),
    );
  };
  $("#search").oninput = run;
  run();
  $("#whole").parentElement.ontoggle = (e) => {
    if (e.target.open)
      $("#whole").textContent = parts.map((p) => p.text).join(" ");
  };
}
function showChecks() {
  popup(
    "Metindeki kontrol noktaları",
    sm(
      "Her konu için ilk sözcük eşleşmesi gösterilir. Olumsuz ifadeler, atıflar ve karşı örnekler de eşleşebilir. Yöntem hakkında karar vermeden önce bağlamı okuyun.",
    ) +
      signals
        .map(
          (sig) =>
            `<div class="sep stack"><h3>${sig.id} · ${sig.title}</h3><p>${sig.why}</p><div class="excerpt">${esc(sig.text)}</div><div class="flex">${sm("Sayfa / bölüm " + sig.page)}${btn("pair:" + sig.id, "Ölçütü incele", "outline")}</div></div>`,
        )
        .join(""),
  );
}
function method() {
  popup(
    "Yöntem ve kaynaklar",
    `
 <p><b>SSAT 2027</b>, Prof. Dr. Mehmet Fırat’ın araştırma değerlendirme projesi kapsamında geliştirilen bağımsız bir araçtır. 2027 sürüm adıdır. Tarama tarihinde MMAT ekibinin yayımladığı son sürüm 2018’dir. SSAT’ın geçerliği ve değerlendiriciler arası güvenirliği henüz sınanmamıştır.</p>
 <h3>Araştırma nasıl sınıflandırılır?</h3>
 <p>Önce belgenin amacını, sonra desenini ve incelenecek sonucu belirleyin. Görüşme, anket ve gözlem verilerine dayalı özgün araştırmalar da kapsamdadır. Bir anket düzey belirliyorsa betimsel, aynı anda ölçülen değişkenler arasındaki ilişkiyi inceliyorsa analitik kesitsel olabilir.</p>
 <p>Birinci grupta MMAT’ın iki uygunluk sorusu ve ilgili beşli ölçüt grupları kullanılır. Karma yöntemde nitel, seçilen nicel desen ve bütünleştirme birlikte incelenir. Ölçütlerin Türkçe anlatımı Enki’den alınmıştır. İngilizce metin her sorunun altında açılabilir.</p>
 <p>Tanısal doğruluk ve ekonomik değerlendirme gibi özel amaçlarda, derlemelerde ve protokollerde yalnızca SSAT alanları kullanılır. Kuramsal yazı ve sistematik olmayan anlatı derlemesi için puan üretilmemelidir. Eğitimde tasarım tabanlı araştırma, veri toplama deseninin üstüne eklenebilir.</p>
 <details><summary>Desenler ve ölçütler nasıl eşleştirildi?</summary><p>Her satırda ilgili ölçüt grupları görünür. Karma yöntemde nicel desen örneği olarak analitik kesitsel araştırma kullanıldı. Tasarım tabanlı araştırma, ek ölçme incelemesi ve yapay zekâ alanları isteğe bağlıdır.</p>
 ${Object.entries(paths)
   .map(
     ([path, v]) =>
       `<div class="sep"><b>${v[0]}</b><p>${route(
         { path, quant: "cross" },
         true,
       )
         .map((b) => b.title)
         .join(" · ")}</p></div>`,
   )
   .join("")}</details>
 <details><summary>Puanlama yöntemleri neden ayrıldı?</summary>
 <p class="sep"><b>MMAT</b> · Karşılanan ölçüt sayısı kısa bir özet sağlar. İki çalışmanın 4/5 alması, sorunlarının aynı olduğu anlamına gelmez. Karma yöntemde en düşük bileşen puanı, zayıf bir bileşenin ortalama içinde kaybolmasını önler.</p>
 <p class="sep"><b>RoB 2, ROBINS-I ve QUADAS-3</b> · Yanlılık değerlendirmesi belirli bir sonuç veya tahmine bağlı olabilir. Bu nedenle her kayıt tek bir soru veya sonuçla ilişkilendirilebilir. Yeni sonuç için ayrı form kullanılır.</p>
 <p class="sep"><b>AMSTAR 2</b> · Bazı kusurlar diğer güçlü yönlerle giderilemez. Bu ilke, öncelikli Hayır yanıtlarının puandan ayrı vurgulanmasına esin verdi. SSAT işaretleri AMSTAR 2 kararları değildir.</p>
 <p class="sep"><b>Raporlama kılavuzları</b> · PRISMA, STROBE ve CONSORT bir işlemin nasıl açıklandığını incelemeye yardım eder. İşlemin yapılmadığı açıkça gösterilmedikçe sessizliği Hayır olarak kodlamayın.</p>
 <p class="sep"><b>SSAT kararı</b> · Öncelik işareti, ilgili işlem başarısız olduğunda temel çıkarım, karşılaştırma veya katılımcı hakları doğrudan etkilenebiliyorsa kullanıldı. Ölçütler arasında eşit uzaklık veya deneysel olarak belirlenmiş ağırlıklar varsayılmadı. Karar kapsamı ve olası Evet aralığı, raporlama eksikliklerinin etkisini ayrı gösterir.</p></details>
 <h3>Kaynak seçimi ve sınırlar</h3>
 <p>Hedefli yöntem taraması · 15 Aralık 2026. MMAT ekibinin sayfaları, araç geliştiricilerinin siteleri, Cochrane, JBI, EQUATOR, WWC, ölçme standartları ve açık erişimli yöntem yayınları incelendi. Arama konuları araştırma deseni, yanlılık riski, raporlama, puanlama ve eğitimde ölçmeydi. Aynı araç ailesine ait birden fazla belge bulunur.</p>
 <p>Desene özgü kararları veya raporlama gerekliliklerini açıklayan birincil kılavuzlar ve yöntem yazıları seçildi. Özet haberler ve erişilemeyen belgeler dışarıda bırakıldı. Tarama sistematik derleme niteliğinde değildir. Kapsamlılık veya karşılaştırmalı üstünlük iddiası yoktur.</p>
 <p>SSAT ek ölçütleri, kaynaklardaki ilkelerin Türkçe yorumudur. Kaynak araçların özgün algoritmalarını uygulamaz. Raporlama kılavuzları bilgi eksiklerini saptamak için kullanılır. Klinik ve eğitim bağlamları arasında doğrudan geçerlik varsayılmaz.</p>
 <div class="actions">${btn("score", "Puanlama kuralları", "outline")}${btn("bank", "Ölçütleri incele", "outline")}${btn("refcsv", "Kaynakları indir", "outline")}</div>
 <h3>${Object.keys(refs).length} kaynak belgesi</h3>
 ${[...new Set(Object.values(refs).map((v) => v.group))].map((g) => `<details><summary>${g}</summary>${sourceList(Object.keys(refs).filter((k) => refs[k].group === g))}</details>`).join("")}`,
  );
}
function library() {
  popup(
    "Ölçütler",
    `<p>${total} ölçüt · 27 MMAT sorusu ve ${total - 27} SSAT ek ölçütü. Her değerlendirmede yalnızca ilgili alanlar açılır.</p>
 ${btn("bankcsv", "Ölçütler ve kaynak eşleştirmeleri · CSV", "outline")}
 <input id="bankSearch" aria-label="Ölçüt ara" placeholder="Örneğin karıştırıcı değişkenler"><div id="catalog" class="stack"></div>`,
  );
  const renderBank = () => {
    const q = $("#bankSearch").value.toLocaleLowerCase("tr").trim();
    $("#catalog").innerHTML =
      Object.values(sections)
        .map((b) => {
          const items = b.items.filter((i) =>
            (i.id + b.title + i.q + i.tip).toLocaleLowerCase("tr").includes(q),
          );
          return !items.length
            ? ""
            : `<details ${q ? "open" : ""}><summary>${b.title} · ${items.length}</summary>${items.map((i) => `<div class="sep"><b>${i.id} · ${esc(i.q)}</b><p>${esc(i.tip)}</p>${sm([i.priority ? "SSAT önceliği" : "", i.optional ? "Koşullu" : ""].filter(Boolean).join(" · "))}</div>`).join("")}${sourceList(b.refs)}</details>`;
        })
        .join("") || "Eşleşme yok.";
  };
  $("#bankSearch").oninput = renderBank;
  renderBank();
}
function download(name, body, type) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([body], { type }));
  a.href = url;
  a.download = "SSAT-2027-" + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function csv(name, rows) {
  download(
    name + ".csv",
    "\uFEFF" +
      rows
        .map((row) =>
          row
            .map(
              (v) =>
                '"' +
                String(v ?? "")
                  .replace(/^[\s]*[=+@-]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(";"),
        )
        .join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
const records = () =>
  report(d).blocks.flatMap((b) =>
    b.items.map((i) => ({ b, i, r: d.rows[i.id] || {} })),
  );
const unresolved = () =>
  records().filter(({ r }) => r.a && !r.note?.trim() && !r.quote?.trim())
    .length;
function exportPanel() {
  const r = report(d);
  popup(
    "Rapor ve kayıt",
    `<p><b>${esc(d.title)}</b> · ${esc(roleName())}</p>
 <p>${r.items.length} ölçüt · ${r.items.filter((i) => !d.rows[i.id]?.a).length} bekleyen · ${unresolved()} gerekçesiz yanıt</p>
 ${r.gate ? '<div class="note">Uygunluk incelemesi tamamlanmadı. Raporda yalnızca uygunluk bilgileri yer alır.</div>' : ""}
 ${btn("print", "Yazdır veya PDF olarak kaydet", "primary")}
 ${btn("csv", "Ölçütleri ve yanıtları indir · CSV", "outline")}
 ${btn("pub", "Yayın incelemesi ve hakem raporu", "outline")}
 ${btn("save", "Özel çalışma kaydı · JSON", "outline")}
 ${d.pub?.reason || d.pub?.verdict ? '<p class="note">Özel kayıt gizli editör notlarını içerir. Yazara göndermeyin.</p>' : ""}
 ${btn("share", "Editör alanları çıkarılmış kayıt · JSON", "outline")}
 ${sm("JSON dosyası, yanıtları, seçtiğiniz alıntıları ve notları içerir. Yüklenen tam metin eklenmez. Kayıt dosyasını Yeni değerlendirme bölümünden açabilirsiniz. Örnek üzerinde yapılan değişiklikler örnek olarak kalır. Paylaşmadan önce kişisel bilgileri kontrol edin.")}`,
  );
}
function printReport(open = true) {
  dlg.close();
  const r = report(d);
  document.querySelector(".print")?.remove();
  const p = document.createElement("article");
  p.className = "print";
  p.innerHTML = `<b>SSAT 2027 · ${d.demo ? "Kurgusal örnek · " : ""}Geliştirme sürümü 1.1</b><h1>${esc(d.title)}</h1>
 <p>${esc(roleName())} · ${esc(d.focus)}</p>
 <p>MMAT özeti ${r.score === null ? "—" : r.score + "/5"} · Karar kapsamı ${pct(r.totals.coverage)} · ${r.critical.length} öncelikli sorun · ${unresolved()} gerekçesiz yanıt</p>
 ${r.gate ? "Uygunluk sorularında iki Evet bulunmadığı için puan hesaplanmadı." : ""}
 ${r.inconsistent ? "5.5 yanıtını nitel ve nicel bileşenlerle karşılaştırın." : ""}
 ${r.blocks
   .map((b) => {
     const s = stats(b.items, d.rows);
     return `<h2>${b.title} · ${b.code === "M0" ? "Uygunluk" : s.d ? s.Y + "/" + s.d + " karşılandı · " + pct(s.coverage) + " kapsam" : "Uygulanamaz"}</h2>
 ${b.items
   .map((i) => {
     const e = d.rows[i.id] || {};
     return `<div><b>${i.id} · ${esc(i.q)}</b><p>${labels[e.a || "B"]}${status(i, e) === "R" ? " · Öncelikli sorun" : ""}</p><p>${esc(e.quote)}</p><p>${esc(e.note)}</p></div>`;
   })
   .join("")}<small>${b.refs.map((k) => refs[k].title).join(" · ")}</small>`;
   })
   .join("")}
 <hr>Her alanın puanı Evet / uygulanabilir ölçüt sayısıdır. Kapsam Evet ve Hayır kararlarının uygulanabilir ölçütler içindeki payıdır. Uygunluk soruları özet dışıdır. Karma yöntemde MMAT özeti üç gruptan en düşük olanıdır. SSAT’ın öncelik işaretleri doğrulanmış kalite sınıfları değildir. MMAT 2018 · Hong ve ark. · SSAT bağımsız Türkçe genişletme.`;
  document.body.append(p);
  if (open) window.print();
}
function compare() {
  popup(
    "İkinci görüş",
    `<p>İki araştırmacı aynı araştırmayı, soruyu ve deseni ayrı ayrı değerlendirsin. İkinci araştırmacının SSAT 2027 JSON dosyasını burada açın. Yanıtlarınız değişmez.</p>
 <label>Diğer değerlendirme<input type="file" id="other" accept=".json"></label><div class="stack" id="pairs"></div>`,
  );
  $("#other").onchange = async (e) => {
    const box = $("#pairs");
    box.innerHTML = "";
    try {
      const o = await fileDoc(e.target.files[0]);
      if (
        ["title", "focus", "path", "quant", "scale", "db", "ai", "demo"].some(
          (k) => (o[k] || "") !== (d[k] || ""),
        )
      )
        throw Error(
          "Başlık, soru veya kapsam farklı. Aynı çalışmaya ait karşılaştırılabilir kayıt seçin.",
        );
      const { n, diff, observed, k } = agreement(d, o);
      box.innerHTML =
        `<b>${n} karşılaştırılabilir karar · ${diff.length} farklı yanıt</b><p>${n ? "Gözlenen uyum " + pct(Math.round(observed * 100)) + " · Cohen’in kappa katsayısı " + (k === null ? "tanımsız" : k.toLocaleString("tr-TR", { maximumFractionDigits: 3 })) : "Karşılaştırılabilir karar yok."}</p><p class="small">Uyum ve ağırlıksız kappa, iki kişinin de Evet, Hayır veya Karar verilemiyor seçeneklerinden birini işaretlediği ölçütler içindir. Uygunluk ve uygulanamaz yanıtları yalnızca fark listesine girer. Tek çalışmada, az sayıda ve birbiriyle ilişkili ölçütten elde edilen katsayı betimseldir. Aracın güvenirliğini göstermez.</p>` +
        diff
          .map(
            (i) =>
              `<div class="sep"><b>${i.id} · ${esc(i.q)}</b><p>Bu kayıt · ${labels[d.rows[i.id].a]}</p><p>Diğer kayıt · ${labels[o.rows[i.id].a]} · ${esc(o.rows[i.id].note)}</p>${btn("pair:" + i.id, "Kararı incele", "link")}</div>`,
          )
          .join("");
    } catch (e) {
      notify(e.message);
    }
  };
}
let pubIndex = 9,
  pubMode = "peer",
  detected = null;
function dossier() {
  if (!d.pub) d.pub = blank({ type: d.demo ? "Makale" : "" });
  if (!detected) detected = analyse(d, parts);
  return detected;
}
function pubPanel() {
  const scan = dossier(),
    a = d.pub,
    i = pubIndex,
    x = a.items[i],
    def = domains[i],
    seg = scan.candidates[i],
    issues = scan.alerts.filter((z) => z.i === i),
    { grouped, r } = assessment(d);
  const select = (name, options, val) =>
    `<select id="${name}">${options.map((t, k) => `<option value="${k}" ${k === val ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  const field = (k, title, root = false) =>
    `<label>${title}<textarea id="pub-${k}" rows="3" maxlength="${k === "e" ? 1200 : 2500}">${esc((root ? a : x)[k])}</textarea></label>`;
  const pane = `<div class="pubnav row">${Object.entries({
    peer: "Hakem",
    author: "Araştırmacı",
    editor: "Editör",
  })
    .map(([k, v]) => btn("role:" + k, v, k === pubMode ? "primary" : "outline"))
    .join("")}</div>
 <div class="small">${esc(d.title)} · ${esc(roleName())} · ${d.demo ? "Kurgusal örnek" : parts.length ? "Yerel inceleme" : "Kaynak metin yüklü değil"}</div>
 <div class="pubmeta"><label>Yayın türü${select("pubtype", ["Seçin", ...types], 1 + types.indexOf(a.type))}</label><label>Sürüm<input id="pubver" value="${esc(a.version)}" maxlength="50"></label></div>
 <div class="small">Görünümler aynı sekmede çalışır. Yetkilendirme sağlamaz. İşaretlenen pasajları ve bağlamlarını kontrol edin.</div>
 <div class="flex"><b>${scan.alerts.length} otomatik uyarı · <span id="pubcount"></span></b>${btn("revision", "Önceki kayıtla karşılaştır", "link")}</div>
 ${scan.alerts.length ? `<div class="row">${scan.alerts.map((z) => btn("area:" + z.i, z.title, "U")).join("")}</div>` : ""}
 <div class="pubgrid"><div class="publist">${domains.map(([t], j) => `<button data-act="area:${j}" class="${j === i ? "selected" : ""}"><span>${j + 1}. ${t}</span><small id="stag${j}"></small></button>`).join("")}</div>
 <div class="stack reviewBody"><h3>${i + 1}. ${def[0]}</h3><p>${def[1]}</p>
 ${issues.map((z) => `<div class="note"><b>Kontrol edin · ${z.title}</b><p>${esc(z.why)}</p><div class="excerpt">${esc(z.p.text)} · ${d.demo ? "Örnek bölüm" : "s. / bölüm"} ${z.p.page}</div><p>${esc(z.fix)}</p></div>`).join("")}
 ${grouped[i].flags.length ? `<div><b>Yöntem tablosundan</b><div class="row">${grouped[i].flags.map((it) => btn("pair:" + it.id, it.id + " · " + labels[d.rows[it.id].a], d.rows[it.id].a)).join("")}</div></div>` : ""}
 ${seg.length ? `<details open><summary>İlgili olabilecek pasajlar · ${seg.length}</summary>${seg.map((z, k) => `<div class="excerpt sep">${esc(z.text)}<div class="flex">${sm("Sayfa / bölüm " + z.page)}${btn("cite:" + k, "Dayanak olarak ekle", "link")}</div></div>`).join("")}</details>` : sm("Otomatik eşleşme bulunamadı. Bu durum konunun yayında eksik olduğunu göstermez.")}
 ${seg.length && globalThis.LanguageModel?.availability ? `<div>${btn("model", "Bu pasajları cihazdaki modelle incele", "outline")}<div id="localResult" class="small" role="status">Yalnızca bu boyutta gösterilen pasajlar kullanılır. Türkçe modelin önceden kurulu olması gerekir.</div></div>` : ""}
 ${field("e", "Metinden dayanak veya konum")}
 <label>İnsan değerlendirmesi${select("verdictDomain", statuses, x.s)}</label>
 ${field("n", "Gerekçe")}${field("fix", "İstenen değişiklik veya öneri")}
 ${pubMode === "author" ? field("reply", "Yazar yanıtı ve değişikliğin yeri") : ""}
 ${i === 10 ? field("literature", "Alanyazın kontrolü · Arama tarihi, sorgu ve benzer çalışmaların DOI bilgileri", true) : ""}
 <div class="flex">${btn("area:" + ((i + 11) % 12), "← Önceki", "outline")}${btn("area:" + ((i + 1) % 12), "Sonraki →", "outline")}</div>
 </div></div>
 ${field("overall", "Yazarla paylaşılabilir genel değerlendirme", true)}
 ${pubMode === "editor" ? `<div class="note stack"><b>Editöre özel</b><p>Yayın kararını editör verir. Uygulama puanlardan karar üretmez. Editör notları özel JSON kaydında ve editör raporunda görünür.</p><label>Karar${select("editorVerdict", verdicts, a.verdict)}</label>${field("reason", "Gizli gerekçe", true)}${r.gate || r.totals.B || r.totals.U ? sm("İncelemede henüz kesinleşmeyen ölçütler var.") : ""}</div>` : ""}
 <div class="flex">${btn("pubpreview", { peer: "Hakem raporunu", author: "Düzeltme planını", editor: "Gizli editör raporunu" }[pubMode] + " önizle", "primary")}${btn("export", "Rapor ve kayıt", "outline")}</div>`;
  popup("Yayın incelemesi", pane);
  dlg.classList.add("wide");
  function redraw() {
    $("#pubcount").textContent =
      a.items.filter((v) => v.s && v.n.trim()).length + "/12 gerekçeli görüş";
    a.items.forEach((v, j) => {
      const tag = $("#stag" + j);
      tag.textContent =
        statuses[v.s] + (v.s && !v.n.trim() ? " · Gerekçe eksik" : "");
      tag.className = ["", "Y", "N", "U", "X"][v.s];
    });
  }
  redraw();
  for (const k of [
    "n",
    "e",
    "fix",
    "reply",
    "overall",
    "literature",
    "reason",
  ]) {
    const el = $("#pub-" + k);
    if (el)
      el.oninput = () => {
        (Object.hasOwn(x, k) ? x : a)[k] = el.value;
        dirty = true;
        redraw();
      };
  }
  $("#verdictDomain").onchange = (e) => {
    x.s = +e.target.value;
    dirty = true;
    redraw();
  };
  $("#pubtype").onchange = (e) => {
    a.type = types[+e.target.value - 1] || "";
    dirty = true;
  };
  $("#pubver").oninput = (e) => {
    a.version = e.target.value;
    dirty = true;
  };
  if ($("#editorVerdict"))
    $("#editorVerdict").onchange = (e) => {
      a.verdict = +e.target.value;
      dirty = true;
    };
}
function revision() {
  popup(
    "Önceki kayıtla karşılaştır",
    `<p>Aynı çalışmanın önceki SSAT JSON kaydını seçin. Değişen kararlar ve inceleme notları gösterilir. Karşılaştırma, değişikliğin makaleye işlendiğini kanıtlamaz.</p><label>Önceki inceleme<input id="previous" type="file" accept=".json"></label><div id="delta" class="stack"></div>${btn("pub", "İncelemeye dön", "outline")}`,
  );
  $("#previous").onchange = async (e) => {
    try {
      const o = await fileDoc(e.target.files[0]);
      if (!$("#delta")) return;
      if (
        ["title", "focus", "path", "quant", "demo", "db", "scale", "ai"].some(
          (k) => (o[k] || "") !== (d[k] || ""),
        )
      )
        throw Error(
          "Başlık, soru veya kapsam farklı. Aynı araştırmanın kaydını seçin.",
        );
      const a = blank(o.pub),
        b = blank(d.pub),
        items = [];
      const block = (t, old, now) =>
        `<div class="sep"><b>${esc(t)}</b><p>Önce · ${esc(old || "—")}</p><p>Şimdi · ${esc(now || "—")}</p></div>`;
      for (const [i, x] of b.items.entries()) {
        const y = a.items[i];
        const format = (v) =>
          [statuses[v.s], v.e, v.n, v.fix, v.reply].filter(Boolean).join(" · ");
        if (format(x) !== format(y))
          items.push(block(domains[i][0], format(y), format(x)));
      }
      for (const key of ["overall", "literature"])
        if (a[key] !== b[key])
          items.push(
            block(
              key === "overall" ? "Genel görüş" : "Alanyazın",
              a[key],
              b[key],
            ),
          );
      const f = (v) =>
        [labels[v?.a || "B"], v?.note, v?.quote].filter(Boolean).join(" · ");
      for (const it of route(d, true).flatMap((v) => v.items)) {
        if (f(d.rows[it.id]) !== f(o.rows[it.id]))
          items.push(
            block(it.id + " · " + it.q, f(o.rows[it.id]), f(d.rows[it.id])),
          );
      }
      $("#delta").innerHTML =
        `<b>Sürüm ${esc(a.version)} → ${esc(b.version)} · ${items.length} değişiklik</b>` +
        items.join("");
    } catch (e) {
      notify(e.message);
    }
  };
}
function previewPublication() {
  const txt = reviewText(d, pubMode, dossier());
  popup(
    "Rapor taslağı",
    `<p>${pubMode === "editor" ? "Gizli editör raporu. Yazarla paylaşmayın." : "Bu taslak özel editör alanlarını içermez. Paylaşmadan önce alıntı ve notları kontrol edin."}</p><div class="excerpt pubtext">${esc(txt)}</div><div class="flex">${btn("pub", "İncelemeye dön", "outline")}${btn("pubtxt", "Metin indir", "outline")}${btn("pubprint", "Yazdır / PDF", "primary")}</div>`,
  );
}

async function action(cmd) {
  const [a, k] = cmd.split(":");
  switch (a) {
    case "inspect":
      pubIndex = dossier().alerts[0].i;
      pubPanel();
      break;
    case "pub":
      pubPanel();
      break;
    case "model": {
      const el = $("#localResult"),
        control = $('[data-act="model"]');
      control.disabled = true;
      el.textContent = "Cihazdaki Türkçe dil modeli kontrol ediliyor…";
      try {
        const result = await localReading(
          pubIndex,
          dossier().candidates[pubIndex],
        );
        el.innerHTML = `<div class="info"><b>Yapay zekâ taslağı · İnsan kontrolü gerekli</b><p>${esc(result.comment)}</p><div class="excerpt">“${esc(result.quote)}” · s. / bölüm ${result.page}</div><p>Alıntı görünen pasajlarda doğrulandı. Yorumun doğruluğunu kaynakla karşılaştırın. Taslak otomatik kaydedilmez.</p></div>`;
      } catch (e) {
        el.textContent =
          "Cihazda Türkçe desteği hazır değil veya yanıt doğrulanamadı. Otomatik karar verilmedi.";
      } finally {
        control.disabled = false;
      }
      break;
    }
    case "role":
      pubMode = k;
      pubPanel();
      break;
    case "area":
      pubIndex = +k;
      pubPanel();
      if (innerWidth < 740) $(".reviewBody").scrollIntoView({ block: "start" });
      break;
    case "cite": {
      const z = dossier().candidates[pubIndex][+k],
        f = $("#pub-e");
      const val = (
        f.value +
        "\n[" +
        (d.demo ? "Örnek bölüm " : "s. / bölüm ") +
        z.page +
        "] " +
        z.text
      ).trim();
      if (val.length > 1200) return notify("Dayanak 1.200 karakteri aşamaz.");
      f.value = val;
      f.dispatchEvent(new Event("input"));
      f.focus();
      break;
    }
    case "revision":
      revision();
      break;
    case "pubpreview":
      previewPublication();
      break;
    case "pubtxt":
      download(
        pubMode + ".txt",
        reviewText(d, pubMode, dossier()),
        "text/plain;charset=utf-8",
      );
      break;
    case "pubprint": {
      const el = document.createElement("article");
      el.className = "print pubtext";
      el.textContent = reviewText(d, pubMode, dossier());
      dlg.close();
      document.body.append(el);
      window.print();
      break;
    }
    case "share": {
      const copy = structuredClone(d);
      if (copy.pub) {
        delete copy.pub.reason;
        delete copy.pub.verdict;
      }
      download(
        "paylasim.json",
        JSON.stringify(copy, null, 2),
        "application/json",
      );
      break;
    }

    case "close":
      dlg.close();
      break;
    case "new":
      start(false);
      break;
    case "change":
      start(true);
      break;
    case "demo":
      if (okReplace()) use(demo());
      break;
    case "empty":
      pending.source = [];
      pending.title = "";
      choose();
      break;
    case "continue": {
      const s = $("#paste").value.trim();
      if (s) {
        pending.source = passages([s]);
        pending.title = "";
      }
      if (!pending.source.length)
        return notify(
          "Dosya ekleyin, metin yapıştırın ya da boş formla başlayın.",
        );
      choose();
      break;
    }
    case "path":
    case "quant":
      pending[a] = k;
      document.querySelectorAll('[data-act^="' + a + ':"]').forEach((el) => {
        const c = el.dataset.act === cmd;
        el.classList.toggle("on", c);
        el.setAttribute("aria-pressed", String(c));
      });
      options();
      $("#options").scrollIntoView({ block: "nearest" });
      break;
    case "begin":
      begin();
      break;
    case "rate":
      rating(k);
      break;
    case "clear":
      rating("");
      break;
    case "item":
      goto(k);
      break;
    case "pair":
      dlg.close();
      goto(k);
      break;
    case "filter":
    case "core": {
      filter = a === "core" ? "core" : k;
      const items = report(d).items.filter((i) => matches(i));
      active = items[0]?.id || active;
      render();
      $("#matrix").scrollIntoView({ block: "nearest" });
      break;
    }
    case "prev":
    case "next": {
      const items = report(d).items.filter((i) => matches(i));
      if (!items.length) return goto(active);
      const i = items.findIndex((it) => it.id === active);
      goto(
        items[(i + items.length + (a === "prev" ? -1 : 1)) % items.length].id,
        innerWidth > 1000,
      );
      break;
    }
    case "back":
      $("#matrix").scrollIntoView({ block: "start" });
      break;
    case "source":
      source();
      break;
    case "score":
      score();
      break;
    case "checks":
      showChecks();
      break;
    case "refs":
      popup(
        current().b.title,
        sm(
          "Kaynaklar bu alanın yöntemsel dayanağını gösterir. SSAT öncelik işaretleri kaynak araçlara ait değildir.",
        ) + sourceList(current().b.refs),
      );
      break;
    case "method":
      method();
      break;
    case "bank":
      library();
      break;
    case "privacy":
      popup(
        "Gizlilik",
        `<p>Dosya, çözümleme ve kararlar bu sekmede işlenir. Değerlendirme verileri sunucuya gönderilmez. Metin araması yerel sözcük eşleşmesine dayanır. Bulut tabanlı yapay zekâ kullanılmaz. Uyumlu tarayıcılarda, isterseniz seçili pasajları cihazdaki Türkçe dil modeline inceletebilirsiniz. Özel JSON kaydını gizli tutun.</p><p>Yenilerseniz oturum kaybolur. Çalışmanızı JSON olarak indirebilirsiniz. Rapor ve kayıtlarınız hassas alıntılar içerebilir.</p>`,
      );
      break;
    case "compare":
      compare();
      break;
    case "export":
      exportPanel();
      break;
    case "print":
      printReport();
      break;
    case "save":
      download("kayit.json", JSON.stringify(d, null, 2), "application/json");
      dirty = false;
      break;
    case "csv":
      csv("rapor", [
        [
          "Başlık",
          "Soru",
          "Desen",
          "Kayıt",
          "Alan",
          "Kod",
          "Ölçüt",
          "Yanıt",
          "Uyarı",
          "Kanıt",
          "Gerekçe",
          "Karşılanan",
          "Uygulanabilir",
          "Karar kapsamı",
          "MMAT /5",
        ],
        ...records().map(({ b, i, r }) => {
          const s = stats(b.items, d.rows),
            u = b.code === "M0";
          return [
            d.title,
            d.focus,
            roleName(),
            d.demo ? "Kurgusal" : "SSAT 2027",
            b.title,
            i.id,
            i.q,
            labels[r.a || "B"],
            glyph[status(i, r)],
            r.quote,
            r.note,
            u ? "" : s.Y,
            u ? "" : s.d,
            u ? "" : pct(s.coverage),
            report(d).score,
          ];
        }),
      ]);
      break;
    case "refcsv":
      csv("kaynaklar", [
        ["Kaynak", "Konu", "Kullanım", "Bağlantı"],
        ...Object.values(refs).map((x) => [x.title, x.group, x.note, x.url]),
      ]);
      break;
    case "bankcsv":
      csv("olcutler", [
        [
          "Alan",
          "Grup",
          "Kod",
          "Ölçüt",
          "Açıklama",
          "Öncelik",
          "Koşullu",
          "Kaynaklar",
        ],
        ...Object.values(sections).flatMap((b) =>
          b.items.map((i) => [
            b.title,
            b.kind,
            i.id,
            i.q,
            i.tip,
            i.priority ? "Evet" : "Hayır",
            i.optional ? "Evet" : "Hayır",
            b.refs.map((k) => refs[k].url).join(" "),
          ]),
        ),
      ]);
      break;
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (el) action(el.dataset.act).catch((e) => notify(e.message));
});
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener("beforeprint", () => {
  if (!document.querySelector(".print")) printReport(false);
});
window.addEventListener("afterprint", () =>
  document.querySelector(".print")?.remove(),
);
render();

const deepLinks = {
  "#inceleme": "pub",
  "#yontem": "method",
  "#olcutler": "bank",
  "#yeni": "new",
  "#puanlama": "score",
};
if (Object.hasOwn(deepLinks, location.hash)) action(deepLinks[location.hash]);
