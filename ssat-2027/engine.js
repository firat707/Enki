import { t as trEn, onLanguage } from "./locale.js";
import { sections } from "./bank.js?v=12";
import { summary, passes } from "../mmat.js?tr=2";
export { sections };
export let paths;
onLanguage(() => {
  paths = {
    qual: [
      trEn("Nitel araştırma", "Qualitative study"),
      trEn(
        "Görüşme, gözlem, belge veya nitel durum çalışması",
        "Interviews, observation, documents or a qualitative case study",
      ),
      "1",
      "N",
      "srqr coreq",
    ],
    survey: [
      trEn("Betimsel tarama", "Descriptive survey"),
      trEn(
        "Bir grubun özellikleri, oranlar ve sıklıklar",
        "Characteristics, proportions and frequencies in a population",
      ),
      "4",
      "T B",
      "strobe",
    ],
    cross: [
      trEn("Analitik kesitsel araştırma", "Analytical cross-sectional study"),
      trEn(
        "Aynı dönemde ölçülen değişkenler arasındaki ilişki",
        "Association between variables measured at the same time",
      ),
      "3",
      "T A",
      "strobe",
    ],
    rct: [
      trEn("Randomize kontrollü deney", "Randomized controlled trial"),
      trEn(
        "Bireylerin gruplara rastgele atanması",
        "Individuals randomly allocated to groups",
      ),
      "2",
      "T R",
      "consort",
    ],
    cluster: [
      trEn("Kümelerin rastgele atandığı deney", "Cluster randomized trial"),
      trEn(
        "Sınıf, okul veya kurumların rastgele atanması",
        "Classes, schools or institutions randomly allocated",
      ),
      "2",
      "T R C",
      "consort",
    ],
    crossover: [
      trEn(
        "Rastgele sıralı çapraz geçişli deney",
        "Randomized crossover trial",
      ),
      trEn(
        "Aynı katılımcılar için rastgele uygulama sırası",
        "Participants receive interventions in a randomized sequence",
      ),
      "2",
      "T R X",
      "consort",
    ],
    quasi: [
      trEn("Yarı deneysel araştırma", "Quasi-experimental study"),
      trEn(
        "Rastgele atama olmadan müdahale etkisi",
        "Intervention effects without random allocation",
      ),
      "3",
      "T Q",
      "jbi",
    ],
    cohort: [
      trEn("Kohort araştırması", "Cohort study"),
      trEn(
        "Belirli bir grubun zaman içinde izlenmesi",
        "A defined group followed over time",
      ),
      "3",
      "T H",
      "strobe",
    ],
    casecontrol: [
      trEn("Olgu-kontrol araştırması", "Case-control study"),
      trEn(
        "Sonucu yaşayan ve yaşamayan grupların geçmişi",
        "Prior exposures compared between cases and controls",
      ),
      "3",
      "T O",
      "strobe",
    ],
    mixed: [
      trEn("Karma yöntem araştırması", "Mixed methods study"),
      trEn(
        "Nitel ve nicel bileşenlerin birlikte incelenmesi",
        "Combined qualitative and quantitative components",
      ),
      "5",
      "N KM",
      "srqr",
    ],
    single: [
      trEn("Tek denekli deney", "Single-case experiment"),
      trEn(
        "Evreler boyunca tekrarlı ölçüm ve etki",
        "Repeated measures and replication across phases",
      ),
      "",
      "D",
      "wwctext",
    ],
    measure: [
      trEn("Ölçek geliştirme veya uyarlama", "Scale development or adaptation"),
      trEn(
        "Ölçme aracından elde edilen puanların yorumu",
        "Evidence for interpreting scores",
      ),
      "",
      "L",
      "standards",
    ],
    prediction: [
      trEn("Tahmin modeli geliştirme", "Prediction model development"),
      trEn(
        "İstatistiksel model veya makine öğrenmesi",
        "Statistical modelling or machine learning",
      ),
      "",
      "P V",
      "tripod",
    ],
    valid: [
      trEn("Tahmin modelini doğrulama", "Prediction model validation"),
      trEn(
        "Mevcut bir modelin yeni veride sınanması",
        "Testing an existing model with new data",
      ),
      "",
      "V",
      "tripod",
    ],
    diagnostic: [
      trEn("Tanısal doğruluk", "Diagnostic accuracy study"),
      trEn(
        "Bir testin belirli bir eşikteki doğruluğu",
        "Test accuracy at a given threshold",
      ),
      "",
      "Z",
      "q3",
    ],
    economic: [
      trEn("Ekonomik değerlendirme", "Economic evaluation"),
      trEn(
        "Alternatiflerin maliyetleri ve sonuçları",
        "Costs and outcomes of alternatives",
      ),
      "",
      "E",
      "cheers",
    ],
    review: [
      trEn("Sistematik derleme", "Systematic review"),
      trEn(
        "Bulguların sistematik seçimi ve sentezi",
        "Systematic selection and synthesis of evidence",
      ),
      "",
      "DS Y",
      "prisma",
    ],
    meta: [
      trEn(
        "Meta-analiz içeren sistematik derleme",
        "Systematic review with meta-analysis",
      ),
      trEn(
        "Araştırmalardaki etkilerin istatistiksel sentezi",
        "Statistical pooling of study effects",
      ),
      "",
      "DS Y MA",
      "prisma",
    ],
    scoping: [
      trEn("Kapsam derlemesi", "Scoping review"),
      trEn(
        "Bir alandaki kanıt ve boşlukların haritalanması",
        "Mapping evidence and gaps",
      ),
      "",
      "DS SC",
      "scr",
    ],
    protocol: [
      trEn("Randomize deney protokolü", "Randomized trial protocol"),
      trEn("Planlanan yöntem ve işlemler", "Planned methods and procedures"),
      "",
      "PL",
      "consort",
    ],
    proreview: [
      trEn("Sistematik derleme protokolü", "Systematic review protocol"),
      trEn(
        "Planlanan arama, seçim ve sentez",
        "Planned search, selection and synthesis",
      ),
      "",
      "PR",
      "p",
    ],
  };
});
export let groups;
onLanguage(() => {
  groups = [
    [trEn("MMAT ve SSAT", "MMAT and SSAT"), 0, 10],
    [trEn("Özel araştırma desenleri", "Specialized designs"), 10, 16],
    [trEn("Kanıt sentezi", "Evidence synthesis"), 16, 19],
    [trEn("Araştırma protokolleri", "Research protocols"), 19, 21],
  ];
});
export const quant = Object.keys(paths).slice(1, 9);
export let labels;
onLanguage(() => {
  labels = {
    Y: trEn("Evet", "Yes"),
    N: trEn("Hayır", "No"),
    U: trEn("Karar verilemiyor", "Can’t tell"),
    X: trEn("Uygulanamaz", "Not applicable"),
    B: trEn("Bekliyor", "Pending"),
  };
});
export const symbols = { Y: "✓", N: "×", U: "?", X: "–", B: "·", R: "!" };
export const status = (it, row) =>
  row?.a === "N" && it.priority ? "R" : row?.a || "B";
