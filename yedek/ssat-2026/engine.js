import { items } from "./bank.js?v=5";
export const routes = {
  N: "Nitel araştırma",
  R: "Randomize çalışma",
  G: "Randomize olmayan analitik",
  B: "Betimsel araştırma / tarama",
  "M-R": "Karma · randomize",
  "M-G": "Karma · analitik",
  "M-B": "Karma · betimsel",
};
export const verdicts = [
  "Destekleniyor",
  "Sınırlı destek",
  "Belirsiz",
  "Desteklenmiyor",
];
export const answers = {
  Y: "Evet",
  PY: "Muhtemelen evet",
  PN: "Muhtemelen hayır",
  N: "Hayır",
  NI: "Bilgi yetersiz",
  NA: "Uygulanamaz",
};
export const enabled = (path, ai) =>
  "KE" +
  (path === "N"
    ? "N"
    : path.startsWith("M-")
      ? "NT" + path[2] + "M"
      : "T" + path) +
  (ai ? "A" : "");
export const active = (p, a) =>
  items.filter(([id]) => enabled(p, a).includes(id[0]));
export const norm = (s) =>
  s
    .normalize("NFC")
    .replace(/İ/g, "i")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim();
const keys = {
  N: /görüşme|tematik analiz|nitel araştir|interview|phenomenolog|ethnograph|odak grup|thematic analysis|qualitative/,
  R: /rastgele atandi|rastgele (?:olarak )?(?:iki |grup|ata)|randomize kontrollü|randomi[sz]ed (?:controlled|trial|to|into)|randomly (?:allocated|assigned)|rastgele dağit/,
  G: /regresyon|regression|ilişk|correlat|kohort|cohort|quasi.experimental|yari deneysel|kontrol grubu|case.control|longitudinal|odds ratio/,
  B: /anket|survey|betimsel|preval|siklik|yüzde|oran[i ]/,
  A: /chatgpt|gpt-\d|large language model|dil modeli|generative ai|yapay zekâ|yapay zeka|llm\b/,
};
export function detect(text) {
  let s = norm(text).split(/\b(?:references|kaynakça|bibliography)\b/)[0];
  const has = (k) => keys[k].test(s);
  const r =
    has("R") &&
    !/non.random|randomize olmayan|rastgele atanma[dm]|not random/.test(s);
  let q = r ? "R" : has("G") ? "G" : has("B") ? "B" : "";
  const m = /karma yöntem|mixed.method/.test(s);
  return {
    path: m ? "M-" + (q || "B") : q || (has("N") ? "N" : "B"),
    uncertain: !(q || m || has("N")) || (!m && !!q && has("N")),
    hint: keys.A.test(s),
    signal: [...Object.entries(keys)]
      .filter(([k]) => has(k))
      .map(([, v]) => s.match(v)[0])
      .join(", "),
  };
}
const rules = [
  [
    "K6",
    "Kalıcılık",
    "kalici|uzun (?:dönem|vade)|lasting|long.term|permanent|sustained",
    "Son izlem zamanı iddianın süresini karşılıyor mu?",
    "Son ölçüm tarihini belirtin. Takip yoksa sonucu ölçülen zamanla sınırlayın.",
  ],
  [
    "K2",
    "Nedensellik",
    "neden (?:ol|dem)|etkisi|artir|sağla[dm]|azalt|caus(?:ed|es|al)|led to|increased|improved|effective",
    "Karşılaştırma ve zaman sırası alternatif açıklamaları dışlıyor mu?",
    "Karıştırıcıları ve başlangıç farklarını gösterin. Desen yalnız ilişkiyi destekliyorsa etki dilini daraltın.",
  ],
  [
    "M6",
    "Mekanizma",
    "araciliğiyla|yoluyla|mekanizma|mediated|mediation|mechanism|through",
    "Ara sürecin değişimden önce ölçüldüğünü gösteren kanıt var mı?",
    "Katılımcı anlatısı ile aracılık analizini ayırın. Sınanmamış bir yolu olası açıklama olarak tanımlayın.",
  ],
  [
    "K6",
    "Genelleme",
    "tüm |her öğrenci|herkes|bütün |evren|genellen|all students|everyone|generaliz|population",
    "Örneklemin dışında kalan gruplar sonuca dahil mi?",
    "Sonucu gözlenen grup ve bağlama bağlayın. Evrene aktarım için seçim ve yanıtsızlık kanıtı ekleyin.",
  ],
  [
    "T5",
    "Belirsizlik",
    "eşdeğer|etkisiz|fark yok|fark bulunma|anlamli (?:bir )?fark|anlamli değil|no difference|not significant|equivalent|no effect",
    "Etki büyüklüğü ve aralık hangi değerlerle uyumlu?",
    "Anlamsızlık eşdeğerliği kanıtlamaz. Farkı ve belirsizlik aralığını raporlayın.",
  ],
  [
    "B5",
    "Payda",
    "%|yüzde|percent|prevalence",
    "Oran hangi geçerli yanıtlardan hesaplandı?",
    "Payı, paydayı ve yanıtlamayanları ayrı gösterin. Hedef grup ile yanıt verenleri ayırın.",
  ],
  [
    "N6",
    "Nitel yorum",
    "tema|katilimcilar|dile getir|ifade etti|belirtti|interview|theme|reported that",
    "Karşıt anlatılar bu yorumu nasıl sınırlar?",
    "Tema ile veri kesitini eşleştirin. Görüşü paylaşmayan vakaları ve bağlamı koruyun.",
  ],
  [
    "G2",
    "İlişki",
    "ilişki|korelasyon|correlat|associated",
    "Ortak nedenler veya seçim süreci gözlenen ilişkiyi açıklayabilir mi?",
    "Modeldeki değişkenleri gerekçelendirin ve nedensel çıkarımın sınırını yazın.",
  ],
];
export function tips(t, p) {
  const list = rules.filter((r) => new RegExp(r[2]).test(norm(t)));
  if (!list.length)
    list.push([
      "K4",
      "Kavram ve ölçüm",
      "",
      "Veri bu iddiada geçen kavramı temsil ediyor mu?",
      "Ölçümü veya temayı kaynak bölümüne bağlayın. İddiayı gözlenen olguyla sınırlayın.",
    ]);
  return list.map(([id, name, _, why, action]) => ({
    id: enabled(p, false).includes(id[0]) ? id : "K6",
    name,
    why,
    action,
  }));
}
export function splitPages(pages) {
  return pages.flatMap((s, p) =>
    s
      .split(/(?<=[.!?])\s+(?=[\p{Lu}0-9“"])|\n+/u)
      .map((t, i) => ({ t: t.trim(), p, i }))
      .filter((x) => x.t),
  );
}
export function extract(parts) {
  let pool = [],
    seen = new Set(),
    end = false;
  for (const { t, p, i } of parts) {
    if (/^(references|kaynakça|bibliography)\s*$/i.test(t)) end = true;
    if (
      end ||
      t.length < 23 ||
      t.length > 680 ||
      seen.has(t) ||
      t.endsWith("?")
    )
      continue;
    let s = norm(t),
      score = rules.reduce((n, r) => n + Number(new RegExp(r[2]).test(s)), 0);
    if (
      /bulun|saptan|göster|bulgu|sonuç|gözlen|bildir|belirlen|tespit|results?|found|conclu|suggest|showed|revealed|significant|memnun|görül/.test(
        s,
      )
    )
      score += 3;
    if (/amac|öngör|hedefle|will |aim|hypothes|doi.org|http/.test(s))
      score -= 4;
    if (score > 0) {
      pool.push({ t, p, i, score });
      seen.add(t);
    }
  }
  return pool.sort((a, b) => b.score - a.score).slice(0, 7);
}
const hints = [
  "amaç|soru|aim|question|objective",
  "desen|yöntem|karşilaştir|design|method",
  "katilim|dahil|seçil|inclusion|participant",
  "ölç|scale|ölçek|measure|form",
  "kayit|record|dönüş|cleaning|işlem",
  "sinir|limit|sonuç|conclusion|genel",
  "nitel|qualitative|fenomen",
  "örnek|sample|derin|doygun",
  "görüşme|interview|gözlem",
  "kod|tematik|coding|thematic",
  "reflex|düşünümsel|konum",
  "tema|aykiri|theme|deviant",
  "geçer|valid|ölçek|reliab",
  "küme|cluster|tekrar|repeated",
  "kayip|eksik|missing|attrition|yanitla",
  "model|regres|analysis|analiz",
  "güven araliği|confidence|%95|95%|etki büyüklüğü",
  "ön kayit|pre.reg|çoklu|multiple",
  "rastgele|random",
  "conceal|gizli|merkezi",
  "başlangiç|baseline",
  "sapma|uyum|adherence",
  "kör|blind|puanla",
  "atandi|intention|per.protocol",
  "izlem|follow.up|önce|before",
  "kariştirici|confound|adjust",
  "dahil|selection|seçim",
  "maruziyet|exposure",
  "varsayim|assumption|eğilim",
  "takip|izlem|follow.up",
  "evren|çerçeve|population",
  "seçim|örnek|sample",
  "yanitlama|yanitsiz|davet|non.respon",
  "anket|soru|survey",
  "payda|geçerli|yanit|respondent",
  "ağirlik|tabaka|weight",
  "karma|mixed",
  "aşama|sequential|phase",
  "eşleş|örnek|match|sample",
  "birleş|entegr|bütün|integrat|joint display",
  "çeliş|ayriş|diverg|discrep",
  "yorum|conclu|birlikte",
  "etik|ethic|onay",
  "onam|izin|consent",
  "gizlilik|anon|privacy",
  "fon|destek|fund|conflict",
  "erişim|available|depo|kodlar",
  "protokol|protocol|değişiklik",
  "yapay|model|gpt",
  "sürüm|version|prompt",
  "kontrol|uzman|expert|validation",
  "alt grup|yanli|bias|subgroup",
  "sentetik|synthetic|generated",
  "aktarim|transfer|saklama",
];
// Keep the page and line anchors even when excluding a bibliography from suggestions.
export function researchText(parts) {
  const at = parts.findIndex((x) =>
    /^(?:references|kaynakça|bibliography)\s*:?$/i.test(x.t),
  );
  return at < 0 ? parts : parts.slice(0, at);
}
export function findFor(id, parts) {
  let re = new RegExp(hints[items.findIndex((x) => x[0] === id)]);
  let found = [];
  for (let x of researchText(parts))
    if (re.test(norm(x.t))) {
      found.push(x);
      if (found.length === 3) break;
    }
  return found;
}
export function agreement(rows) {
  const pairs = rows.filter(([a, b]) => a && b && a !== "NA" && b !== "NA"),
    n = pairs.length;
  if (!n) return { n: 0 };
  let po = pairs.filter(([a, b]) => a === b).length / n,
    pe =
      Object.keys(answers).reduce(
        (s, k) =>
          s +
          pairs.filter((x) => x[0] === k).length *
            pairs.filter((x) => x[1] === k).length,
        0,
      ) /
      (n * n);
  return { n, po, k: pe === 1 ? null : (po - pe) / (1 - pe) };
}
export function valid(r) {
  return !!(
    r?.a &&
    r.r &&
    r.note?.trim() &&
    (r.a === "NA"
      ? r.r === "NA"
      : r.r !== "NA" && (r.a === "NI" || (r.r !== "Yok" && r.e?.length)))
  );
}
export const samples = [
  [
    "Öğrenci memnuniyeti",
    "Betimsel araştırma",
    [
      "Öğrenci memnuniyeti araştırması\nAmaç hizmeti kullanan öğrencilerin memnuniyetini betimlemektir. Üniversitede hizmeti kullanan 1.000 öğrenciye çevrim içi anket için davet gönderildi. Her öğrenci bir kez katılabildi. Toplam 600 öğrenci ankete katıldı. Etik kurul onayı ve aydınlatılmış onam alındı.",
      "Bulgular\nTablo 3. Memnuniyet sorusu\nGeçerli yanıt sayısı 500, memnun olan öğrenci sayısı 400 ve diğer yanıtların sayısı 100 idi. Soruyu boş bırakan 100 öğrenci vardı. Ankete katılmayan öğrencilerin görüşleri bilinmiyor.\nSonuç\nHizmeti kullanan tüm öğrencilerin %80’i memnundur.",
    ],
  ],
  [
    "Akran desteği ve başarı",
    "Karma yöntem",
    [
      "Karma yöntem araştırması\nÖğrenciler rastgele iki gruba atandı. Atama dizisi bilgisayar tarafından üretildi. Merkezi atama kayıt sonrasında açıldı. Sınav kâğıtları grubu bilmeyen puanlayıcılarca değerlendirildi. Sekizinci haftada izlem sona erdi.",
      "Bulgular\nSekizinci hafta sonunda gruplar arasında program lehine ortalama 4 puan fark bulundu (%95 güven aralığı 1 ile 7). Puanı artan 12 öğrenciyle görüşme yapıldı. Bazı katılımcılar akran desteğini yararlı bulduklarını belirtti. Müdahale sırasında akran desteği ölçülmedi.\nSonuç\nProgram akran desteği yoluyla tüm öğrencilerin başarısını kalıcı olarak artırdı.",
    ],
  ],
  [
    "Uzak eğitim deneyimleri",
    "Nitel araştırma",
    [
      "Bu nitel araştırmanın amacı çevrim içi derslere katılım deneyimlerini anlamaktır. On iki gönüllü öğrenciyle yarı yapılandırılmış görüşmeler yapıldı. Dersin öğretmeni görüşmeleri yürüttü. Tematik analiz uygulandı. Katılımcılar arasında üç öğrenci bağlantı güçlüklerinden söz etti. İki öğrenci çevrim içi tartışmalarda daha rahat hissettiğini belirtti.\nSonuç\nTüm öğrenciler çevrim içi eğitimde kendilerini rahat ifade etti.",
    ],
  ],
];

// A signal is a passage to verify, never a rating. Results retain their source position.
export function scan(parts, q) {
  parts = researchText(parts);
  const events = [],
    t = norm(q.t),
    mods = enabled(q.path, q.ai);
  function push(id, name, text, x) {
    if (
      x &&
      mods.includes(id[0]) &&
      !events.some((r) => r.id === id && r.name === name)
    )
      events.push({ id, name, text, source: x.p + "-" + x.i });
  }
  const any = (re) => parts.find((x) => re.test(norm(x.t)));
  const all =
    /tüm |evren|herkes|all students|population|genellen|all participants/.test(
      t,
    );
  const causal =
    /neden oldu|etki|artir|yoluyla|iyileştir|caus|improv|effect|through|led to/.test(
      t,
    );
  if (all) {
    push(
      "K6",
      "Seçim ve kapsam",
      "İfade tüm gruba uzanıyor. Bu bölümdeki seçim koşulunu veya yanıtsızlığı dikkate alarak hangi kişilerin temsil edildiğini belirtin.",
      any(
        /gönüllü|yanitlama|katilmayan|davet|amaçli örnek|kolayda|convenience|non.respon|volunteer/,
      ),
    );
    push(
      "K6",
      "Farklı deneyimler",
      "Evrensel yorum ile sınırlı bir alt grubu anlatan bu kesiti birlikte okuyun. İstisnalar varsa kapsamı daraltın.",
      any(/bazi |bir kismi|güçlük|sorun yaşa|some participants|a subset/),
    );
  }
  if (causal)
    push(
      "K2",
      "Zaman sırası",
      "Kesitsel veya eşzamanlı ölçümler tek başlarına nedensel yönü belirlemez. Karşılaştırma gerekçesini ve alternatif açıklamaları gösterin.",
      any(/kesitsel|cross.sectional|tek zamanda|ayni anda/),
    );
  if (/kalici|uzun dönem|uzun vade|permanent|long.term|sustain/.test(t))
    push(
      "K6",
      "Son ölçüm",
      "Sonucun zaman aralığını bu izlem kaydıyla karşılaştırın. İzlem sonrasına ilişkin iddia yeni ölçüm gerektirir.",
      any(/izlem|takip|son test|follow.up|post.test/),
    );
  if (/yoluyla|mekanizma|aracili|mechanism|mediat/.test(t))
    push(
      "M6",
      "Aracı değişken",
      "Bu kayıt ara sürecin doğrudan ölçümünü destekliyor mu? Görüşmeler hipotez sağlayabilir. Aracılık sonucunu ayrıca temellendirin.",
      any(/ölçülmedi|incelenmedi|not measured|not assessed|görüşme/),
    );
  push(
    "N5",
    "Araştırmacının rolü",
    "Görüşmeci ile katılımcı arasındaki güç ilişkisinin yanıtları nasıl etkileyebileceğini açıklayın.",
    any(
      /öğretmen.{0,40}görüşme|görüşme.{0,40}öğretmen|instructor.{0,50}interview/,
    ),
  );
  push(
    "R1",
    "Atamayı kontrol edin",
    "Dönüşümlü dağıtım rastgele bir dizi değildir. Bu ifade atamayı tanımlıyorsa deseni yeniden sınıflandırın.",
    any(/sirayla ata|dönüşümlü ata|alternat(e|ing) allocation/),
  );
  push(
    "T2",
    "Bağımlı gözlemler",
    "Modelin bağımlılığı ve standart hataları nasıl ele aldığını belirtin.",
    any(
      /küme random|siniflar rastgele|tekrarli ölçüm|repeated measures|cluster.random/,
    ),
  );
  push(
    "T3",
    "Eksik gözlemler",
    "Eksik olanlarla analizde kalanlar arasında sistematik bir fark olabilir mi? Kayıp nedenlerini ve duyarlılık analizini belirtin.",
    any(/kayip veri|eksik veri|boş birak|missing data|dropout|lost to follow/),
  );
  for (let x of parts) {
    const s = norm(x.t);
    const ratio = s.match(
      /\b(\d{1,6})\s*\/\s*(\d{1,6})\s*[(\[]?\s*(?:%\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*%)/,
    );
    if (ratio && +ratio[2] > 0 && +ratio[1] <= +ratio[2]) {
      const expected = (100 * ratio[1]) / ratio[2],
        value = (ratio[3] || ratio[4]).replace(",", "."),
        prec = (value.split(".")[1] || "").length;
      if (Math.abs(expected - Number(value)) > 0.50001 * 10 ** -prec)
        push(
          "K5",
          "Yüzde uyuşmazlığı",
          ratio[1] +
            "/" +
            ratio[2] +
            " oranı %" +
            expected.toLocaleString("tr-TR", { maximumFractionDigits: 3 }) +
            " eder. Yazılan yüzdeyle payda, ağırlık ve yuvarlama koşullarını kontrol edin.",
          x,
        );
    }
    // Read the entire literal, including scientific notation. Never parse 0.001 as zero.
    for (const p of s.matchAll(
      /\bp\s*=\s*([+−-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+−-]?\d+)?)(?![\w]|[.,]\d)/g,
    )) {
      const value = Number(p[1].replace(",", ".").replaceAll("−", "-"));
      if (value < 0 || value > 1)
        push(
          "T5",
          "p değeri aralık dışında",
          "p değeri 0 ile 1 arasında olmalıdır. İfadeyi analiz çıktısıyla karşılaştırın.",
          x,
        );
      else if (value === 0 && !/[1-9]/.test(p[1].split("e")[0]))
        push(
          "T5",
          "Yuvarlanan p değeri",
          "Gerçek çıktı sıfır mı yoksa gösterim sınırında mı? Yazılımın hassasiyetini kontrol edip uygun üst sınırla raporlayın.",
          x,
        );
      else if (
        value >= 0.05 &&
        /anlamli (bir )?fark (bulun(muş|du)|saptan(di|miş))|statistically significant difference/.test(
          s,
        ) &&
        !/not (?:a )?statistically significant|no (?:statistically )?significant|non.significant/.test(
          s,
        ) &&
        s.match(/\bp\s*=/g)?.length === 1
      )
        push(
          "T5",
          "Anlamlılık dili",
          "Eşik 0,05 ise bu p değeri ile kullanılan dili karşılaştırın. Önceden belirlenmiş eşiği ve etkinin büyüklüğünü birlikte raporlayın.",
          x,
        );
    }
    const ci = s.match(
      /(?:%\s*(?:90|95|99)|(?:90|95|99)\s*%)\s*(?:ga|ci|güven araliği|confidence interval)\s*[:=]?\s*[(\[]?\s*([−+-]?\d+(?:[.,]\d+)?)\s*(?:ile|to|–|-|;|,\s+)\s*([−+-]?\d+(?:[.,]\d+)?)/,
    );
    if (ci) {
      const [lo, hi] = ci
        .slice(1)
        .map((n) => Number(n.replace(",", ".").replace("−", "-")));
      if (lo > hi)
        push(
          "T5",
          "Güven aralığının sınırları",
          "Alt sınır üst sınırdan büyük görünüyor. Eksi işaretlerini, sıralamayı ve tablo aktarımını kontrol edin.",
          x,
        );
    }
  }
  return events;
}
