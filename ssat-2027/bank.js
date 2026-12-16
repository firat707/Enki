import { questions, groupIds } from "../mmat.js?tr=2";
export const sections = {};
function add(code, title, ref, content, kind = "Yöntem") {
  const items = content
    .trim()
    .split("\n")
    .map((line, i) => {
      const [q, tip, terms] = line.split("|");
      return {
        id: code + (i + 1),
        q: q.replace(/^[*~]+/, ""),
        tip,
        terms,
        priority: /^~?\*/.test(q),
        optional: q.startsWith("~"),
      };
    });
  sections[code] = { code, title, refs: ref.split(" "), items, kind };
}
const coreNames = [
  "Uygunluk soruları",
  "Nitel araştırma",
  "Randomize kontrollü araştırma",
  "Rastgele atama yapılmayan nicel araştırma",
  "Betimsel nicel araştırma",
  "Karma yöntemde bütünleştirme",
];
const terms = [
  ["amaç soru objective aim", "veri toplama yöntem methods data"],
  [
    "yaklaşım olgubilim fenomenoloji design qualitative",
    "görüşme gözlem belge interview observation",
    "kod tema çözümleme theme analysis",
    "alıntı katılımcı bulgu quote findings",
    "tutarlılık veri analiz interpretation",
  ],
  [
    "atama kura random allocation",
    "başlangıç denk öntest baseline",
    "kayıp izlem eksik missing attrition",
    "kör puanlayıcı blind mask",
    "uyum oturum katılım adherence",
  ],
  [
    "evren katılımcı örneklem sample",
    "ölçüm ölçek müdahale exposure measure",
    "eksik kayıp missing attrition",
    "karıştırıcı kontrol düzeltme confound adjustment",
    "uygulama süre maruziyet intervention exposure",
  ],
  [
    "örnekleme seçim tabaka sampling",
    "temsil hedef evren population",
    "ölçek geçerlik güvenirlik instrument",
    "yanıtlamama katılmama yanıt nonresponse",
    "ortalama ağırlık istatistik analysis",
  ],
  [
    "karma gerekçe amaç mixed rationale",
    "bütünleştir birleş eşleştir integration joint",
    "birlikte yorum ortak çıkarım inference",
    "ayrış farklı çeliş tutarsız divergence",
    "geçerlik sınırlı güvenirlik limitation",
  ],
];
for (let i = 0; i <= 5; i++) {
  const code = "M" + i;
  sections[code] = {
    code,
    title: coreNames[i],
    kind: i ? "MMAT 2018" : "Uygunluk",
    refs: ["mm", "faq", "mmreport"],
    items: (i ? groupIds(i) : ["S1", "S2"]).map((id, k) => {
      const [q, en, tip] = questions[id];
      return {
        id,
        q,
        en,
        tip,
        terms: terms[i][k],
        priority: [
          "S1",
          "S2",
          "1.3",
          "2.1",
          "3.4",
          "4.2",
          "5.2",
          "5.5",
        ].includes(id),
        optional: false,
      };
    }),
  };
}
add(
  "K",
  "Soru ve çıkarım",
  "coch jbi",
  `
*Araştırma deseni, varılan sonucu destekliyor mu?|İlişki, betimleme ve neden-sonuç iddialarını ayırın. Tek zamanlı bir ilişki için nedensel dili gözden geçirin.|amaç etki sonuç ilişki neden effect conclusion
İncelenen grup, bağlam ve zaman aralığı açıkça tanımlanmış mı?|Hangi katılımcıların, kayıtların veya olayların hangi koşullarda incelendiğini belirtin.|katılımcı dönem bağlam setting sample
Aykırı bulgular ve olası alternatif açıklamalar tartışılmış mı?|Ana yorumu değiştirebilecek en az bir makul açıklamanın nasıl değerlendirildiğini inceleyin.|sınırlılık tartışma alternatif limitation
Sonuçlar verilerin kapsadığı evren ve koşullarla sınırlı mı?|Örneğin tek kurumdan elde edilen bulguların hangi gruplara aktarılabileceğini gerekçelendirin.|genelle aktarılabilir sonuç generaliz`,
);
add(
  "N",
  "Nitel çözümleme",
  "jbi srqr coreq",
  `
Katılımcıların veya belgelerin seçimi gerekçelendirilmiş mi?|Katılımcı çeşitliliğini ve veri miktarının yeterliğine ilişkin gerekçeyi arayın. Her yaklaşım için doygunluk koşulu koymayın.|amaçlı ölçüt seçim katılımcı purposive
Araştırmacının konumu ve katılımcılarla ilişkisi dikkate alınmış mı?|Rol, ön kabul ve güç ilişkilerinin veri üretimi ile yoruma etkisini inceleyin.|araştırmacı konum öğretmen reflexivity
*Yorumların nasıl geliştirildiği somut örneklerle izlenebiliyor mu?|Bir veri örneğinden yoruma kadar olan yolu gösterin. Çözümleme yaklaşımına uygun bir denetim yolu arayın.|kod tema alıntı örüntü coding
Farklı deneyimler yorumda korunmuş mu?|Çoğunluğun anlatısıyla uyuşmayan bir görüşün nasıl ele alındığına bakın.|istisna ayrış farklı negative`,
);
add(
  "T",
  "Nicel çözümleme",
  "wwctext jbi strobe",
  `
Örneklem büyüklüğü amaçlanan kestirim veya karşılaştırma için gerekçelendirilmiş mi?|Hedef duyarlılık, beklenen etki veya erişilebilen evren gibi bir gerekçe arayın. Sonradan hesaplanan gücü tek dayanak saymayın.|örneklem güç duyarlılık power precision
*Analiz birimi veri yapısına uygun mu?|Aynı sınıftaki öğrenciler ve aynı kişiden tekrarlı ölçümler bağımlı olabilir. Standart hataların hesabını kontrol edin.|birim bağımlı küme sınıf model cluster
Eksik verilerin sonuçları nasıl etkileyebileceği değerlendirilmiş mi?|Eksik gözlem sayısı, nedenleri ve kullanılan yaklaşımı inceleyin. Eksik veri olmadığı açıkça bildirilmişse Evet seçilebilir.|eksik kayıp atama missing
Temel tahminlerin büyüklüğü ve belirsizliği uygun biçimde verilmiş mi?|Araştırma sorusuna göre oran, ortalama farkı veya ilişki katsayısı ile güven aralığını arayın.|güven aralığı belirsizlik katsayı confidence
~Birden çok karşılaştırma yapıldığında yanlış pozitif bulgu riski ele alınmış mı?|Tek planlı karşılaştırma varsa uygulanmaz. Diğer durumlarda öncelikli analizler ile keşif amaçlı analizleri ayırın.|çoklu hipotez karşılaştırma multiple`,
);
add(
  "R",
  "Atama ve uygulama",
  "rob rob2",
  `
*Katılımcılar araştırmaya alınırken sıradaki atama gizli tutulmuş mu?|Kaydı yapan kişinin bir sonraki grubu önceden tahmin edip edemeyeceğini inceleyin.|gizli zarf merkezi conceal
Sonuçların analizinde hedeflenen etkiyle tutarlı bir yaklaşım izlenmiş mi?|Atamanın etkisi ile uygulamaya uymanın etkisini ayırın. Analiz gruplarını ve dışlamaları inceleyin.|atandığı analiz dışla intention
Atama sonrasındaki farklı uygulamaların sonuç üzerindeki etkisi incelenmiş mi?|Ek destek, gruplar arası geçiş ve müdahalenin diğer gruba yayılmasını inceleyin.|sapma geçiş ek uygulama deviation
Önceden belirlenen sonuçlar ve zaman noktaları korunmuş mu?|Kayıt, protokol veya analiz planıyla raporu karşılaştırın. Plan yoksa seçici raporlamayı varsaymayın.|protokol kayıt zaman registry`,
);
add(
  "C",
  "Küme düzeyinde atama",
  "rob2 wwctext",
  `
*Kümelere atama yapıldıktan sonra katılımcı seçiminin yanlılık yaratması önlenmiş mi?|Sınıflar atandıktan sonra öğretmenin belirli öğrencileri seçip seçemediğine bakın.|sınıf atama kayıt cluster
Küme sayısı ve küme kayıpları gruplara göre incelenmiş mi?|Her kolda kaç okul veya sınıf olduğunu ve kaybedilen kümeleri ayrı kaydedin.|okul sınıf kayıp küme
Küme içi benzerlik analizde hesaba katılmış mı?|Çok düzeyli model veya uygun küme düzeltmesi gibi bir yöntem arayın.|küme çok düzeyli sınıf içi cluster`,
);
add(
  "X",
  "Çapraz geçişli desen",
  "rob2",
  `
*Önceki uygulamanın sonraki döneme etkisi kontrol edilmiş mi?|Etki kalıcıysa desen uygunluğunu inceleyin. Arınma süresinin gerekçesine bakın.|arınma taşıma dönem carryover
Uygulama sırası ve dönem etkileri ele alınmış mı?|Sıraların dengelenmesini ve zaman eğilimini inceleyin.|sıra dönem period
Aynı kişiden elde edilen sonuçlar eşleştirilerek analiz edilmiş mi?|Kişi içi karşılaştırmayı ve ikinci dönemden ayrılanları kontrol edin.|eşleştirilmiş birey kişi paired`,
);
add(
  "Q",
  "Yarı deneysel desen",
  "non jbi wwctext",
  `
*Uygulama olmasaydı sonucun nasıl değişeceği için inandırıcı bir karşılaştırma var mı?|Benzer bir grup, kesintili zaman dizisi veya uygun bir eşik deseni arayın. Tek bir ön ve son ölçümde doğal değişimi tartışın.|kontrol karşılaştırma eğilim zaman baseline
Başlangıç farkları ve gruplara seçilme süreci incelenmiş mi?|Grupların nasıl oluştuğunu ve başlangıç düzeyinin analizde nasıl dikkate alındığını gösterin.|ön test seçim eşleştirme başlangıç
Eşzamanlı değişiklikler ve ölçme takvimi dikkate alınmış mı?|Uygulamayla aynı tarihte başlayan başka bir politika veya sınav etkisini inceleyin.|takvim zaman tarih eşzamanlı`,
);
add(
  "H",
  "Kohort izlemi",
  "jbi strobe",
  `
*Başlangıç zamanı, maruz kalma ve izlem her grupta tutarlı mı?|İzlem başlangıcını ve karşılaştırılan grupların risk altında oldukları süreleri inceleyin.|izlem başlangıç süre follow
İzlem süresi sonucun gözlenmesine yeterli mi?|Sonucun gelişme süresini ölçme takvimiyle karşılaştırın.|süre izlem yıl duration
İzlemden ayrılmanın gruplara etkisi değerlendirilmiş mi?|Ayrılanların sayısını ve özelliklerini gruplara göre inceleyin.|kayıp ayrılma izlem attrition`,
);
add(
  "O",
  "Olgu-kontrol seçimi",
  "jbi strobe",
  `
*Kontroller olguların geldiği kaynak evreni temsil ediyor mu?|Bir kontrol kişisi sonucu yaşasaydı olgu grubuna girebilir miydi? Seçim çerçevesini inceleyin.|olgu kontrol seçil case
Önceki maruziyet iki grupta benzer biçimde ölçülmüş mü?|Hatırlama ve kayıt farklılıklarını, değerlendiricinin grup bilgisini inceleyin.|hatırlama geçmiş kayıt recall
~Eşleştirme yapıldıysa bu bilgi analizde kullanılmış mı?|Eşleştirme değişkenleri ile uygun analiz yöntemini karşılaştırın. Eşleştirme yapılmamışsa uygulanmaz.|eşleştir koşullu match`,
);
add(
  "A",
  "Kesitsel ilişki analizi",
  "jbi strobe faq",
  `
*Bulgular yorumlanırken değişkenlerin zaman sırasına ilişkin belirsizlik dikkate alınmış mı?|Aynı anda ölçülen değişkenler için ters yönde ilişki olasılığını tartışın. Nedensellik gerektiren ifadeleri gözden geçirin.|kesitsel neden etki artır sonuç causal
İlişkinin yönü ve büyüklüğü uygun bir katsayıyla gösterilmiş mi?|Verilerin ölçeğine ve dağılımına uygun ölçüyü, yönü ve güven aralığını inceleyin.|korelasyon regresyon katsayı ilişki
Değişkenlerin aynı kaynaktan ölçülmesiyle oluşabilecek yanlılık değerlendirilmiş mi?|Öz bildirimler ortak yöntem yanlılığı doğurabilir. Kaynakların bağımsızlığını veya alınan önlemleri değerlendirin.|öz bildirim yöntem anket kaynak`,
);
add(
  "B",
  "Betimsel tarama",
  "jbi faq",
  `
*Pay ve payda aynı evreni ve dönemi temsil ediyor mu?|Oranlar için payda tanımını, ortalamalar için hesaplamaya alınan gözlemleri kontrol edin.|oran toplam ortalama yüzde örneklem
Kapsama dışında kalan gruplar tanımlanmış mı?|Örneğin çevrim içi ankete erişemeyenlerin hedef evrendeki yerini inceleyin.|kapsam dışla erişim çevrim
~Eşit olmayan seçim olasılıkları tahminlerde dikkate alınmış mı?|Seçim olasılıkları eşitse uygulanmaz. Aksi halde ağırlıkların gerekçesini ve hesabını inceleyin.|ağırlık tabaka olasılık weight`,
);
add(
  "KM",
  "Karma desenin işleyişi",
  "mm faq",
  `
Nitel ve nicel aşamaların sırası ile işlevi açık mı?|Önce hangi verinin toplandığını ve bir aşamanın diğerine ne sağladığını belirtin.|aşama sıralı yakınsayan phase
İki bileşenin örneklemleri arasındaki ilişki gerekçelendirilmiş mi?|Ortak katılımcılar, alt örneklem veya farklı gruplar arasındaki bağı gösterin.|alt örneklem katılımcı seçil
*Ortak çıkarım her iki bileşendeki somut bulgulara dayandırılmış mı?|Bir nicel sonucu ilgili nitel temayla yan yana getirip birlikte hangi yeni anlama ulaşıldığını inceleyin.|bütünleştir birlikte ortak tablo çıkarım`,
);
add(
  "D",
  "Tek denekli deney",
  "wwctext",
  `
Sonuç değişkeni tüm evrelerde tutarlı biçimde ve tekrar tekrar ölçülmüş mü?|Davranışın işlemsel tanımını, her evredeki veri noktalarını ve gözlemciler arası uyumu inceleyin.|evre davranış gözlem başlangıç
*Müdahale etkisini farklı zamanlarda tekrar sınayacak bir düzen kurulmuş mu?|Geri çekme veya çoklu başlama deseninde birbirinden ayrı en az üç etki gösterme fırsatını ve evre yeterliğini WWC kurallarıyla inceleyin.|çoklu başlama geri çekme evre tekrar
Başlama düzeyi ile uygulama evrelerindeki örüntüler karşılaştırılmış mı?|Düzey, eğilim, değişkenlik, örtüşme ve etkinin ne kadar hızlı ortaya çıktığını birlikte inceleyin.|grafik eğilim örtüşme düzey
Etkinin başka bir değişiklikten kaynaklanması olasılığı ele alınmış mı?|Ortam, gözlemci veya ders programı değişikliklerinin evre geçişleriyle çakışmasını kontrol edin.|uygulama ortam değişiklik`,
);
add(
  "L",
  "Ölçme ve puan yorumları",
  "standards cosm",
  `
*Ölçülen yapı, hedef grup ve puanların kullanım amacı tanımlanmış mı?|Hangi puandan kimler için hangi yorumun yapılacağını belirtin.|yapı boyut puan amaç
Madde içeriğinin ölçülen yapıyı temsil ettiğine ilişkin kanıt var mı?|Kapsamı, uzman incelemesini ve hedef grubun maddeleri nasıl anladığını inceleyin.|madde kapsam uzman bilişsel
Önerilen puan yapısı verilerle desteklenmiş mi?|Örneğin alt ölçeklerin yapısını ve kullanılan modelin veri türüne uygunluğunu inceleyin.|faktör boyut yapı uyum
Güvenirlik ve ölçme hatası kullanım amacına uygun biçimde değerlendirilmiş mi?|İç tutarlılık, zaman içindeki kararlılık veya puanlayıcılar arası tutarlılığı amaca göre değerlendirin.|güvenirlik omega alfa hata
~Gruplar arasında puanlar karşılaştırılıyorsa ölçümlerin karşılaştırılabilirliği desteklenmiş mi?|Dil uyarlamasında anlam eşdeğerliği ve gruplar arası karşılaştırmalarda değişmezlik kanıtlarını inceleyin.|eşdeğerlik değişmezlik uyarlama grup`,
);
add(
  "P",
  "Tahmin modelinin geliştirilmesi",
  "probsource probfull",
  `
Hedef grup, tahmin anı ve öngörü süresi belirlenmiş mi?|Hangi anda kim için hangi olayın öngörüldüğünü yazın.|hedef sonuç zaman tahmin
*Modelde yalnızca tahmin anında bilinebilecek özellikler kullanılmış mı?|Örneğin erken uyarı modelinde dönem sonu notlarının yordayıcı olarak kullanılmadığını kontrol edin.|yordayıcı özellik özellikler veri
Örneklem büyüklüğü ve model karmaşıklığı birlikte ele alınmış mı?|Aşırı uyumu sınırlandırma yöntemini ve olay sayısını inceleyin.|örneklem düzenlileştirme parametre
*Veri hazırlama ve model seçimi değerlendirme verisinden ayrı yürütülmüş mü?|Ölçekleme ve özellik seçimi her eğitim bölümünde yeniden yapılmalı. Aynı kişiye ait kayıtların bölümler arasında sızmadığını kontrol edin.|eğitim test doğrulama çapraz`,
);
add(
  "V",
  "Tahmin başarısının değerlendirilmesi",
  "probsource probfull tripod",
  `
*Başarı, modelin seçiminde kullanılmamış gözlemlerde sınanmış mı?|İç doğrulama ile yeni bir kurum veya dönemde yapılan dış doğrulamayı ayırın. Hangi kitle için iddia kurulduğunu inceleyin.|doğrulama test dış validation
Performans ölçüleri hedeflenen kullanıma uygun mu?|Sınıf dengesizliğinde doğruluk oranının ötesindeki ölçüleri ve belirsizliği inceleyin.|duyarlılık özgüllük doğruluk hata auc
~Olasılık tahminleri için tahminlerle gözlenen oranların uyumu incelenmiş mi?|Kalibrasyon eğrisi veya uygun bir kalibrasyon ölçüsü arayın. Olasılık üretilmiyorsa uygulanmaz.|kalibrasyon olasılık calibration
Yeni gruplara uygulanabilirliğin sınırları belirtilmiş mi?|Kurum, dönem ve alt gruplar arasında olası performans farklarını değerlendirin.|alt grup dış genelle kurum`,
);
add(
  "Z",
  "Tanısal doğruluk",
  "q3",
  `
Seçilen kişiler testin kullanılacağı grubu temsil ediyor mu?|Belirli test, eşik, hedef durum ve doğruluk tahmini için ardışık seçim ve dışlamaları inceleyin.|örneklem ardışık dışlama
İncelenen testin yorumu bağımsız ve eşik seçimi gerekçeli mi?|Eşiğin sonuçlar görüldükten sonra değiştirilip değiştirilmediğine bakın.|eşik test kör
*Hedef durum uygun ve bağımsız bir referans yöntemle belirlenmiş mi?|Referansın doğruluğunu ve incelenen testin referans kararında kullanılıp kullanılmadığını kontrol edin.|referans standart tanı
Testlerin zamanlaması ve eksik doğrulamalar analizde dikkate alınmış mı?|Her aşamadaki kişi sayısını, belirsiz test sonuçlarını ve iki test arasındaki süreyi izleyin.|doğrulama süre belirsiz analiz
Bu tahmin amaçlanan kullanım bağlamına aktarılabilir mi?|Katılımcıları, testin uygulanışını ve hedef durumun tanımını kullanım sorusuyla karşılaştırın.|hedef uygulanabilir bağlam`,
);
add(
  "E",
  "Ekonomik değerlendirme",
  "ec cheers",
  `
*Karşılaştırılan seçenekler ve değerlendirme bakış açısı uygun mu?|Kimin maliyetleri ve sonuçları açısından karar verildiğini ve mevcut uygulamayı açıklayın.|bakış perspektif karşılaştırma
Maliyetler ve sonuçlar uygun bir zaman aralığında ölçülmüş mü?|Birim fiyat, kaynak miktarı, fiyat yılı, zaman ufku ve gerekiyorsa indirgeme gerekçesini inceleyin.|maliyet yıl fiyat iskonto
Ek maliyet ve ek sonuç birlikte değerlendirilmiş mi?|Her alternatifi ilgili karşılaştırıcıya göre inceleyin. Sonuçların eşit sayıldığı durumlarda bu varsayımın kanıtını arayın.|artımlı fark maliyet sonuç
Belirsizliğin karar üzerindeki etkisi incelenmiş mi?|Temel varsayımları değiştirerek sonuçların hangi koşullarda değiştiğine bakın.|duyarlılık senaryo belirsizlik`,
);
add(
  "DS",
  "Derlemede arama ve seçim",
  "robis amstarpmc prisma",
  `
Derleme sorusu ve uygunluk ölçütleri önceden belirlenmiş mi?|Protokol, tarih ve sonradan yapılan değişiklikleri karşılaştırın.|protokol ölçüt kayıt
*Arama, ilgili kanıtları bulmak için yeterli kapsamda mı?|Kaynakları, tarih aralığını, anahtar kavramları ve kısıtlamaların gerekçesini inceleyin.|arama tarama dizin veri tabanı
Seçim ve veri çıkarma hatalarını önleyecek kontroller var mı?|Bağımsız incelemeyi veya doğrulama sürecini ve görüş ayrılıklarının çözümünü kontrol edin.|bağımsız değerlendirici uzlaşı
Tam metinde dışlanan çalışmaların gerekçeleri izlenebiliyor mu?|Seçim akışını ve dışlama gerekçelerini kayıtlarla karşılaştırın.|dışlama akış dahil`,
);
add(
  "Y",
  "Kanıtların sentezi",
  "amstarpmc robis synth2",
  `
*Dahil edilen çalışmaların yöntemsel sorunları desenlerine uygun biçimde değerlendirilmiş mi?|Hangi araçların hangi desenlere ve sonuçlara uygulandığını inceleyin.|yanlılık kalite araç risk
Çalışmaların birlikte yorumlanması gerekçeli mi?|Gruplar, bağlam, yöntem ve sonuçlar arasındaki farklılıkların sentezi nasıl etkilediğini gösterin.|sentez farklılık bağlam
*Yöntem sorunlarının sonuçlara etkisi değerlendirilmiş mi?|Daha sorunlu çalışmalar çıkarıldığında ana çıkarımın nasıl değişebileceğini inceleyin.|yanlılık duyarlılık sınırlılık
Eksik veya seçici yayımlanmış kanıtların etkisi tartışılmış mı?|Kayıtlar ve yayımlar arasındaki farkları arayın. Az çalışmada tek bir istatistiksel teste dayanmayın.|yayın kayıt seçici`,
);
add(
  "MA",
  "Meta-analiz",
  "meta synth2",
  `
*Birleştirilen etki büyüklükleri aynı soruyu yanıtlıyor mu?|Ölçek yönü, ölçme zamanı ve karşılaştırma gruplarını uyumlu hale getirin.|etki ölçü fark sonuç
Aynı örneklemden gelen bağımlı sonuçlar hesaba katılmış mı?|Ortak kontrol grupları ve tekrar yayımlanan örneklemlerden kaynaklanan çifte sayımı kontrol edin.|bağımlı örneklem ortak kontrol
Model seçimi ve çalışmalar arası farklılıkların yorumu gerekçeli mi?|Model varsayımları, heterojenlik ve belirsizlik ölçülerini birlikte inceleyin.|heterojen model rassal varyans
Sonucun analiz kararlarına duyarlılığı sınanmış mı?|Aykırı çalışmalar, veri dönüşümleri veya farklı model varsayımlarıyla tekrar inceleyin.|duyarlılık aykırı analiz`,
);
add(
  "SC",
  "Kapsam derlemesi",
  "scr prisma",
  `
Kapsam, incelenen kavram ve bağlam tutarlı mı?|Hangi kanıtların neden haritalandığını kontrol edin.|kavram kapsam bağlam
Veri sınıfları tutarlı biçimde oluşturulmuş mu?|Veri çizelgesi, deneme uygulaması ve sonradan yapılan değişiklikleri inceleyin.|kodlama çizelge sınıflama
*Sonuçlar haritalanan kanıtın sınırları içinde mi?|Kaynak sayısından doğrudan etkililik sonucu çıkarmayın. Kalite değerlendirmesi yapılmadıysa bunun tek başına kusur olmadığını dikkate alın.|harita boşluk etkililik sonuç`,
);
add(
  "DB",
  "Tasarım tabanlı araştırma",
  "dbr",
  `
Uygulamadaki sorun ve tasarımın kuramsal dayanağı birbiriyle ilişkili mi?|Ortam gereksiniminden tasarım kararına giden bağı izleyin.|tasarım bağlam kuramsal
*Yinelemeler arasındaki değişiklikler veriye dayandırılmış mı?|Her döngüde bulguyu, değişikliği ve sonraki uygulamadaki sonucunu eşleştirin.|döngü yineleme revizyon prototip
Tasarım ilkelerinin hangi koşullarda geçerli olabileceği açıklanmış mı?|Yerel çözüm ile başka bağlamlara taşınabilecek çıkarımı ayırın.|ilke aktarım bağlam`,
);
add(
  "ET",
  "Etik ve katılımcı hakları",
  "inquiry opens",
  `
~Gerekli izinler, etik değerlendirme veya muafiyetin dayanağı açıklanmış mı?|Kurum, ülke ve veri türüne uygun koşulları inceleyin. Bilginin bulunmaması ihlal kanıtı değildir.|etik kurul izin muafiyet
~*Gönüllülük ve katılımcıların hakları korunmuş mu?|Öğrenci ve öğretmen arasındaki güç ilişkisini, çekilme hakkını ve gerektiğinde veli iznini değerlendirin.|onam rıza gönüllü katılımcı
~*Kimlik bilgilerinin korunması için uygun önlemler alınmış mı?|Dolaylı tanınma, saklama ve erişim önlemlerine bakın. Kişilere ilişkin veri yoksa uygulanmaz.|gizlilik kimlik anonim veri`,
  "Etik",
);
add(
  "RT",
  "Raporlama ve açıklık",
  "opens",
  `
Veri, materyal ve analiz adımlarına erişim koşulları belirtilmiş mi?|Paylaşım sınırlıysa nedenlerini ve doğrulamaya olanak tanıyacak seçenekleri inceleyin.|erişim materyal kod veri
Finansman kaynakları ve olası çıkar çatışmaları açıklanmış mı?|Bir destekleyici varsa rolüne, yoksa açık beyana bakın.|finansman çıkar destek
Uygulanan işlem ve kararlar yeniden incelenebilecek ayrıntıda anlatılmış mı?|Desene uygun raporlama kılavuzunu kullanarak örneklem akışı, işlem sırası veya arama dizilerini kontrol edin.|süreç yöntem ek protokol`,
  "Raporlama",
);
add(
  "AI",
  "Yapay zekâ kullanımı",
  "ai2 opens",
  `
Araç, sürüm, kullanım amacı ve iş akışındaki yeri açık mı?|Yazım desteği ile veri üretimi, kodlama veya analiz kullanımını ayırın.|yapay zekâ model sürüm gpt
*Araç çıktıları insanlar tarafından kontrol edilmiş mi?|Alıntıların kaynağına, hatalı çıktılara ve düzeltme kayıtlarına bakın.|kontrol doğrulama uzman
~Gizli verilerin dış hizmetlere aktarımı uygun şekilde yönetilmiş mi?|Dış hizmet kullanımı yoksa uygulanmaz. Yetki, veri azaltma ve izinleri inceleyin.|izin gizlilik anonim aktarım`,
  "Raporlama",
);
add(
  "PL",
  "Araştırma planı",
  "consort",
  `
Amaç, katılımcılar ve karşılaştırılacak uygulamalar tanımlı mı?|Kimlerin hangi gruplara nasıl alınacağını ve uygulamanın süresini belirtin.|amaç grup ölçüt
*Birincil sonuç, ölçüm aracı ve zaman noktası önceden belirlenmiş mi?|Hangi ölçümün hangi tarihte temel sonuç sayılacağını inceleyin.|birincil zaman ölçüm
Atama sırası ve sıranın gizlenmesi planlanmış mı?|Atamayı kimin üreteceğini, kimin uygulayacağını ve kayıt sırasında gizliliği kontrol edin.|atama gizleme sıra
Örneklem büyüklüğü ve analiz planı gerekçeli mi?|Hedef etkiyi, analiz evrenini ve eksik veri yaklaşımını inceleyin.|örneklem analiz güç
Katılımcı güvenliği ve izin süreci planlanmış mı?|Olası zararlar, onam, izleme ve kayıt koşullarını inceleyin.|güvenlik onam etik`,
  "Plan",
);
add(
  "PR",
  "Derleme planı",
  "p",
  `
Derleme sorusu ve seçim ölçütleri açık mı?|Dahil edilecek gruplar, sonuçlar ve desenleri inceleyin.|soru dahil ölçüt
*Öngörülen arama stratejisi yeterli mi?|En az bir veri tabanı için arama dizisini ve kapsam gerekçesini inceleyin.|arama strateji dizi
Seçim ve veri çıkarma süreci tanımlı mı?|İş bölümünü, anlaşmazlıkların çözümünü ve veri alanlarını kontrol edin.|seçim çıkarma uzlaşı
Yanlılık değerlendirmesi ile sentez planı uyumlu mu?|Desene göre araç seçimini ve sonuçların hangi koşullarda birleştirileceğini inceleyin.|yanlılık sentez analiz`,
  "Plan",
);

