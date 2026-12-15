import { sections } from "./bank.js";
import { summary, passes } from "../mmat.js?tr=2";
export { sections };
export const paths = {
  qual: [
    "Nitel araştırma",
    "Görüşme, gözlem, belge veya nitel durum çalışması",
    "1",
    "N",
    "srqr coreq",
  ],
  survey: [
    "Betimsel tarama",
    "Bir grubun özellikleri, oranlar ve sıklıklar",
    "4",
    "T B",
    "strobe",
  ],
  cross: [
    "Analitik kesitsel araştırma",
    "Aynı dönemde ölçülen değişkenler arasındaki ilişki",
    "3",
    "T A",
    "strobe",
  ],
  rct: [
    "Randomize kontrollü deney",
    "Bireylerin gruplara rastgele atanması",
    "2",
    "T R",
    "consort",
  ],
  cluster: [
    "Kümelerin rastgele atandığı deney",
    "Sınıf, okul veya kurumların rastgele atanması",
    "2",
    "T R C",
    "consort",
  ],
  crossover: [
    "Rastgele sıralı çapraz geçişli deney",
    "Aynı katılımcılar için rastgele uygulama sırası",
    "2",
    "T R X",
    "consort",
  ],
  quasi: [
    "Yarı deneysel araştırma",
    "Rastgele atama olmadan müdahale etkisi",
    "3",
    "T Q",
    "jbi",
  ],
  cohort: [
    "Kohort araştırması",
    "Belirli bir grubun zaman içinde izlenmesi",
    "3",
    "T H",
    "strobe",
  ],
  casecontrol: [
    "Olgu-kontrol araştırması",
    "Sonucu yaşayan ve yaşamayan grupların geçmişi",
    "3",
    "T O",
    "strobe",
  ],
  mixed: [
    "Karma yöntem araştırması",
    "Nitel ve nicel bileşenlerin birlikte incelenmesi",
    "5",
    "N KM",
    "srqr",
  ],
  single: [
    "Tek denekli deney",
    "Evreler boyunca tekrarlı ölçüm ve etki",
    "",
    "D",
    "wwctext",
  ],
  measure: [
    "Ölçek geliştirme veya uyarlama",
    "Ölçme aracından elde edilen puanların yorumu",
    "",
    "L",
    "standards",
  ],
  prediction: [
    "Tahmin modeli geliştirme",
    "İstatistiksel model veya makine öğrenmesi",
    "",
    "P V",
    "tripod",
  ],
  valid: [
    "Tahmin modelini doğrulama",
    "Mevcut bir modelin yeni veride sınanması",
    "",
    "V",
    "tripod",
  ],
  diagnostic: [
    "Tanısal doğruluk",
    "Bir testin belirli bir eşikteki doğruluğu",
    "",
    "Z",
    "q3",
  ],
  economic: [
    "Ekonomik değerlendirme",
    "Alternatiflerin maliyetleri ve sonuçları",
    "",
    "E",
    "cheers",
  ],
  review: [
    "Sistematik derleme",
    "Bulguların sistematik seçimi ve sentezi",
    "",
    "DS Y",
    "prisma",
  ],
  meta: [
    "Meta-analiz içeren sistematik derleme",
    "Araştırmalardaki etkilerin istatistiksel sentezi",
    "",
    "DS Y MA",
    "prisma",
  ],
  scoping: [
    "Kapsam derlemesi",
    "Bir alandaki kanıt ve boşlukların haritalanması",
    "",
    "DS SC",
    "scr",
  ],
  protocol: [
    "Randomize deney protokolü",
    "Planlanan yöntem ve işlemler",
    "",
    "PL",
    "consort",
  ],
  proreview: [
    "Sistematik derleme protokolü",
    "Planlanan arama, seçim ve sentez",
    "",
    "PR",
    "p",
  ],
};
export const groups = [
  ["MMAT ve SSAT", 0, 10],
  ["Özel araştırma desenleri", 10, 16],
  ["Kanıt sentezi", 16, 19],
  ["Araştırma protokolleri", 19, 21],
];
export const quant = Object.keys(paths).slice(1, 9);
export const labels = {
  Y: "Evet",
  N: "Hayır",
  U: "Karar verilemiyor",
  X: "Uygulanamaz",
  B: "Bekliyor",
};
export const symbols = { Y: "✓", N: "×", U: "?", X: "–", B: "·", R: "!" };
export const status = (it, row) =>
  row?.a === "N" && it.priority ? "R" : row?.a || "B";