export const isPlan = (d) => ["protocol", "proreview"].includes(d.path);
export const isReview = (d) => ["review", "meta", "scoping"].includes(d.path);
export function route(d, all = false) {
  if (!Object.hasOwn(paths, d.path))
    throw Error(trEn("Araştırma deseni seçin.", "Choose a study design."));
  const [, , cat, parts, refs] = paths[d.path];
  const mixed = cat === "5";
  if (mixed && !quant.includes(d.quant))
    throw Error(trEn("Nicel deseni seçin.", "Choose a quantitative design."));
  let keys = [];
  if (cat) {
    keys.push("M0");
    if (!all && !passes(d.rows)) return [sections.M0];
    if (mixed) keys.push("M1", "M" + paths[d.quant][2], "M5");
    else keys.push("M" + cat);
  }
  if (!isPlan(d) && !isReview(d)) keys.push("K");
  keys.push(...parts.split(" "));
  if (mixed) keys.push(...paths[d.quant][3].split(" "));
  if (d.db && cat) keys.push("DB");
  if (d.scale && cat) keys.push("L");
  if (!isPlan(d) && !isReview(d) && d.path !== "economic") keys.push("ET");
  if (!isPlan(d)) keys.push("RT");
  if (d.ai && !isPlan(d)) keys.push("AI");
  return keys.map((key) =>
    key === "RT"
      ? {
          ...sections.RT,
          refs: [
            ...new Set([
              "opens",
              ...refs.split(" "),
              ...(mixed ? [paths[d.quant][4]] : []),
            ]),
          ],
        }
      : sections[key],
  );
}
export function stats(items, rows) {
  const n = { Y: 0, N: 0, U: 0, X: 0, B: 0, R: 0 };
  for (const it of items) {
    const a = rows[it.id]?.a || "B";
    n[a]++;
    if (status(it, rows[it.id]) === "R") n.R++;
  }
  const d = items.length - n.X,
    k = n.Y + n.N;
  return {
    ...n,
    d,
    k,
    coverage: d ? Math.round((100 * k) / d) : null,
    low: n.Y,
    high: n.Y + n.U + n.B,
  };
}
export function report(d) {
  const blocks = route(d);
  const gate = blocks.length === 1 && blocks[0].code === "M0";
  const items = blocks.flatMap((b) => b.items);
  const score = summary(
    { category: paths[d.path][2], quant: paths[d.quant]?.[2] },
    d.rows,
  ).score;
  const totals = stats(
    blocks.filter((x) => x.code !== "M0").flatMap((x) => x.items),
    d.rows,
  );
  const critical = items.filter((it) => status(it, d.rows[it.id]) === "R");
  const inconsistent =
    d.path === "mixed" &&
    !gate &&
    d.rows["5.5"]?.a === "Y" &&
    blocks
      .slice(1, 3)
      .some((b) => b.items.some((it) => d.rows[it.id]?.a !== "Y"));
  return { blocks, items, gate, score, totals, critical, inconsistent };
}
export const normalize = (s) =>
  String(s || "")
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .replace(/\s+/g, " ")
    .trim();