import { onLanguage, english } from "./locale.js";
import { translations } from "./criteria.js";
const original = structuredClone(sections);
const kinds = {
  Uygunluk: "Screening",
  Yöntem: "Methods",
  Etik: "Ethics",
  Raporlama: "Reporting",
  Plan: "Plan",
};
onLanguage(() => {
  for (const [code, block] of Object.entries(sections)) {
    const base = original[code],
      [title, ...items] = translations[code];
    block.title = english ? title : base.title;
    block.kind = english ? kinds[base.kind] || base.kind : base.kind;
    block.items.forEach((item, index) => {
      const source = base.items[index],
        fields = items[index];
      item.q = english ? source.en || fields[0] : source.q;
      item.tip = english ? fields.at(-1) : source.tip;
      const words =
        (source.en || fields[0]).toLowerCase().match(/[a-z]{6,}/g) || [];
      item.terms = [
        ...new Set([
          ...source.terms.split(" "),
          ...words.filter(
            (w) =>
              ![
                "between",
                "addressed",
                "appropriate",
                "considered",
                "assessed",
                "suitable",
                "adequate",
                "clearly",
                "examined",
                "research",
                "reported",
                "justified",
                "defined",
              ].includes(w),
          ),
        ]),
      ].join(" ");
    });
  }
});