export const isPlan = (d) => ["protocol", "proreview"].includes(d.path);
export const isReview = (d) => ["review", "meta", "scoping"].includes(d.path);
export function route(d, all = false) {
  if (!Object.hasOwn(paths, d.path)) throw Error("Araştırma deseni seçin.");
  const [, , cat, parts, refs] = paths[d.path];
  const mixed = cat === "5";
  if (mixed && !quant.includes(d.quant)) throw Error("Nicel deseni seçin.");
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
  meta: /meta[- ]?anali[sz]/,
  review: /sistematik derleme|systematic review/,
  diagnostic: /tanısal doğruluk|tanisal doğruluk|diagnostic accuracy/,
  economic: /maliyet.etkili|cost.effectiveness/,
  mixed: /karma yöntem|mixed.methods/,
  single: /tek denekli|single.case design/,
  measure:
    /ölçek (geliştirme|uyarlama)|scale development|ölçeğin.{0,90}psikometrik/,
  valid: /external validation|dış doğrulama|diş doğrulama/,
  prediction: /prediction model|tahmin modeli|machine learning/,
  cluster: /küme random|cluster.random|siniflar.{0,30}rastgele/,
  crossover: /çapraz geçiş|cross.over trial|crossover trial/,
  quasi: /yari deneysel|quasi.experimental|non.randomi/,
  rct: /randomi[sz]e.{0,18}(kontrollü|controlled)|rastgele atan/,
  cohort: /kohort|cohort/,
  casecontrol: /olgu.kontrol|case.control/,
  cross: /analitik kesitsel|ilişkisel tarama|korelasyon/,
  qual: /nitel araştirma|olgubilim|tematik analiz|qualitative study|thematic analysis/,
  survey: /betimsel tarama|betimsel araştirma|descriptive survey|prevalans/,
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
    throw Error("SSAT 2027 kayıt dosyası seçin.");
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
      throw Error("Geçersiz yanıt · " + i.id);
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
    title: "Çevrim içi derse katılım ve akademik başarı",
    focus:
      "Derse katılım sıklığı ile akademik başarı arasında nasıl bir ilişki var?",
    path: "mixed",
    quant: "cross",
    rows: {},
    demo: true,
  };
  const answers = {
    M0: [
      "Y Araştırma sorusu ve incelenen değişkenler tanımlı.",
      "Y Katılım, notlar ve görüşmeler ilişkiyi incelemeye elverişli. Nedensellik ayrıca değerlendirilmeli.",
    ],
    M1: [
      "Y Öğrencilerin deneyimlerini anlamak için nitel görüşmeler uygun.",
      "Y Farklı katılım düzeylerinden 18 öğrenciyle görüşülmüş.",
      "Y Kodlar ve temalar arası bağ örneklerle gösterilmiş.",
      "Y Temaların yanında doğrudan alıntılar var.",
      "Y Öğrenci deneyimleri görüşmeler ve tematik analizle tutarlı.",
    ],
    M3: [
      "U Tek fakültenin tüm üniversiteyi temsil edip etmediği belirsiz.",
      "Y Katılım ile dönem sonu notu aynı dersin kayıtlarından alınmış.",
      "Y 240 öğrencinin tümü için katılım ve not mevcut.",
      "N Önceki başarı ve çalışma süresi analize alınmamış.",
      "Y Derse katılım, dönem boyunca tutulan oturum kayıtlarından hesaplanmış.",
    ],
    M5: [
      "Y Görüşmelerin katılım örüntüsünü açıklaması amaçlanmış.",
      "Y Görüşme temaları katılım gruplarına göre eşleştirilmiş.",
      "Y Birlikte yorum öğrencilerin erişim sorunlarına ışık tutuyor.",
      "U Beklenen örüntüye uymayan öğrencilerin sonuçları tartışılmamış.",
      "N Nicel sonuçta önemli karıştırıcılar kontrol edilmemiş.",
    ],
    K: [
      "N Kesitsel ilişkiden doğrudan neden-sonuç çıkarımı yapılmış.",
      "Y Dönem ve fakülte belirtilmiş.",
      "N Ters yönlü ilişki olasılığı ele alınmamış.",
      "Y Yorumlar incelenen fakülte ile sınırlandırılmış.",
    ],
    N: [
      "Y Katılım düzeyine göre amaçlı örnekleme yapılmış.",
      "U Görüşmecinin öğrencilerle önceki ilişkisi açıklanmıyor.",
      "Y Kodlama süreci bir örnekle izlenebiliyor.",
      "Y Farklı deneyimler ayrı temalar altında sunulmuş.",
    ],
    KM: [
      "Y Aşamaların işlevi ve sırası açık.",
      "Y Katılımcılar nicel örneklemden seçilmiş.",
      "Y Öğrencilerin bağlantı güçlükleri, düşük katılım örüntüsünü açıklıyor.",
    ],
    T: [
      "Y O dönem dersi alan tüm öğrenciler dahil edilmiş.",
      "Y Her öğrenci aynı dersin tek şubesinde ve bir kez yer alıyor.",
      "Y Eksik kayıt bulunmadığı bildirilmiş.",
      "Y Korelasyon katsayısı ve güven aralığı verilmiş.",
      "X Tek bir planlı ilişki analizi var.",
    ],
    A: [
      "N Değişkenlerin zaman sırası belirlenemiyor.",
      "Y İlişkinin yönü ve büyüklüğü verilmiş.",
      "Y Not kayıtları ve katılım günlükleri ayrı sistemlerden alınmış.",
    ],
    ET: [
      "Y Etik kurul izni belirtilmiş.",
      "Y Katılımın gönüllü olduğu açıklanmış.",
      "Y Kayıtlar kimliklerden ayrılmış.",
    ],
    RT: [
      "U Veri ve kod erişimiyle ilgili bilgi yok.",
      "Y Finansman ve çıkar çatışması beyanı var.",
      "Y Görüşme formu ve veri sözlüğü eklerde sunulmuş.",
    ],
  };
  for (const b of route(d, true))
    b.items.forEach((it, k) => {
      const s = answers[b.code][k];
      d.rows[it.id] = { a: s[0], note: s.slice(2), quote: "" };
    });
  d.rows["3.4"].quote =
    "Yöntem · “Katılım ve not arasındaki korelasyon başka değişken eklenmeden hesaplandı.”";
  d.rows.K1.quote = d.rows.A1.quote =
    "Sonuç · “Derse katılımın artması akademik başarıyı yükseltmektedir.”";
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
    "Nedensellik dili",
    /neden oldu|yol açti|artirdi|azaltti|[a-zçöüğş]+mektedir.{0,15}neden|yükseltmektedir|caused|led to|resulted in/,
    "Ölçümlerin sırası biliniyor mu? İlişkinin yönü gösterilemediyse sonucu birlikte değişim üzerinden ifade edin.",
  );
  test(
    "2.1",
    "Atama sırası",
    /dönüşümlü ata|sirayla ata|tek ve çift|alternat(e|ing) allocation/,
    "Atama sırası önceden kestirilebiliyorsa rastgele atama kararını ve seçilen deseni gözden geçirin.",
  );
  test(
    "T2",
    "Bağımlı gözlemler",
    /tekrarli ölçüm|küme random|ayni siniftaki|repeated measures|cluster.random/,
    "Küme veya kişi içi benzerliği hesaba katan bir analiz kullanılıp kullanılmadığını kontrol edin.",
  );
  test(
    "T3",
    "Eksik gözlemler",
    /veri kaybi|kayip veri|eksik veri|missing data|attrition|dropout/,
    "Hangi gözlemlerin eksik olduğunu, nedenlerini ve sonuca olası etkisini inceleyin.",
  );
  test(
    "3.4",
    "Karıştırıcılar",
    /düzeltme yapilmadi|kontrol edilmedi|unadjusted|tek değişkenli analiz/,
    "Düzeltilmemiş tahminle birlikte olası karıştırıcıların gerekçeli biçimde ele alınıp alınmadığını inceleyin.",
  );
  test(
    "4.2",
    "Temsil gücü",
    /kolayda örnek|uygun örnekleme|gönüllü katilim|convenience sampl/,
    "Örnekleme erişim biçimiyle hedef evrenin kapsanması arasındaki ilişkiyi inceleyin.",
  );
  test(
    "N2",
    "Görüşmecinin konumu",
    /kendi öğrencileri|dersin öğretim elemani|own students/,
    "Araştırmacıyla katılımcı arasındaki ilişkinin yanıtlara olası etkisini değerlendirin.",
  );
  test(
    "L4",
    "Puanların güvenirliği",
    /cronbach|iç tutarlilik/,
    "İç tutarlılığın, amaçlanan puan yorumu için ne ölçüde yeterli olduğunu kontrol edin.",
  );
  test(
    "P4",
    "Eğitim ve test ayrımı",
    /tüm veri (seti|kümesi)|entire dataset|before splitting/,
    "Ön işlemlerde doğrulama veya test bölümünden bilgi kullanılıp kullanılmadığını inceleyin.",
  );
  test(
    "MA3",
    "Çalışmalar arası farklılık",
    /heterojen|heterogene/,
    "Çalışmaların neden farklılaştığını, bu farkların model seçimine ve birleştirilmiş tahmine etkisini inceleyin.",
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