export function passages(pages) {
  const out = [];
  for (const [i, raw] of pages.entries()) {
    for (const text of raw
      .replace(/\s+/g, " ")
      .match(/.{1,350}(?:[.!?](?=\s|$)|\s|$)|.{1,350}/gu) || []) {
      if (text.trim().length > 7)
        out.push({ page: i + 1, text: text.trim(), clean: normalize(text) });
    }
  }
  return out;
}
export function find(parts, it, query = "") {
  const words = normalize(query || it.terms)
    .split(" ")
    .filter(Boolean);
  return parts
    .map((p) => ({
      ...p,
      n: words.reduce((n, w) => n + Number(p.clean.includes(w)), 0),
    }))
    .filter((p) => p.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
}
const patterns = {
  proreview: /derleme protokolü|systematic review protocol/,
  protocol: /randomi.{0,35}(protokol|protocol)|trial protocol/,
  scoping: /scoping review|kapsam derlemesi/,
  meta: /meta[- ]?anal[iy][sz]/,
  review: /sistematik derleme|systematic review/,
  diagnostic: /tanısal doğruluk|tanisal doğruluk|diagnostic accuracy/,
  economic: /maliyet.etkili|cost.effectiveness/,
  mixed: /karma yöntem|mixed.methods/,
  single: /tek denekli|single.case design/,
  measure:
    /ölçek (geliştirme|uyarlama)|scale development|scale adaptation|ölçeğin.{0,90}psikometrik/,
  valid: /external validation|dış doğrulama|diş doğrulama/,
  prediction: /prediction model|tahmin modeli|machine learning/,
  cluster: /küme random|cluster.random|siniflar.{0,30}rastgele/,
  crossover: /çapraz geçiş|cross.over trial|crossover trial/,
  quasi: /yari deneysel|quasi.experimental|non.randomi|nonrandomi/,
  rct: /randomi[sz]e.{0,18}(kontrollü|controlled)|rastgele atan/,
  cohort: /kohort|cohort/,
  casecontrol: /olgu.kontrol|case.control/,
  cross:
    /analitik kesitsel|ilişkisel tarama|korelasyon|analytic(al)? cross.sectional|correlational (study|design)|cross.sectional (association|analysis)/,
  qual: /nitel araştirma|olgubilim|tematik analiz|qualitative (study|research|design)|thematic analysis/,
  survey:
    /betimsel tarama|betimsel araştirma|descriptive survey|prevalans|descriptive cross.sectional|prevalence survey/,
};
export function suggest(s) {
  const t = normalize(s).slice(0, 6500);
  const hits = Object.entries(patterns)
    .map(([id, r]) => [id, r.exec(t)])
    .filter(([, m]) => m)
    .sort((a, b) => a[1].index - b[1].index);
  return hits.length
    ? { id: hits[0][0], match: hits[0][1][0].slice(0, 70) }
    : null;
}
export function restore(v) {
  if (
    typeof v?.path !== "string" ||
    v?.version !== "ssat2027.1" ||
    !Object.hasOwn(paths, v.path) ||
    typeof v.title !== "string" ||
    !v.rows
  )
    throw Error(
      trEn("SSAT 2027 kayıt dosyası seçin.", "Choose an SSAT 2027 record."),
    );
  const d = {
    version: v.version,
    path: v.path,
    quant: quant.includes(v.quant) ? v.quant : "",
    title: v.title.slice(0, 240),
    focus: String(v.focus || "").slice(0, 400),
    ai: !!v.ai,
    scale: !!v.scale,
    db: !!v.db,
    demo: !!v.demo,
    rows: {},
  };
  for (const i of route(d, true).flatMap((b) => b.items)) {
    const r = v.rows[i.id];
    if (!r) continue;
    if (
      !["", "Y", "N", "U", "X"].includes(r.a) ||
      (r.a === "X" &&
        (!i.optional ||
          !String(r.note || "")
            .slice(0, 3000)
            .trim()))
    )
      throw Error(trEn("Geçersiz yanıt · ", "Invalid response · ") + i.id);
    d.rows[i.id] = {
      a: r.a,
      note: String(r.note || "").slice(0, 3000),
      quote: String(r.quote || "").slice(0, 1200),
    };
  }
  return d;
}
export function demo() {
  const d = {
    version: "ssat2027.1",
    title: trEn(
      "Çevrim içi derse katılım ve akademik başarı",
      "Online class attendance and academic achievement",
    ),
    focus: trEn(
      "Derse katılım sıklığı ile akademik başarı arasında nasıl bir ilişki var?",
      "How is attendance frequency related to academic achievement?",
    ),
    path: "mixed",
    quant: "cross",
    rows: {},
    demo: true,
  };
  const answers = {
    M0: [
      trEn(
        "Y Araştırma sorusu ve incelenen değişkenler tanımlı.",
        "Y The question and variables are defined.",
      ),
      trEn(
        "Y Katılım, notlar ve görüşmeler ilişkiyi incelemeye elverişli. Nedensellik ayrıca değerlendirilmeli.",
        "Y Attendance, grades and interviews address the association. Causality requires separate assessment.",
      ),
    ],
    M1: [
      trEn(
        "Y Öğrencilerin deneyimlerini anlamak için nitel görüşmeler uygun.",
        "Y Interviews suit the study of student experiences.",
      ),
      trEn(
        "Y Farklı katılım düzeylerinden 18 öğrenciyle görüşülmüş.",
        "Y Interviews covered 18 students with different attendance levels.",
      ),
      trEn(
        "Y Kodlar ve temalar arası bağ örneklerle gösterilmiş.",
        "Y Examples connect codes to themes.",
      ),
      trEn(
        "Y Temaların yanında doğrudan alıntılar var.",
        "Y Quotations accompany themes.",
      ),
      trEn(
        "Y Öğrenci deneyimleri görüşmeler ve tematik analizle tutarlı.",
        "Y Student experiences align with the interviews and thematic analysis.",
      ),
    ],
    M3: [
      trEn(
        "U Tek fakültenin tüm üniversiteyi temsil edip etmediği belirsiz.",
        "U One faculty may not represent the university.",
      ),
      trEn(
        "Y Katılım ile dönem sonu notu aynı dersin kayıtlarından alınmış.",
        "Y Attendance and final grades come from the same course.",
      ),
      trEn(
        "Y 240 öğrencinin tümü için katılım ve not mevcut.",
        "Y All 240 students have attendance and grade data.",
      ),
      trEn(
        "N Önceki başarı ve çalışma süresi analize alınmamış.",
        "N Prior achievement and study time were omitted.",
      ),
      trEn(
        "Y Derse katılım, dönem boyunca tutulan oturum kayıtlarından hesaplanmış.",
        "Y Attendance was derived from session logs across the term.",
      ),
    ],
    M5: [
      trEn(
        "Y Görüşmelerin katılım örüntüsünü açıklaması amaçlanmış.",
        "Y Interviews were intended to explain attendance patterns.",
      ),
      trEn(
        "Y Görüşme temaları katılım gruplarına göre eşleştirilmiş.",
        "Y Themes were mapped to attendance groups.",
      ),
      trEn(
        "Y Birlikte yorum öğrencilerin erişim sorunlarına ışık tutuyor.",
        "Y Joint interpretation clarifies access barriers.",
      ),
      trEn(
        "U Beklenen örüntüye uymayan öğrencilerin sonuçları tartışılmamış.",
        "U Cases outside the expected pattern were not discussed.",
      ),
      trEn(
        "N Nicel sonuçta önemli karıştırıcılar kontrol edilmemiş.",
        "N Key quantitative confounders were uncontrolled.",
      ),
    ],
    K: [
      trEn(
        "N Kesitsel ilişkiden doğrudan neden-sonuç çıkarımı yapılmış.",
        "N A cross-sectional association was interpreted causally.",
      ),
      trEn(
        "Y Dönem ve fakülte belirtilmiş.",
        "Y Term and faculty are specified.",
      ),
      trEn(
        "N Ters yönlü ilişki olasılığı ele alınmamış.",
        "N Reverse causation was not considered.",
      ),
      trEn(
        "Y Yorumlar incelenen fakülte ile sınırlandırılmış.",
        "Y Interpretation is limited to the faculty studied.",
      ),
    ],
    N: [
      trEn(
        "Y Katılım düzeyine göre amaçlı örnekleme yapılmış.",
        "Y Purposive sampling by attendance level.",
      ),
      trEn(
        "U Görüşmecinin öğrencilerle önceki ilişkisi açıklanmıyor.",
        "U Prior relationships with the interviewer are unclear.",
      ),
      trEn(
        "Y Kodlama süreci bir örnekle izlenebiliyor.",
        "Y An example illustrates coding.",
      ),
      trEn(
        "Y Farklı deneyimler ayrı temalar altında sunulmuş.",
        "Y Distinct experiences appear under separate themes.",
      ),
    ],
    KM: [
      trEn(
        "Y Aşamaların işlevi ve sırası açık.",
        "Y Phase order and functions are clear.",
      ),
      trEn(
        "Y Katılımcılar nicel örneklemden seçilmiş.",
        "Y Interviewees came from the quantitative sample.",
      ),
      trEn(
        "Y Öğrencilerin bağlantı güçlükleri, düşük katılım örüntüsünü açıklıyor.",
        "Y Connectivity problems help explain low attendance.",
      ),
    ],
    T: [
      trEn(
        "Y O dönem dersi alan tüm öğrenciler dahil edilmiş.",
        "Y All students enrolled that term were included.",
      ),
      trEn(
        "Y Her öğrenci aynı dersin tek şubesinde ve bir kez yer alıyor.",
        "Y Each student appears once in the same class section.",
      ),
      trEn(
        "Y Eksik kayıt bulunmadığı bildirilmiş.",
        "Y No missing records were reported.",
      ),
      trEn(
        "Y Korelasyon katsayısı ve güven aralığı verilmiş.",
        "Y A correlation and confidence interval are reported.",
      ),
      trEn(
        "X Tek bir planlı ilişki analizi var.",
        "X Only one association was planned.",
      ),
    ],
    A: [
      trEn(
        "N Değişkenlerin zaman sırası belirlenemiyor.",
        "N Temporal order cannot be established.",
      ),
      trEn(
        "Y İlişkinin yönü ve büyüklüğü verilmiş.",
        "Y Direction and magnitude are given.",
      ),
      trEn(
        "Y Not kayıtları ve katılım günlükleri ayrı sistemlerden alınmış.",
        "Y Grades and attendance came from separate systems.",
      ),
    ],
    ET: [
      trEn("Y Etik kurul izni belirtilmiş.", "Y Ethics approval is reported."),
      trEn(
        "Y Katılımın gönüllü olduğu açıklanmış.",
        "Y Participation was voluntary.",
      ),
      trEn(
        "Y Kayıtlar kimliklerden ayrılmış.",
        "Y Identifiers were separated from records.",
      ),
    ],
    RT: [
      trEn(
        "U Veri ve kod erişimiyle ilgili bilgi yok.",
        "U Data and code access are unclear.",
      ),
      trEn(
        "Y Finansman ve çıkar çatışması beyanı var.",
        "Y Funding and conflicts were disclosed.",
      ),
      trEn(
        "Y Görüşme formu ve veri sözlüğü eklerde sunulmuş.",
        "Y Appendices include the interview guide and data dictionary.",
      ),
    ],
  };
  for (const b of route(d, true))
    b.items.forEach((it, k) => {
      const s = answers[b.code][k];
      d.rows[it.id] = { a: s[0], note: s.slice(2), quote: "" };
    });
  d.rows["3.4"].quote = trEn(
    "Yöntem · “Katılım ve not arasındaki korelasyon başka değişken eklenmeden hesaplandı.”",
    "Methods · “The correlation between attendance and grades was calculated without adjusting for other variables.”",
  );
  d.rows.K1.quote = d.rows.A1.quote = trEn(
    "Sonuç · “Derse katılımın artması akademik başarıyı yükseltmektedir.”",
    "Conclusion · “Increasing class attendance caused higher academic achievement.”",
  );
  return d;
}

// A text match is an invitation to inspect the passage, never a judgment.
export function checks(d, parts) {
  const applicable = new Set(
    route(d, true).flatMap((b) => b.items.map((i) => i.id)),
  );
  const signal = [];
  function test(id, title, pattern, why) {
    if (!applicable.has(id)) return;
    const p = parts.find((p) => pattern.test(p.clean));
    if (p) signal.push({ id, title, why, page: p.page, text: p.text });
  }
  test(
    "A1",
    trEn("Nedensellik dili", "Causal language"),
    /neden oldu|yol açti|artirdi|azaltti|[a-zçöüğş]+mektedir.{0,15}neden|yükseltmektedir|caused|increased|reduced|led to|resulted in/,
    trEn(
      "Ölçümlerin sırası biliniyor mu? İlişkinin yönü gösterilemediyse sonucu birlikte değişim üzerinden ifade edin.",
      "Check temporal order. Describe the association if its direction cannot be established.",
    ),
  );
  test(
    "2.1",
    trEn("Atama sırası", "Allocation sequence"),
    /dönüşümlü ata|sirayla ata|tek ve çift|alternat(e|ing) allocation/,
    trEn(
      "Atama sırası önceden kestirilebiliyorsa rastgele atama kararını ve seçilen deseni gözden geçirin.",
      "If assignments were predictable, reconsider randomization and design classification.",
    ),
  );
  test(
    "T2",
    trEn("Bağımlı gözlemler", "Dependent observations"),
    /tekrarli ölçüm|küme random|ayni siniftaki|repeated measures|cluster.random/,
    trEn(
      "Küme veya kişi içi benzerliği hesaba katan bir analiz kullanılıp kullanılmadığını kontrol edin.",
      "Check whether the analysis accounts for clustering or repeated observations within individuals.",
    ),
  );
  test(
    "T3",
    trEn("Eksik gözlemler", "Missing observations"),
    /veri kaybi|kayip veri|eksik veri|missing data|attrition|dropout/,
    trEn(
      "Hangi gözlemlerin eksik olduğunu, nedenlerini ve sonuca olası etkisini inceleyin.",
      "Identify missing observations, reasons and potential effects on results.",
    ),
  );
  test(
    "3.4",
    trEn("Karıştırıcılar", "Confounders"),
    /düzeltme yapilmadi|kontrol edilmedi|unadjusted|tek değişkenli analiz/,
    trEn(
      "Düzeltilmemiş tahminle birlikte olası karıştırıcıların gerekçeli biçimde ele alınıp alınmadığını inceleyin.",
      "Check how potential confounders were addressed alongside the unadjusted estimate.",
    ),
  );
  test(
    "4.2",
    trEn("Temsil gücü", "Representativeness"),
    /kolayda örnek|uygun örnekleme|gönüllü katilim|convenience sampl/,
    trEn(
      "Örnekleme erişim biçimiyle hedef evrenin kapsanması arasındaki ilişkiyi inceleyin.",
      "Consider how recruitment affects coverage of the target population.",
    ),
  );
  test(
    "N2",
    trEn("Görüşmecinin konumu", "Interviewer position"),
    /kendi öğrencileri|dersin öğretim elemani|own students/,
    trEn(
      "Araştırmacıyla katılımcı arasındaki ilişkinin yanıtlara olası etkisini değerlendirin.",
      "Assess how relationships with participants may influence responses.",
    ),
  );
  test(
    "L4",
    trEn("Puanların güvenirliği", "Score reliability"),
    /cronbach|iç tutarlilik/,
    trEn(
      "İç tutarlılığın, amaçlanan puan yorumu için ne ölçüde yeterli olduğunu kontrol edin.",
      "Is internal consistency sufficient for the intended interpretation?",
    ),
  );
  test(
    "P4",
    trEn("Eğitim ve test ayrımı", "Training and test separation"),
    /tüm veri (seti|kümesi)|entire dataset|before splitting/,
    trEn(
      "Ön işlemlerde doğrulama veya test bölümünden bilgi kullanılıp kullanılmadığını inceleyin.",
      "Check for information leakage from validation or test sets during preprocessing.",
    ),
  );
  test(
    "MA3",
    trEn("Çalışmalar arası farklılık", "Between-study variation"),
    /heterojen|heterogene/,
    trEn(
      "Çalışmaların neden farklılaştığını, bu farkların model seçimine ve birleştirilmiş tahmine etkisini inceleyin.",
      "Consider sources of heterogeneity and their implications for pooling.",
    ),
  );
  return signal;
}

export function agreement(doc, other) {
  const ids = new Set(report(other).items.map((i) => i.id));
  const same = report(doc).items.filter(
    (i) => ids.has(i.id) && doc.rows[i.id]?.a && other.rows[i.id]?.a,
  );
  const diff = same.filter((i) => doc.rows[i.id].a !== other.rows[i.id].a);
  const both = same.filter(
    (i) =>
      !["S1", "S2"].includes(i.id) &&
      doc.rows[i.id].a !== "X" &&
      other.rows[i.id].a !== "X",
  );
  const n = both.length;
  if (!n) return { n, diff, k: null, observed: null };
  const observed =
    both.filter((i) => doc.rows[i.id].a === other.rows[i.id].a).length / n;
  const count = (a, k) => both.filter((i) => a.rows[i.id].a === k).length;
  const expected =
    ["Y", "N", "U"].reduce((s, k) => s + count(doc, k) * count(other, k), 0) /
    (n * n);
  return {
    n,
    diff,
    observed,
    k: expected === 1 ? null : (observed - expected) / (1 - expected),
  };
}
