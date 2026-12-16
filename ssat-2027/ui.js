import { t as trEn, english, onLanguage, setEnglish } from "./locale.js";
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
} from "./publication.js?v=12";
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
} from "./engine.js?v=12";
import { refs } from "./sources.js?v=12";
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
let glyph;
onLanguage(() => {
  glyph = {
    R: trEn("Öncelikli sorun", "Priority concern"),
    N: trEn("Karşılanmadı", "Not met"),
    U: trEn("Bilgi eksik", "Insufficient information"),
    Y: trEn("Karşılandı", "Met"),
    B: trEn("Bekliyor", "Pending"),
    X: trEn("Uygulanamaz", "Not applicable"),
  };
});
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
  dlg.innerHTML = `<div class="flex dhead"><h2 id="title">${esc(title)}</h2>${btn("close", "×", "", trEn("aria-label='Kapat'", "aria-label='Close'"))}</div><div class="content stack">${body}<div id="error" role="alert" hidden></div></div>`;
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
    trEn(
      "Kaydedilmemiş değerlendirme bu sekmeden kaldırılacak. Devam edilsin mi?",
      "This will discard the unsaved assessment in this tab. Continue?",
    ),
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
const pct = (n) => (n === null ? "—" : english ? n + "%" : "%" + n);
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
    ? relevant.R + trEn(" öncelikli", " priority")
    : relevant.N
      ? relevant.N + trEn(" sorun", " concerns")
      : relevant.U
        ? relevant.U + trEn(" belirsiz", " unclear")
        : relevant.B
          ? relevant.B + trEn(" bekliyor", " pending")
          : relevant.Y
            ? trEn("Karşılandı", "Met")
            : trEn("Uygulanamaz", "Not applicable");
  const short = b.title;
  const sub =
    b.kind + (s.X ? " · " + s.X + trEn(" uygulanamaz", " not applicable") : "");
  const id =
    b.items.find((x) => matches(x) && status(x, d.rows[x.id]) === type) ||
    b.items.find((x) => matches(x));
  return `<tr class="${selected ? "active" : ""}"><td><span class="area">${short}</span>${sm(sub)}</td><td><div class="tiles">${b.items.map(tile).join("")}</div></td><td title="${screen ? trEn("Puana katılmaz", "Excluded from scoring") : trEn("Karşılanan / uygulanabilir · Karar kapsamı ", "Met / applicable · Decision coverage ") + pct(s.coverage)}"><div class="num">${screen ? (s.Y === 2 ? "✓" : "—") : s.d ? s.Y + " / " + s.d : "—"}</div>${!screen && s.d ? `<div class="bar"><i style="width:${(100 * s.Y) / s.d}%"></i></div>` : ""}</td><td>${btn("item:" + id.id, title, "state " + type)}</td></tr>`;
}
function render() {
  const r = report(d),
    t = r.totals,
    m = paths[d.path][2];
  if (!r.items.some((i) => i.id === active)) active = r.items[0].id;
  const filtered = r.blocks.filter((b) => b.items.some((i) => matches(i)));
  const advanced = !!m && !r.gate;
  const warning = r.gate
    ? `<div class="note"><b>${trEn("Önce iki uygunluk sorusunu yanıtlayın.", "Answer both screening questions first.")}</b> ${r.items.some((it) => ["N", "U"].includes(d.rows[it.id]?.a)) ? trEn("Araştırma sorusunu, sunulan verileri ve çalışmanın kapsama uygunluğunu kontrol edin. Puan hesaplanmadı.", "Check the research question, available data and eligibility. No score calculated.") : trEn("Her iki yanıt da Evet olduğunda desene özgü ölçütler açılır.", "Design-specific criteria appear after two Yes answers.")}</div>`
    : "";
  const counts = (f) => r.items.filter((i) => matches(i, f)).length;
  const first = m
    ? card(
        "core",
        trEn("MMAT özeti", "MMAT summary"),
        r.score === null ? "—" : r.score + "<strong> / 5</strong>",
        r.score === null
          ? trEn(
              "Uygunluk ve yanıtlar bekleniyor",
              "Awaiting screening and decisions",
            )
          : d.path === "mixed"
            ? trEn("En düşük bileşen puanı", "Lowest component score")
            : trEn("Karşılanan çekirdek ölçüt", "Core criteria met"),
        "main",
      )
    : card(
        "score",
        isPlan(d)
          ? trEn("Planın incelenmesi", "Protocol review")
          : trEn("İncelenen ölçüt", "Criteria reviewed"),
        `${t.d - t.B}<strong> / ${t.d}</strong>`,
        trEn("MMAT kapsamı dışında", "Outside MMAT scope"),
        "main",
      );
  const findings = parts.length ? dossier().alerts : [];
  main.innerHTML = `<div class="flex"><div><h1>${trEn("Analitik puan tablosu", "Analytical scorecard")}</h1><div class="row sub">${d.demo ? trEn('<span class="pill">Kurgusal örnek</span>', '<span class="pill">Illustrative example</span>') : ""}<b>${esc(d.title)}</b></div></div>
 <div class="actions">${btn("pub", trEn("Yayın incelemesi", "Manuscript review"), "outline")}${btn("export", trEn("Rapor ve kayıt", "Reports and records"), "outline")}${btn("new", trEn("＋ Yeni değerlendirme", "＋ New assessment"), "primary")}</div></div>
 <div class="flex sub"><span>${esc(roleName())} ${btn("change", trEn("Düzenle", "Edit"), "link")}</span><div class="actions">${parts.length ? btn("source", trEn("Kaynak metin", "Source text"), "link") : ""}${btn("compare", trEn("İkinci görüş", "Second reviewer"), "link")}${btn("score", trEn("Puanlama nasıl çalışır?", "How does scoring work?"), "link")}</div></div>
 ${d.focus ? `<p class="small"><b>${trEn("İncelenen soru", "Question under review")}</b> · ${esc(d.focus)}</p>` : ""}
 ${findings.length ? `<div class="signals flex inset"><span><b>${trEn("Yayın incelemesi", "Manuscript review")}</b> · ${findings.length} ${trEn("kontrol noktası ·", "checks ·")} ${esc(findings[0].title)}</span>${btn("inspect", trEn("Kanıtı incele", "Inspect evidence"), "link")}</div>` : ""}
 <section class="cards" aria-label="${trEn("Değerlendirme özeti", "Assessment summary")}">
 ${first}
 ${card("score", trEn("Karar kapsamı", "Decision coverage"), pct(t.coverage), r.gate ? trEn("Önce uygunluğu kontrol edin", "Check eligibility first") : t.k + " / " + t.d + trEn(" ölçütte evet veya hayır", " criteria with a Yes or No decision"))}
 ${card("filter:R", trEn("Öncelikli sorun", "Priority concern"), counts("R"), trEn("İncelenecek olumsuz yanıt", "Negative decisions to review"), counts("R") ? "alert" : "")}
 ${card("filter:U", trEn("Bilgi eksik", "Insufficient information"), counts("U"), trEn("Karar verilemeyen ölçüt", "Unclear decisions"), counts("U") ? "uncertain" : "")}
 </section>
 ${warning}
 ${!r.gate && signals.length ? `<div class="signals flex"><span><b>${trEn("Metin taraması", "Text scan")}</b> · ${signals.length} ${trEn("kontrol noktası. Bu eşleşmeler puanı değiştirmez.", "checks. Matches do not affect scores.")}</span>${btn("checks", trEn("İlgili bölümleri incele", "Inspect passages"), "link")}</div>` : ""}
 ${r.inconsistent ? `<div class="note">${trEn("5.5 için “Evet” seçildi. Nitel veya nicel bileşende karşılanmayan ya da henüz doğrulanmamış bir ölçüt var.", "5.5 is marked Yes. At least one qualitative or quantitative criterion is unmet or unverified.")} ${btn("item:5.5", trEn("5.5’i incele", "Review 5.5"))}</div>` : ""}
 <div class="grid"><section class="box" id="matrix"><div class="topbox"><div class="flex"><h2>${trEn("Değerlendirme alanları", "Assessment domains")}</h2>${sm(r.items.length + trEn(" ölçüt · ", " criteria · ") + counts("B") + trEn(" bekliyor", " pending"))}</div>
 <div class="filters">${Object.entries({
   all: trEn("Tümü", "All"),
   issues: trEn("Sorunlar", "Concerns"),
   R: trEn("Öncelikli", "Priority"),
   U: trEn("Bilgi eksik", "Insufficient information"),
   B: trEn("Bekleyenler", "Pending"),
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
 <table aria-label="${trEn("Ölçüt ve puan tablosu", "Criteria and scores")}"><thead><tr><th>${trEn("Alan", "Domain")}</th><th>${trEn("Ölçütler", "Criteria")}</th><th>${trEn("Evet / Tümü", "Yes / Total")}</th><th>${trEn("Durum", "Status")}</th></tr></thead><tbody>${filtered.map(row).join("")}</tbody></table>
 ${filtered.length ? "" : trEn('<div class="topbox">Bu süzgece uyan ölçüt yok. ', '<div class="topbox">No criteria match this filter. ') + btn("filter:all", trEn("Tümünü göster", "Show all")) + "</div>"}
 <div class="legend">${["Y", "N", "R", "U", "B", "X"].map((k) => `<span><i class="${k}">${symbols[k]}</i>${glyph[k]}</span>`).join("")}</div>
 <p class="small topbox">${trEn("Bir hücreye dokunarak ölçütü inceleyin. Satırdaki puan, karşılanan ölçütlerin uygulanabilir ölçütlere oranını gösterir.", "Select a cell to review the criterion. Each row shows how many applicable criteria were met.")} ${btn("score", trEn("Ayrıntılar", "Details"), "link")}</p>
 </section><aside class="box detail" id="detail" aria-label="${trEn("Ölçüt incelemesi", "Criterion review")}"></aside></div>`;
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
 ${it.en && !english ? `<details class="small"><summary>${trEn("Özgün MMAT sorusu", "Original MMAT question")}</summary><p lang="en">${esc(it.en)}</p></details>` : ""}
 <div class="opt inset">${control.map((k) => btn("rate:" + k, labels[k], v.a === k ? "chosen " + k : "", 'aria-pressed="' + (v.a === k) + '"')).join("")}</div>
 <div class="info"><b>${s === "R" ? trEn("Öncelikle inceleyin", "Review first") : s === "U" ? trEn("Hangi bilgi gerekli?", "What information is needed?") : trEn("Nasıl değerlendirilir?", "How to assess")}</b>${esc(it.tip)}</div>
 ${signals.some((sig) => sig.id === it.id) ? btn("checks", trEn("Metindeki eşleşmeyi incele", "Inspect text match"), "link") : ""}
 ${it.priority ? trEn('<p class="small inset">SSAT önceliği · Olumsuz yanıt, çıkarımı yakından etkileyebilir. Otomatik dışlama yapılmaz.</p>', '<p class="small inset">SSAT priority · A negative answer may affect the inference. No automatic exclusion.</p>') : ""}
 <div class="flex inset"><label for="quote">${trEn("Kanıt veya sayfa", "Evidence or page")}</label>${parts.length ? btn("source", trEn("Metinde ara", "Search text"), "link") : ""}</div>
 <textarea id="quote" rows="2" maxlength="1200" placeholder="${trEn("İlgili alıntıyı veya konumu ekleyin.", "Add a quotation or location.")}">${esc(v.quote)}</textarea>
 <label for="note">${trEn("Gerekçe ve düzeltme notu", "Rationale and suggested change")}</label>
 <textarea id="note" maxlength="3000" rows="3" placeholder="${trEn("Kararınızı neye dayandırdınız?", "What supports your decision?")}">${esc(v.note)}</textarea>
 <div class="flex">${btn("refs", trEn("Bilimsel dayanak", "Scientific basis"), "link")}${btn("clear", trEn("Yanıtı temizle", "Clear answer"), "link")}</div>
 <div class="flex sep">${btn("prev", trEn("← Önceki", "← Previous"), "outline")}${btn("next", trEn("Sonraki →", "Next →"), "primary")}</div>
 <p class="small inset">${b.title} · ${b.code === "M0" ? trEn("Puana katılmaz", "Excluded from scoring") : result.d ? trEn("Karar kapsamı ", "Decision coverage ") + pct(result.coverage) + " · " + result.Y + trEn(" evet, ", " yes, ") + result.N + trEn(" hayır, ", " no, ") + result.U + trEn(" belirsiz, ", " unclear, ") + result.B + trEn(" bekliyor", " pending") : trEn("Uygulanabilir ölçüt yok", "No applicable criteria")}</p>
 ${btn("back", trEn("Tabloya dön ↑", "Back to table ↑"), "link")}`;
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
        notify(
          trEn(
            "Gerekçe silindiği için ölçüt beklemeye alındı.",
            "Rationale removed. The decision is now pending.",
          ),
        );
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
    notify(
      trEn(
        "Bu ölçütün neden uygulanamadığını gerekçe alanına yazın.",
        "Explain why this criterion does not apply.",
      ),
    );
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
    trEn("Puanlama ve yorum", "Scoring and interpretation"),
    `
 <p><b>${trEn("Alan puanı", "Domain score")}</b> ${trEn("· Her Evet bir puandır. Payda o alandaki uygulanabilir ölçüt sayısıdır. Örneğin 3 Evet, 1 Hayır ve 1 belirsiz yanıt için 3/5 ölçüt doğrulanmıştır. Belirsiz yanıt olumsuz bir karar sayılmaz.", "· Each Yes counts once. Divide by the number of applicable criteria. Three Yes, one No and one Can’t tell give 3/5. An unclear decision does not count as No.")}</p>
 <p><b>${trEn("Karar kapsamı", "Decision coverage")}</b> ${trEn("· (Evet + Hayır) / uygulanabilir ölçüt sayısı. Örnekte 4/5, yani %80’dir. Kapsam, karar verebildiğiniz ölçütlerin oranını gösterir. Evet ve Hayır için dayanak arayın. Açıklama yetersizse “Karar verilemiyor” seçin. Yüksek kapsam, yüksek kalite anlamına gelmez.", "· (Yes + No) divided by all applicable criteria. In this example 4/5 gives 80%. Look for evidence for both Yes and No. Choose “Can’t tell” when reporting is insufficient. High coverage alone does not establish quality.")}</p>
 <p><b>${trEn("Belirsizliğin etkisi", "Effect of uncertainty")}</b> ${trEn("· Bilgi eksikliği giderildiğinde ve boşlar yanıtlandığında ulaşılabilecek Evet sayısı aşağıdadır. Mevcut uygulanabilirlik kararları sabit tutulur. Aralık istatistiksel güven aralığı değildir.", "· The ranges below show possible Yes counts after all pending and unclear items are resolved, holding applicability fixed. These are not statistical confidence intervals.")}</p>
 ${blocks
   .filter((b) => b.code !== "M0")
   .map((b) => {
     const s = stats(b.items, d.rows);
     return `<div class="flex"><span>${b.title}</span><b>${s.d ? s.low + (s.high === s.low ? "" : "–" + s.high) + " / " + s.d + " · " + pct(s.coverage) + trEn(" kapsam", " coverage") : trEn("Uygulanamaz", "Not applicable")}</b></div>`;
   })
   .join("")}
 <p>${trEn("Uygunluk soruları puana katılmaz. Bekleyenler ve “Karar verilemiyor” paydada kalır. Gerekçeli “Uygulanamaz” yalnızca koşullu ek ölçütlerde kullanılabilir ve paydadan çıkar. Tüm yanıtlar uygulanamazsa puan üretilmez.", "Screening questions are excluded. Pending and unclear items remain in the denominator. Only conditional extensions allow Not applicable with a rationale. These items are excluded. No score is calculated if none apply.")}</p>
 <p><b>${trEn("MMAT özeti", "MMAT summary")}</b> ${trEn("· Uygunluk soruları geçildiğinde ve tüm ilgili MMAT ölçütleri yanıtlandığında beş üzerinden Evet sayısı gösterilir. Karma yöntemde nitel, nicel ve bütünleştirme puanlarının en düşüğü alınır. Bu isteğe bağlı özet 2020 raporlama notuna dayanır.", "· After screening and completion of the relevant MMAT items, the summary counts Yes answers out of five. For mixed methods it uses the lowest of the qualitative, quantitative and integration scores. This optional summary follows the 2020 reporting note.")}</p>
 <p><b>${trEn("SSAT önceliği", "SSAT priority")}</b> ${trEn("· Önceden işaretlenmiş bir ölçütte Hayır, kırmızı ünlem oluşturur. Birbiriyle ilişkili iki uyarı aynı sorundan kaynaklanabilir. İşaretler SSAT’ın inceleme sırasına ilişkin tercihidir. Doğrulanmış bir risk sınıfı veya dışlama eşiği yoktur.", "· A No on a designated criterion triggers a red exclamation mark. Related alerts can share a cause. Flags indicate review priority only. No risk category or exclusion threshold has been validated.")}</p>
 <p>${trEn("Alanlar toplanmaz, ağırlıklandırılmaz ve araştırmalar sıralanmaz. Raporlama eksikliği tek başına yöntem hatası göstermez. Protokoller yalnızca plan üzerinden incelenir.", "Domains are neither aggregated nor weighted. Studies are not ranked. Incomplete reporting alone cannot establish a methodological error. Protocols are assessed on planned methods only.")}</p>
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
    trEn("Yeni değerlendirme", "New assessment"),
    `
 <p>${trEn("Tez, makale, bildiri veya araştırma raporu ekleyin veya boş formla başlayın. Dosya bu tarayıcıda işlenir.", "Add a thesis, article, conference paper or research report, or start with a blank form. This browser processes the file locally.")}</p>
 <label class="drop" id="drop">${trEn("PDF, DOCX veya TXT ekleyin · En fazla 20 MB", "Add PDF, DOCX or TXT · Up to 20 MB")}<input id="upload" type="file" accept=".pdf,.docx,.txt"></label>
 <label>${trEn("Ya da araştırma metnini yapıştırın", "Or paste the study text")}<textarea id="paste" rows="4" maxlength="1200000" placeholder="${trEn("Amaç, yöntem ve bulgular…", "Aim, methods and findings…")}"></textarea></label>
 <div id="progress" role="status" class="small"></div>
 <div class="flex">${btn("empty", trEn("Boş formla başla", "Start with a blank form"), "outline")}${btn("continue", trEn("Deseni seç →", "Choose design →"), "primary")}</div>
 <div class="sep flex"><label>${trEn("Kayıttan devam et", "Resume from file")}<input type="file" id="restore" accept=".json"></label>${btn("demo", trEn("Örneği aç", "Open example"), "outline")}</div>
 ${sm(trEn("Kayıt için SSAT 2027 ile indirdiğiniz JSON dosyasını kullanın. Taranmış belgeler için önce metin tanıma gerekir.", "To resume, select a JSON file exported by SSAT 2027. Scanned documents require optical character recognition first."))}`,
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
    pg.textContent = trEn("Okunuyor…", "Reading…");
    try {
      const pages = await readFile(
        file,
        (v) =>
          (pg.textContent = english
            ? v.replace("Sayfa okunuyor", "Reading page")
            : v),
      );
      if (!pg.isConnected || seq !== reading) return;
      const size = pages.join(" ").trim().length;
      if (size < 30 || size > 1200000)
        throw Error(
          trEn(
            "Okunabilir metin 30 ile 1.200.000 karakter arasında olmalıdır.",
            "Readable text must contain 30 to 1,200,000 characters.",
          ),
        );
      pending.source = passages(pages);
      pending.title = file.name.replace(/\.[^.]+$/, "").slice(0, 240);
      pg.textContent =
        file.name +
        " · " +
        size.toLocaleString(trEn("tr-TR", "en-US")) +
        trEn(" karakter okundu.", " characters read.");
    } catch (e) {
      pg.textContent = english ? fileError(e.message) : e.message;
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
    throw Error(
      trEn(
        "3 MB altında bir SSAT kayıt dosyası seçin.",
        "Select an SSAT record smaller than 3 MB.",
      ),
    );
  try {
    const raw = JSON.parse(await file.text());
    const restored = restore(raw);
    if (raw.pub) restored.pub = blank(raw.pub);
    return restored;
  } catch {
    throw Error(
      trEn(
        "Kayıt okunamadı. SSAT 2027 JSON dosyasını kontrol edin.",
        "Unable to read the record. Check your SSAT 2027 JSON file.",
      ),
    );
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
    p.change
      ? trEn("Değerlendirme kapsamı", "Assessment scope")
      : trEn("Araştırmayı tanımlayın", "Describe the study"),
    `
 <label>${trEn("Yayın türü · Öneriyi kontrol edin", "Publication type · Check the suggestion")}<select id="doctype">${[trEn("Belirtilmedi", "Unspecified"), ...types].map((t, i) => `<option value="${i}" ${(p.change ? types.indexOf(d.pub?.type) : detectType(p.source)) === i - 1 ? "selected" : ""}>${t}</option>`).join("")}</select></label>
 <label>${trEn("Başlık", "Title")}<input id="name" maxlength="240" value="${esc(p.title)}" placeholder="${trEn("Araştırmanın kısa adı", "Short study title")}"></label>
 <label>${trEn("İncelenen soru veya sonuç", "Question or outcome under review")}<input id="focus" maxlength="400" value="${esc(p.focus)}" placeholder="${trEn("Örneğin altıncı ayda okuma başarısındaki değişim", "For example, change in reading achievement at six months")}"></label>
 ${sm(trEn("Farklı sonuçlar için ayrı değerlendirme yapın. Deseni, araştırma sorusu ve yöntem bölümünden belirleyin.", "Assess each outcome separately. Identify the design from the research question and methods."))}
 ${hint ? `<div class="note">${trEn("Metinde “", "Found “")}${esc(hint.match)}${trEn("” ifadesi bulundu. Bu yerel sözcük eşleşmesi bir ipucudur.", "” in the text. This local keyword match is a clue only.")} ${btn("path:" + hint.id, english ? "Select " + paths[hint.id][0] : paths[hint.id][0] + " seç")}</div>` : ""}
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
 <div class="flex">${btn("close", trEn("Vazgeç", "Cancel"), "outline")}${btn("begin", p.change ? trEn("Değişiklikleri uygula", "Apply changes") : trEn("Tabloyu aç", "Open scorecard"), "primary")}</div>`,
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
  $("#options").innerHTML =
    `<h3 class="sep">${trEn("Seçim ·", "Selection ·")} ${paths[p.path][0]}</h3>
 ${p.path === "mixed" ? trEn('<b>Nicel bileşenin desenini seçin</b><div class="routes">', '<b>Choose the quantitative design</b><div class="routes">') + quant.map((id) => choice(id, "quant", p.quant)).join("") + "</div>" : ""}
 ${paths[p.path][2] ? check("db", trEn("Tasarım tabanlı araştırma döngülerini de incele", "Include design-based research cycles")) + check("scale", trEn("Ölçme aracının geliştirilmesini veya uyarlanmasını da incele", "Include instrument development or adaptation")) : sm(trEn("Bu desen için özel SSAT ölçütleri kullanılır. MMAT puanı hesaplanmaz.", "This design uses dedicated SSAT criteria. No MMAT score is calculated."))}
 ${isPlan(p) ? "" : check("ai", trEn("Araştırmada kullanılan yapay zekâyı ayrıca değerlendir", "Assess AI use in the study"))}
 ${p.change ? sm(trEn("Desen veya incelenen soru değişirse önceki kararlar yeni değerlendirmeye aktarılmaz. Önce kayıt indirebilirsiniz.", "Changing the design or question clears previous decisions. You can download a record first.")) : ""}`;
  for (const key of ["scale", "db", "ai"])
    if ($("#" + key))
      $("#" + key).onchange = (e) => (p[key] = e.target.checked);
}
function begin() {
  const p = pending;
  if (!p.path || (p.path === "mixed" && !p.quant))
    return notify(
      trEn(
        "Araştırma desenini ve gerekiyorsa nicel bileşeni seçin.",
        "Select the design and, if applicable, the quantitative component.",
      ),
    );
  const opt = !!paths[p.path][2];
  const next = {
    version: "ssat2027.1",
    title: $("#name").value.trim() || trEn("Adsız araştırma", "Untitled study"),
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
      !confirm(
        trEn(
          "Kaldırılan alanlardaki yanıtlar silinecek. Devam edilsin mi?",
          "Answers in removed domains will be lost. Continue?",
        ),
      )
    )
      return;
    next.rows = Object.fromEntries(
      Object.entries(d.rows).filter(([k]) => ids.includes(k)),
    );
  } else if (
    p.change && (Object.keys(d.rows).length || d.pub)
      ? !confirm(
          trEn(
            "Yeni desen veya soru için yanıtlar temizlenecek. Devam edilsin mi?",
            "A new design or question will clear existing answers. Continue?",
          ),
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
    trEn("Kaynakta kanıt arayın", "Search for evidence"),
    `<h3>${esc(it.q)}</h3>${sm(trEn("İlk sonuçlar ölçütle ilişkili sözcüklere göre sıralanır. Eşleşme, ölçütün karşılandığını kanıtlamaz. Alıntının bağlamını kontrol edin.", "Results are ranked by keywords related to this criterion. Verify the context. A match alone does not establish that a criterion is met."))}
 <input id="search" aria-label="${trEn("Kaynakta ara", "Search source")}" placeholder="${trEn("Anahtar sözcük girin", "Enter keywords")}">
 <div id="matches" class="stack"></div><details><summary>${trEn("Tüm metin", "Full text")}</summary><div id="whole"></div></details>`,
  );
  const run = () => {
    const found = find(parts, it, $("#search").value);
    $("#matches").innerHTML =
      found
        .map(
          (p, i) =>
            `<div class="sep"><p>${esc(p.text)}</p><div class="flex">${sm(trEn("Sayfa / bölüm ", "Page / section ") + p.page)}<button class="link" data-pick="${i}">${trEn("Kanıt alanına ekle", "Add as evidence")}</button></div></div>`,
        )
        .join("") ||
      trEn(
        "Bu sözcüklerle eşleşme bulunamadı. Farklı bir terim deneyin.",
        "No matches. Try a different term.",
      );
    document.querySelectorAll("[data-pick]").forEach(
      (b) =>
        (b.onclick = () => {
          const p = found[+b.dataset.pick],
            e = current().entry;
          const q = (
            e.quote +
            trEn("\n[s. / bölüm ", "\n[p. / section ") +
            p.page +
            "] " +
            p.text
          ).trim();
          if (q.length > 1200)
            return notify(
              trEn(
                "Kanıt alanı 1.200 karakteri aşamaz. Önce alıntıyı kısaltın.",
                "Evidence cannot exceed 1,200 characters. Shorten the quotation first.",
              ),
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
    trEn("Metindeki kontrol noktaları", "Passages to check"),
    sm(
      trEn(
        "Her konu için ilk sözcük eşleşmesi gösterilir. Olumsuz ifadeler, atıflar ve karşı örnekler de eşleşebilir. Yöntem hakkında karar vermeden önce bağlamı okuyun.",
        "Only the first match for each topic appears. Negations, citations and counterexamples can match too. Read the context before judging the method.",
      ),
    ) +
      signals
        .map(
          (sig) =>
            `<div class="sep stack"><h3>${sig.id} · ${sig.title}</h3><p>${sig.why}</p><div class="excerpt">${esc(sig.text)}</div><div class="flex">${sm(trEn("Sayfa / bölüm ", "Page / section ") + sig.page)}${btn("pair:" + sig.id, trEn("Ölçütü incele", "Review criterion"), "outline")}</div></div>`,
        )
        .join(""),
  );
}
function method() {
  popup(
    trEn("Yöntem ve kaynaklar", "Methods and sources"),
    `
 <p><b>SSAT 2027</b>${trEn(", Prof. Dr. Mehmet Fırat’ın araştırma değerlendirme projesi kapsamında geliştirilen bağımsız bir araçtır. 2027 sürüm adıdır. Tarama tarihinde MMAT ekibinin yayımladığı son sürüm 2018’dir. SSAT’ın geçerliği ve değerlendiriciler arası güvenirliği henüz sınanmamıştır.", " is an independent research appraisal tool developed as part of Prof. Mehmet Fırat’s research project. 2027 is the edition name. The most recent MMAT edition identified was 2018. SSAT validity and inter-rater reliability have yet to be tested.")}</p>
 <h3>${trEn("Araştırma nasıl sınıflandırılır?", "How do I classify a study?")}</h3>
 <p>${trEn("Önce belgenin amacını, sonra desenini ve incelenecek sonucu belirleyin. Görüşme, anket ve gözlem verilerine dayalı özgün araştırmalar da kapsamdadır. Bir anket düzey belirliyorsa betimsel, aynı anda ölçülen değişkenler arasındaki ilişkiyi inceliyorsa analitik kesitsel olabilir.", "Identify the purpose, design and outcome of interest. Original studies based on interviews, questionnaires and observations are eligible. A survey may describe levels or examine associations between concurrently measured variables. The latter is analytical cross-sectional research.")}</p>
 <p>${trEn("Birinci grupta MMAT’ın iki uygunluk sorusu ve ilgili beşli ölçüt grupları kullanılır. Karma yöntemde nitel, seçilen nicel desen ve bütünleştirme birlikte incelenir. Ölçütlerin Türkçe anlatımı Enki’den alınmıştır. İngilizce metin her sorunun altında açılabilir.", "The first group uses two MMAT screening questions and the relevant sets of five criteria. Mixed methods studies require qualitative, quantitative and integration assessments. English MMAT items use the original wording. Turkish adaptations come from Enki.")}</p>
 <p>${trEn("Tanısal doğruluk ve ekonomik değerlendirme gibi özel amaçlarda, derlemelerde ve protokollerde yalnızca SSAT alanları kullanılır. Kuramsal yazı ve sistematik olmayan anlatı derlemesi için puan üretilmemelidir. Eğitimde tasarım tabanlı araştırma, veri toplama deseninin üstüne eklenebilir.", "Specialized studies such as diagnostic accuracy and economic evaluation, evidence syntheses and protocols use SSAT domains only. Do not score theoretical papers or non-systematic narrative reviews. In education, design-based research can supplement the data collection design.")}</p>
 <details><summary>${trEn("Desenler ve ölçütler nasıl eşleştirildi?", "How are designs mapped to criteria?")}</summary><p>${trEn("Her satırda ilgili ölçüt grupları görünür. Karma yöntemde nicel desen örneği olarak analitik kesitsel araştırma kullanıldı. Tasarım tabanlı araştırma, ek ölçme incelemesi ve yapay zekâ alanları isteğe bağlıdır.", "Each row lists the relevant domains. The mixed methods example uses an analytical cross-sectional quantitative component. Design-based research, supplementary measurement review and AI use are optional.")}</p>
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
 <details><summary>${trEn("Puanlama yöntemleri neden ayrıldı?", "Why separate the scoring approaches?")}</summary>
 <p class="sep"><b>MMAT</b> ${trEn("· Karşılanan ölçüt sayısı kısa bir özet sağlar. İki çalışmanın 4/5 alması, sorunlarının aynı olduğu anlamına gelmez. Karma yöntemde en düşük bileşen puanı, zayıf bir bileşenin ortalama içinde kaybolmasını önler.", "· A count of criteria met is a concise summary. Two studies scoring 4/5 may have different limitations. Using the lowest component score in mixed methods keeps weaknesses visible.")}</p>
 <p class="sep"><b>${trEn("RoB 2, ROBINS-I ve QUADAS-3", "RoB 2, ROBINS-I and QUADAS-3")}</b> ${trEn("· Yanlılık değerlendirmesi belirli bir sonuç veya tahmine bağlı olabilir. Bu nedenle her kayıt tek bir soru veya sonuçla ilişkilendirilebilir. Yeni sonuç için ayrı form kullanılır.", "· Risk of bias can depend on the specific outcome or estimate. Link each assessment to a single question or outcome. Start a separate form for another outcome.")}</p>
 <p class="sep"><b>AMSTAR 2</b> ${trEn("· Bazı kusurlar diğer güçlü yönlerle giderilemez. Bu ilke, öncelikli Hayır yanıtlarının puandan ayrı vurgulanmasına esin verdi. SSAT işaretleri AMSTAR 2 kararları değildir.", "· Some weaknesses cannot be offset by other strengths. This informed the separate highlighting of priority negative decisions. SSAT flags do not represent AMSTAR 2 judgments.")}</p>
 <p class="sep"><b>${trEn("Raporlama kılavuzları", "Reporting guidelines")}</b> ${trEn("· PRISMA, STROBE ve CONSORT bir işlemin nasıl açıklandığını incelemeye yardım eder. İşlemin yapılmadığı açıkça gösterilmedikçe sessizliği Hayır olarak kodlamayın.", "· PRISMA, STROBE and CONSORT help assess reporting. Avoid coding silence as No without clear evidence that a procedure was omitted.")}</p>
 <p class="sep"><b>${trEn("SSAT kararı", "SSAT rationale")}</b> ${trEn("· Öncelik işareti, ilgili işlem başarısız olduğunda temel çıkarım, karşılaştırma veya katılımcı hakları doğrudan etkilenebiliyorsa kullanıldı. Ölçütler arasında eşit uzaklık veya deneysel olarak belirlenmiş ağırlıklar varsayılmadı. Karar kapsamı ve olası Evet aralığı, raporlama eksikliklerinin etkisini ayrı gösterir.", "· Priority criteria concern direct threats to inference, comparisons or participant rights. No equal intervals or empirical weights are assumed. Coverage and the range of possible Yes counts illustrate the effect of incomplete reporting.")}</p></details>
 <h3>${trEn("Kaynak seçimi ve sınırlar", "Source selection and limitations")}</h3>
 <p>${trEn("Hedefli yöntem taraması · 15 Aralık 2026. MMAT ekibinin sayfaları, araç geliştiricilerinin siteleri, Cochrane, JBI, EQUATOR, WWC, ölçme standartları ve açık erişimli yöntem yayınları incelendi. Arama konuları araştırma deseni, yanlılık riski, raporlama, puanlama ve eğitimde ölçmeydi. Aynı araç ailesine ait birden fazla belge bulunur.", "A targeted methods search on 15 December 2026 covered MMAT and other tool developers, Cochrane, JBI, EQUATOR, WWC, measurement standards and open methodological publications. Topics included design, risk of bias, reporting, scoring and educational measurement. Some tools have multiple references.")}</p>
 <p>${trEn("Desene özgü kararları veya raporlama gerekliliklerini açıklayan birincil kılavuzlar ve yöntem yazıları seçildi. Özet haberler ve erişilemeyen belgeler dışarıda bırakıldı. Tarama sistematik derleme niteliğinde değildir. Kapsamlılık veya karşılaştırmalı üstünlük iddiası yoktur.", "Primary guidance and methodological papers describing design-specific decisions or reporting requirements were included. News summaries and inaccessible documents were excluded. This targeted search makes no claim to systematic coverage or comparative superiority.")}</p>
 <p>${trEn("SSAT ek ölçütleri, kaynaklardaki ilkelerin Türkçe yorumudur. Kaynak araçların özgün algoritmalarını uygulamaz. Raporlama kılavuzları bilgi eksiklerini saptamak için kullanılır. Klinik ve eğitim bağlamları arasında doğrudan geçerlik varsayılmaz.", "SSAT extensions interpret principles from these sources. They do not implement the original algorithms. Reporting guidelines help identify missing information. Validity across clinical and educational settings cannot be assumed.")}</p>
 <div class="actions">${btn("score", trEn("Puanlama kuralları", "Scoring rules"), "outline")}${btn("bank", trEn("Ölçütleri incele", "Explore criteria"), "outline")}${btn("refcsv", trEn("Kaynakları indir", "Download references"), "outline")}</div>
 <h3>${Object.keys(refs).length} ${trEn("kaynak belgesi", "source documents")}</h3>
 ${[...new Set(Object.values(refs).map((v) => v.group))].map((g) => `<details><summary>${g}</summary>${sourceList(Object.keys(refs).filter((k) => refs[k].group === g))}</details>`).join("")}`,
  );
}
function library() {
  popup(
    trEn("Ölçütler", "Criteria"),
    `<p>${total} ${trEn("ölçüt · 27 MMAT sorusu ve", "criteria · 27 MMAT questions and")} ${total - 27} ${trEn("SSAT ek ölçütü. Her değerlendirmede yalnızca ilgili alanlar açılır.", "SSAT extensions. Each assessment shows only relevant domains.")}</p>
 ${btn("bankcsv", trEn("Ölçütler ve kaynak eşleştirmeleri · CSV", "Criteria and sources · CSV"), "outline")}
 <input id="bankSearch" aria-label="${trEn("Ölçüt ara", "Search criteria")}" placeholder="${trEn("Örneğin karıştırıcı değişkenler", "For example, confounding")}"><div id="catalog" class="stack"></div>`,
  );
  const renderBank = () => {
    const q = $("#bankSearch").value.toLocaleLowerCase(trEn("tr", "en")).trim();
    $("#catalog").innerHTML =
      Object.values(sections)
        .map((b) => {
          const items = b.items.filter((i) =>
            (i.id + b.title + i.q + i.tip)
              .toLocaleLowerCase(trEn("tr", "en"))
              .includes(q),
          );
          return !items.length
            ? ""
            : `<details ${q ? "open" : ""}><summary>${b.title} · ${items.length}</summary>${items.map((i) => `<div class="sep"><b>${i.id} · ${esc(i.q)}</b><p>${esc(i.tip)}</p>${sm([i.priority ? trEn("SSAT önceliği", "SSAT priority") : "", i.optional ? trEn("Koşullu", "Conditional") : ""].filter(Boolean).join(" · "))}</div>`).join("")}${sourceList(b.refs)}</details>`;
        })
        .join("") || trEn("Eşleşme yok.", "No matches.");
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
    trEn("Rapor ve kayıt", "Reports and records"),
    `<p><b>${esc(d.title)}</b> · ${esc(roleName())}</p>
 <p>${r.items.length} ${trEn("ölçüt ·", "criteria ·")} ${r.items.filter((i) => !d.rows[i.id]?.a).length} ${trEn("bekleyen ·", "pending ·")} ${unresolved()} ${trEn("gerekçesiz yanıt", "without rationale")}</p>
 ${r.gate ? trEn('<div class="note">Uygunluk incelemesi tamamlanmadı. Raporda yalnızca uygunluk bilgileri yer alır.</div>', '<div class="note">Screening incomplete. Only screening information appears in the report.</div>') : ""}
 ${btn("print", trEn("Yazdır veya PDF olarak kaydet", "Print or save as PDF"), "primary")}
 ${btn("csv", trEn("Ölçütleri ve yanıtları indir · CSV", "Download criteria and decisions · CSV"), "outline")}
 ${btn("pub", trEn("Yayın incelemesi ve hakem raporu", "Manuscript review and peer review report"), "outline")}
 ${btn("save", trEn("Özel çalışma kaydı · JSON", "Private record · JSON"), "outline")}
 ${d.pub?.reason || d.pub?.verdict ? trEn('<p class="note">Özel kayıt gizli editör notlarını içerir. Yazara göndermeyin.</p>', '<p class="note">The private record includes confidential editorial notes. Do not send it to the author.</p>') : ""}
 ${btn("share", trEn("Editör alanları çıkarılmış kayıt · JSON", "Record without private editorial fields · JSON"), "outline")}
 ${sm(trEn("JSON dosyası, yanıtları, seçtiğiniz alıntıları ve notları içerir. Yüklenen tam metin eklenmez. Kayıt dosyasını Yeni değerlendirme bölümünden açabilirsiniz. Örnek üzerinde yapılan değişiklikler örnek olarak kalır. Paylaşmadan önce kişisel bilgileri kontrol edin.", "JSON includes decisions, selected excerpts and notes. Full source text is excluded. Reopen it under New assessment. Edited examples retain their example status. Check personal information before sharing."))}`,
  );
}
function printReport(open = true) {
  dlg.close();
  const r = report(d);
  document.querySelector(".print")?.remove();
  const p = document.createElement("article");
  p.className = "print";
  p.innerHTML = `<b>SSAT 2027 · ${d.demo ? trEn("Kurgusal örnek · ", "Illustrative example · ") : ""}${trEn("Geliştirme sürümü 1.2", "Development version 1.2")}</b><h1>${esc(d.title)}</h1>
 <p>${esc(roleName())} · ${esc(d.focus)}</p>
 <p>${trEn("MMAT özeti", "MMAT summary")} ${r.score === null ? "—" : r.score + "/5"} ${trEn("· Karar kapsamı", "· Decision coverage")} ${pct(r.totals.coverage)} · ${r.critical.length} ${trEn("öncelikli sorun ·", "priority concerns ·")} ${unresolved()} ${trEn("gerekçesiz yanıt", "without rationale")}</p>
 ${r.gate ? trEn("Uygunluk sorularında iki Evet bulunmadığı için puan hesaplanmadı.", "Scoring requires two Yes answers at screening.") : ""}
 ${r.inconsistent ? trEn("5.5 yanıtını nitel ve nicel bileşenlerle karşılaştırın.", "Compare item 5.5 with both study components.") : ""}
 ${r.blocks
   .map((b) => {
     const s = stats(b.items, d.rows);
     return `<h2>${b.title} · ${b.code === "M0" ? trEn("Uygunluk", "Screening") : s.d ? s.Y + "/" + s.d + trEn(" karşılandı · ", " met · ") + pct(s.coverage) + trEn(" kapsam", " coverage") : trEn("Uygulanamaz", "Not applicable")}</h2>
 ${b.items
   .map((i) => {
     const e = d.rows[i.id] || {};
     return `<div><b>${i.id} · ${esc(i.q)}</b><p>${labels[e.a || "B"]}${status(i, e) === "R" ? trEn(" · Öncelikli sorun", " · Priority concern") : ""}</p><p>${esc(e.quote)}</p><p>${esc(e.note)}</p></div>`;
   })
   .join("")}<small>${b.refs.map((k) => refs[k].title).join(" · ")}</small>`;
   })
   .join("")}
 <hr>${trEn("Her alanın puanı Evet / uygulanabilir ölçüt sayısıdır. Kapsam Evet ve Hayır kararlarının uygulanabilir ölçütler içindeki payıdır. Uygunluk soruları özet dışıdır. Karma yöntemde MMAT özeti üç gruptan en düşük olanıdır. SSAT’ın öncelik işaretleri doğrulanmış kalite sınıfları değildir. MMAT 2018 · Hong ve ark. · SSAT bağımsız genişletme.", "Each score counts Yes answers among applicable criteria. Coverage is the proportion with Yes or No decisions. Screening is excluded. Mixed methods use the lowest of three component scores. SSAT flags are unvalidated review priorities. MMAT 2018 · Hong et al. · SSAT independent extension.")}`;
  document.body.append(p);
  if (open) window.print();
}
function compare() {
  popup(
    trEn("İkinci görüş", "Second reviewer"),
    `<p>${trEn("İki araştırmacı aynı araştırmayı, soruyu ve deseni ayrı ayrı değerlendirsin. İkinci araştırmacının SSAT 2027 JSON dosyasını burada açın. Yanıtlarınız değişmez.", "Two reviewers should assess the same study, question and design independently. Open the second reviewer’s SSAT 2027 JSON file here. Your decisions will remain unchanged.")}</p>
 <label>${trEn("Diğer değerlendirme", "Other assessment")}<input type="file" id="other" accept=".json"></label><div class="stack" id="pairs"></div>`,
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
          trEn(
            "Başlık, soru veya kapsam farklı. Aynı çalışmaya ait karşılaştırılabilir kayıt seçin.",
            "Title, question or scope differs. Select a comparable record for this study.",
          ),
        );
      const { n, diff, observed, k } = agreement(d, o);
      box.innerHTML =
        `<b>${n} ${trEn("karşılaştırılabilir karar ·", "comparable decisions ·")} ${diff.length} ${trEn("farklı yanıt", "differences")}</b><p>${n ? trEn("Gözlenen uyum ", "Observed agreement ") + pct(Math.round(observed * 100)) + trEn(" · Cohen’in kappa katsayısı ", " · Cohen’s kappa ") + (k === null ? trEn("tanımsız", "undefined") : k.toLocaleString(trEn("tr-TR", "en-US"), { maximumFractionDigits: 3 })) : trEn("Karşılaştırılabilir karar yok.", "No comparable decisions.")}</p><p class="small">${trEn("Uyum ve ağırlıksız kappa, iki kişinin de Evet, Hayır veya Karar verilemiyor seçeneklerinden birini işaretlediği ölçütler içindir. Uygunluk ve uygulanamaz yanıtları yalnızca fark listesine girer. Tek çalışmada, az sayıda ve birbiriyle ilişkili ölçütten elde edilen katsayı betimseldir. Aracın güvenirliğini göstermez.", "Agreement and unweighted kappa include criteria scored Yes, No or Can’t tell by both reviewers. Screening and inapplicable items appear only in the differences list. With few related criteria in a single study, this descriptive statistic cannot establish instrument reliability.")}</p>` +
        diff
          .map(
            (i) =>
              `<div class="sep"><b>${i.id} · ${esc(i.q)}</b><p>${trEn("Bu kayıt ·", "This record ·")} ${labels[d.rows[i.id].a]}</p><p>${trEn("Diğer kayıt ·", "Other record ·")} ${labels[o.rows[i.id].a]} · ${esc(o.rows[i.id].note)}</p>${btn("pair:" + i.id, trEn("Kararı incele", "Review decision"), "link")}</div>`,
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
  if (!d.pub) d.pub = blank({ type: d.demo ? trEn("Makale", "Article") : "" });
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
    peer: trEn("Hakem", "Reviewer"),
    author: trEn("Araştırmacı", "Researcher"),
    editor: trEn("Editör", "Editor"),
  })
    .map(([k, v]) => btn("role:" + k, v, k === pubMode ? "primary" : "outline"))
    .join("")}</div>
 <div class="small">${esc(d.title)} · ${esc(roleName())} · ${d.demo ? trEn("Kurgusal örnek", "Illustrative example") : parts.length ? trEn("Yerel inceleme", "Local review") : trEn("Kaynak metin yüklü değil", "No source loaded")}</div>
 <div class="pubmeta"><label>${trEn("Yayın türü", "Publication type")}${select("pubtype", [trEn("Seçin", "Select"), ...types], 1 + types.indexOf(a.type))}</label><label>${trEn("Sürüm", "Version")}<input id="pubver" value="${esc(a.version)}" maxlength="50"></label></div>
 <div class="small">${trEn("Görünümler aynı sekmede çalışır. Yetkilendirme sağlamaz. İşaretlenen pasajları ve bağlamlarını kontrol edin.", "These views share one tab and provide no access controls. Check each passage in context.")}</div>
 <div class="flex"><b>${scan.alerts.length} ${trEn("otomatik uyarı ·", "automatic alerts ·")} <span id="pubcount"></span></b>${btn("revision", trEn("Önceki kayıtla karşılaştır", "Compare previous record"), "link")}</div>
 ${scan.alerts.length ? `<div class="row">${scan.alerts.map((z) => btn("area:" + z.i, z.title, "U")).join("")}</div>` : ""}
 <div class="pubgrid"><div class="publist">${domains.map(([t], j) => `<button data-act="area:${j}" class="${j === i ? "selected" : ""}"><span>${j + 1}. ${t}</span><small id="stag${j}"></small></button>`).join("")}</div>
 <div class="stack reviewBody"><h3>${i + 1}. ${def[0]}</h3><p>${def[1]}</p>
 ${issues.map((z) => `<div class="note"><b>${trEn("Kontrol edin ·", "Check ·")} ${z.title}</b><p>${esc(z.why)}</p><div class="excerpt">${esc(z.p.text)} · ${d.demo ? trEn("Örnek bölüm", "Example section") : trEn("s. / bölüm", "p. / section")} ${z.p.page}</div><p>${esc(z.fix)}</p></div>`).join("")}
 ${grouped[i].flags.length ? `<div><b>${trEn("Yöntem tablosundan", "From the scorecard")}</b><div class="row">${grouped[i].flags.map((it) => btn("pair:" + it.id, it.id + " · " + labels[d.rows[it.id].a], d.rows[it.id].a)).join("")}</div></div>` : ""}
 ${seg.length ? `<details open><summary>${trEn("İlgili olabilecek pasajlar ·", "Potentially relevant passages ·")} ${seg.length}</summary>${seg.map((z, k) => `<div class="excerpt sep">${esc(z.text)}<div class="flex">${sm(trEn("Sayfa / bölüm ", "Page / section ") + z.page)}${btn("cite:" + k, trEn("Dayanak olarak ekle", "Add as evidence"), "link")}</div></div>`).join("")}</details>` : sm(trEn("Otomatik eşleşme bulunamadı. Bu durum konunun yayında eksik olduğunu göstermez.", "No automatic matches. The manuscript may still address this topic."))}
 ${seg.length && globalThis.LanguageModel?.availability ? `<div>${btn("model", trEn("Bu pasajları cihazdaki modelle incele", "Review passages with the on-device model"), "outline")}<div id="localResult" class="small" role="status">${trEn("Yalnızca bu boyutta gösterilen pasajlar kullanılır. Türkçe modelin önceden kurulu olması gerekir.", "Only passages shown in this domain are used. Requires a preinstalled English model.")}</div></div>` : ""}
 ${field("e", trEn("Metinden dayanak veya konum", "Supporting text or location"))}
 <label>${trEn("İnsan değerlendirmesi", "Human review")}${select("verdictDomain", statuses, x.s)}</label>
 ${field("n", trEn("Gerekçe", "Rationale"))}${field("fix", trEn("İstenen değişiklik veya öneri", "Requested change or suggestion"))}
 ${pubMode === "author" ? field("reply", trEn("Yazar yanıtı ve değişikliğin yeri", "Author response and location of change")) : ""}
 ${i === 10 ? field("literature", trEn("Alanyazın kontrolü · Arama tarihi, sorgu ve benzer çalışmaların DOI bilgileri", "Literature check · Search date, query and DOIs of comparable studies"), true) : ""}
 <div class="flex">${btn("area:" + ((i + 11) % 12), trEn("← Önceki", "← Previous"), "outline")}${btn("area:" + ((i + 1) % 12), trEn("Sonraki →", "Next →"), "outline")}</div>
 </div></div>
 ${field("overall", trEn("Yazarla paylaşılabilir genel değerlendirme", "Overall assessment for the author"), true)}
 ${pubMode === "editor" ? `<div class="note stack"><b>${trEn("Editöre özel", "For the editor only")}</b><p>${trEn("Yayın kararını editör verir. Uygulama puanlardan karar üretmez. Editör notları özel JSON kaydında ve editör raporunda görünür.", "The editor makes the publication decision independently of scores. Private notes appear in the private JSON record and editor report.")}</p><label>${trEn("Karar", "Decision")}${select("editorVerdict", verdicts, a.verdict)}</label>${field("reason", trEn("Gizli gerekçe", "Confidential rationale"), true)}${r.gate || r.totals.B || r.totals.U ? sm(trEn("İncelemede henüz kesinleşmeyen ölçütler var.", "Some criteria still need a decision.")) : ""}</div>` : ""}
 <div class="flex">${btn("pubpreview", { peer: trEn("Hakem raporunu", "Preview reviewer report"), author: trEn("Düzeltme planını", "Preview revision plan"), editor: trEn("Gizli editör raporunu", "Preview confidential editor report") }[pubMode] + trEn(" önizle", " "), "primary")}${btn("export", trEn("Rapor ve kayıt", "Reports and records"), "outline")}</div>`;
  popup(trEn("Yayın incelemesi", "Manuscript review"), pane);
  dlg.classList.add("wide");
  function redraw() {
    $("#pubcount").textContent =
      a.items.filter((v) => v.s && v.n.trim()).length +
      trEn("/12 gerekçeli görüş", "/12 with rationale");
    a.items.forEach((v, j) => {
      const tag = $("#stag" + j);
      tag.textContent =
        statuses[v.s] +
        (v.s && !v.n.trim()
          ? trEn(" · Gerekçe eksik", " · Rationale missing")
          : "");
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
    trEn("Önceki kayıtla karşılaştır", "Compare previous record"),
    `<p>${trEn("Aynı çalışmanın önceki SSAT JSON kaydını seçin. Değişen kararlar ve inceleme notları gösterilir. Karşılaştırma, değişikliğin makaleye işlendiğini kanıtlamaz.", "Select an earlier SSAT JSON file for this study to compare decisions and notes. Check the manuscript separately to confirm revisions.")}</p><label>${trEn("Önceki inceleme", "Previous review")}<input id="previous" type="file" accept=".json"></label><div id="delta" class="stack"></div>${btn("pub", trEn("İncelemeye dön", "Back to review"), "outline")}`,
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
          trEn(
            "Başlık, soru veya kapsam farklı. Aynı araştırmanın kaydını seçin.",
            "Title, question or scope differs. Select a record for this study.",
          ),
        );
      const a = blank(o.pub),
        b = blank(d.pub),
        items = [];
      const block = (t, old, now) =>
        `<div class="sep"><b>${esc(t)}</b><p>${trEn("Önce ·", "Before ·")} ${esc(old || "—")}</p><p>${trEn("Şimdi ·", "Now ·")} ${esc(now || "—")}</p></div>`;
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
              key === "overall"
                ? trEn("Genel görüş", "Overall assessment")
                : trEn("Alanyazın", "Literature"),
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
        `<b>${trEn("Sürüm", "Version")} ${esc(a.version)} → ${esc(b.version)} · ${items.length} ${trEn("değişiklik", "changes")}</b>` +
        items.join("");
    } catch (e) {
      notify(e.message);
    }
  };
}
function previewPublication() {
  const txt = reviewText(d, pubMode, dossier());
  popup(
    trEn("Rapor taslağı", "Draft report"),
    `<p>${pubMode === "editor" ? trEn("Gizli editör raporu. Yazarla paylaşmayın.", "Confidential editor report. Do not share with the author.") : trEn("Bu taslak özel editör alanlarını içermez. Paylaşmadan önce alıntı ve notları kontrol edin.", "This draft excludes private editor fields. Check quotations and notes before sharing.")}</p><div class="excerpt pubtext">${esc(txt)}</div><div class="flex">${btn("pub", trEn("İncelemeye dön", "Back to review"), "outline")}${btn("pubtxt", trEn("Metin indir", "Download text"), "outline")}${btn("pubprint", trEn("Yazdır / PDF", "Print / PDF"), "primary")}</div>`,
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
      el.textContent = trEn(
        "Cihazdaki Türkçe dil modeli kontrol ediliyor…",
        "Checking the on-device English model…",
      );
      try {
        const result = await localReading(
          pubIndex,
          dossier().candidates[pubIndex],
        );
        el.innerHTML = `<div class="info"><b>${trEn("Yapay zekâ taslağı · İnsan kontrolü gerekli", "AI draft · Human verification required")}</b><p>${esc(result.comment)}</p><div class="excerpt">“${esc(result.quote)}${trEn("” · s. / bölüm", "” · p. / section")} ${result.page}</div><p>${trEn("Alıntı görünen pasajlarda doğrulandı. Yorumun doğruluğunu kaynakla karşılaştırın. Taslak otomatik kaydedilmez.", "Quotation verified against the visible passages. Check the interpretation against the source. Drafts are not saved automatically.")}</p></div>`;
      } catch (e) {
        el.textContent = trEn(
          "Cihazda Türkçe desteği hazır değil veya yanıt doğrulanamadı. Otomatik karar verilmedi.",
          "English support is unavailable or the response could not be verified. No automatic decision was made.",
        );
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
        (d.demo
          ? trEn("Örnek bölüm ", "Example section ")
          : trEn("s. / bölüm ", "p. / section ")) +
        z.page +
        "] " +
        z.text
      ).trim();
      if (val.length > 1200)
        return notify(
          trEn(
            "Dayanak 1.200 karakteri aşamaz.",
            "Evidence cannot exceed 1,200 characters.",
          ),
        );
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
          trEn(
            "Dosya ekleyin, metin yapıştırın ya da boş formla başlayın.",
            "Add a file, paste text or start with a blank form.",
          ),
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
          trEn(
            "Kaynaklar bu alanın yöntemsel dayanağını gösterir. SSAT öncelik işaretleri kaynak araçlara ait değildir.",
            "References describe the basis for this domain. SSAT flags are independent of the source tools.",
          ),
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
        trEn("Gizlilik", "Privacy"),
        `<p>${trEn("Dosya, çözümleme ve kararlar bu sekmede işlenir. Değerlendirme verileri sunucuya gönderilmez. Metin araması yerel sözcük eşleşmesine dayanır. Bulut tabanlı yapay zekâ kullanılmaz. Uyumlu tarayıcılarda, isterseniz seçili pasajları cihazdaki Türkçe dil modeline inceletebilirsiniz. Özel JSON kaydını gizli tutun.", "Files, analysis and decisions stay in this tab. Assessment data are not sent to a server. Search uses local keyword matching. No cloud AI is used. Compatible browsers can optionally review selected passages with an on-device English model. Keep private JSON files confidential.")}</p><p>${trEn("Yenilerseniz oturum kaybolur. Çalışmanızı JSON olarak indirebilirsiniz. Rapor ve kayıtlarınız hassas alıntılar içerebilir.", "Refreshing clears this session. Download JSON to keep your work. Reports and records may contain sensitive excerpts.")}</p>`,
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
          trEn("Başlık", "Title"),
          trEn("Soru", "Question"),
          trEn("Desen", "Design"),
          trEn("Kayıt", "Record"),
          trEn("Alan", "Domain"),
          trEn("Kod", "Code"),
          trEn("Ölçüt", "Criterion"),
          trEn("Yanıt", "Decision"),
          trEn("Uyarı", "Alert"),
          trEn("Kanıt", "Evidence"),
          trEn("Gerekçe", "Rationale"),
          trEn("Karşılanan", "Met"),
          trEn("Uygulanabilir", "Applicable"),
          trEn("Karar kapsamı", "Decision coverage"),
          "MMAT /5",
        ],
        ...records().map(({ b, i, r }) => {
          const s = stats(b.items, d.rows),
            u = b.code === "M0";
          return [
            d.title,
            d.focus,
            roleName(),
            d.demo ? trEn("Kurgusal", "Example") : "SSAT 2027",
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
        [
          trEn("Kaynak", "Source"),
          trEn("Konu", "Topic"),
          trEn("Kullanım", "Use"),
          trEn("Bağlantı", "Link"),
        ],
        ...Object.values(refs).map((x) => [x.title, x.group, x.note, x.url]),
      ]);
      break;
    case "bankcsv":
      csv("olcutler", [
        [
          trEn("Alan", "Domain"),
          trEn("Grup", "Group"),
          trEn("Kod", "Code"),
          trEn("Ölçüt", "Criterion"),
          trEn("Açıklama", "Guidance"),
          trEn("Öncelik", "Priority"),
          trEn("Koşullu", "Conditional"),
          trEn("Kaynaklar", "References"),
        ],
        ...Object.values(sections).flatMap((b) =>
          b.items.map((i) => [
            b.title,
            b.kind,
            i.id,
            i.q,
            i.tip,
            i.priority ? trEn("Evet", "Yes") : trEn("Hayır", "No"),
            i.optional ? trEn("Evet", "Yes") : trEn("Hayır", "No"),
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
function fileError(msg) {
  return (
    {
      "Bileşen yüklenemedi.": "Could not load the file reader.",
      "Dosya sınırı 20 MB.": "File size limit is 20 MB.",
      "DOCX ana metni okunamadı veya çok büyük.":
        "DOCX text unavailable or too large.",
      "DOCX belgesi açılamadı.": "Cannot open this DOCX file.",
      "PDF, DOCX veya TXT seçin.": "Choose PDF, DOCX or TXT.",
      "En fazla 400 sayfalık bir dosya seçin.": "Select up to 400 pages.",
    }[msg] || msg
  );
}
function chromeText() {
  document.documentElement.lang = trEn("tr", "en");
  document.title =
    "SSAT 2027 · " + trEn("Araştırma değerlendirmesi", "Research appraisal");
  document.querySelector('meta[name="description"]').content = trEn(
    "Araştırmanızın yöntemsel kalitesini MMAT 2018 ve desene özgü SSAT ölçütleriyle değerlendirin.",
    "Assess research methods with MMAT 2018 and design-specific SSAT criteria.",
  );
  $('nav [data-act="method"]').textContent = trEn(
    "Yöntem ve kaynaklar",
    "Methods and sources",
  );
  $('nav [data-act="bank"]').textContent = trEn("Ölçütler", "Criteria");
  $("footer div").innerHTML = trEn(
    "SSAT 2027 · Bağımsız araştırma aracı · Geliştirme sürümü 1.2<br>MMAT 2018 çekirdeği ve SSAT ek ölçütleri. Geçerlik ve güvenirlik çalışması yapılmamıştır.",
    "SSAT 2027 · Independent research tool · Development version 1.2<br>MMAT 2018 core and SSAT extensions. Validity and reliability have not yet been tested.",
  );
  $('footer [data-act="privacy"]').textContent = trEn("Gizlilik", "Privacy");
  $('footer a[href*="NOTICE"]').textContent = trEn("Lisanslar", "Licenses");
  for (const b of document.querySelectorAll("[data-language]"))
    b.setAttribute(
      "aria-pressed",
      b.dataset.language === document.documentElement.lang,
    );
}
chromeText();
for (const b of document.querySelectorAll("[data-language]"))
  b.onclick = () => {
    const lang = b.dataset.language;
    if (lang === document.documentElement.lang) return;
    const previous = d.demo ? demo() : null;
    setEnglish(lang === "en");
    if (d.demo) {
      const next = demo();
      for (const k of ["title", "focus"])
        if (d[k] === previous[k]) d[k] = next[k];
      for (const [id, row] of Object.entries(d.rows))
        for (const k of ["note", "quote"])
          if (previous.rows[id]?.[k] && row[k] === previous.rows[id][k])
            row[k] = next.rows[id][k];
    }
    if (d.pub) d.pub.type = blank(d.pub).type;
    detected = null;
    signals = checks(d, parts);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    $("#toast").hidden = true;
    chromeText();
    render();
  };

render();

const deepLinks = {
  "#review": "pub",
  "#new": "new",
  "#methods": "method",
  "#criteria": "bank",
  "#scoring": "score",
  "#inceleme": "pub",
  "#yontem": "method",
  "#olcutler": "bank",
  "#yeni": "new",
  "#puanlama": "score",
};
if (Object.hasOwn(deepLinks, location.hash)) action(deepLinks[location.hash]);
