import { t as trEn, onLanguage } from "./locale.js";
export let refs;
onLanguage(() => {
  refs = {
    mmat: {
      title: trEn("MMAT · Kaynak sayfası", "MMAT · Project website"),
      group: trEn("Kapsam", "Scope"),
      note: trEn(
        "Yayımlanmış son sürüm 2018. SSAT 2027 bağımsız bir genişletmedir.",
        "MMAT 2018 is the latest edition identified. SSAT 2027 is an independent extension.",
      ),
      url: "https://mixedmethodsappraisaltoolpublic.pbworks.com/w/page/24607821/FrontPage",
    },
    mm: {
      title: trEn("Hong ve ark. · MMAT 2018", "Hong et al. · MMAT 2018"),
      group: trEn("Çekirdek", "Core"),
      note: trEn(
        "İki uygunluk sorusu ve beş grup. Nitel ve nicel araştırmaların her birinde beş, karma yöntemde on beş ölçüt.",
        "Two screening questions, five groups. Five criteria per component and fifteen for mixed methods.",
      ),
      url: "https://mixedmethodsappraisaltoolpublic.pbworks.com/w/file/fetch/146002140/MMAT_2018_criteria-manual_2018-08-08c.pdf",
    },
    faq: {
      title: trEn(
        "MMAT · Sık sorulan sorular",
        "MMAT · Frequently asked questions",
      ),
      group: trEn("Sınıflandırma", "Classification"),
      note: trEn(
        "Analitik ve betimsel kesitsel araştırmaları amaçlarına göre ayırma. Benzer desenlere tutarlı ölçüt uygulama.",
        "Distinguishing analytical and descriptive cross-sectional studies by purpose and applying consistent criteria.",
      ),
      url: "https://mixedmethodsappraisaltoolpublic.pbworks.com/w/page/71030694/FAQ",
    },
    mmreport: {
      title: trEn(
        "MMAT · Sonuçların raporlanması, 2020",
        "MMAT · Reporting results, 2020",
      ),
      group: trEn("Puanlama", "Scoring"),
      note: trEn(
        "Ölçütlerin ayrı raporlanması ve gerekiyorsa karma yöntemde en düşük bileşenin özeti.",
        "Report each item separately. Where needed, summarize mixed methods using the lowest component.",
      ),
      url: "https://mixedmethodsappraisaltoolpublic.pbworks.com/w/file/fetch/140056890/Reporting%20the%20results%20of%20the%20MMAT.pdf",
    },
    coch: {
      title: trEn(
        "Cochrane El Kitabı · Bölüm 7",
        "Cochrane Handbook · Chapter 7",
      ),
      group: trEn("Puanlama", "Scoring"),
      note: trEn(
        "Toplam puanın farklı türden yanlılıkları gizleyebilmesi. SSAT alanları ayrı tutar.",
        "Aggregate scores may mask different sources of bias.",
      ),
      url: "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-07",
    },
    rob: {
      title: trEn(
        "Cochrane El Kitabı · Bölüm 8",
        "Cochrane Handbook · Chapter 8",
      ),
      group: trEn("Yanlılık riski", "Risk of bias"),
      note: trEn(
        "Belirli bir sonuç için atama, uygulamadan sapma, eksik veri, ölçme ve seçici raporlama.",
        "Outcome-specific assessment of randomization, deviations, missing data, measurement and reporting.",
      ),
      url: "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-08",
    },
    rob2: {
      title: trEn(
        "RoB 2 · Paralel, küme ve çapraz desenler",
        "RoB 2 · Parallel, cluster and crossover designs",
      ),
      group: trEn("Yanlılık riski", "Risk of bias"),
      note: trEn(
        "Atama birimine ve araştırma desenine göre değişen yanlılık kaynakları.",
        "Assessment depends on the unit of allocation and trial design.",
      ),
      url: "https://www.riskofbias.info/welcome/rob-2-0-tool",
    },
    non: {
      title: trEn(
        "Cochrane El Kitabı · Bölüm 25",
        "Cochrane Handbook · Chapter 25",
      ),
      group: trEn("Yanlılık riski", "Risk of bias"),
      note: trEn(
        "Rastgele atamasız müdahalelerde hedef karşılaştırma, karıştırıcılar ve seçilim.",
        "Target comparison and confounding in non-randomized intervention studies.",
      ),
      url: "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-25",
    },
    robv: {
      title: trEn(
        "ROBINS-I V2 · Kasım 2025 taslağı",
        "ROBINS-I V2 · November 2025 draft",
      ),
      group: trEn("Yanlılık riski", "Risk of bias"),
      note: trEn(
        "Müdahale etkisi için zaman başlangıcı ve karıştırıcılar. Taslak yalnızca karşılaştırma için incelendi.",
        "Time zero, confounding and selection in intervention studies.",
      ),
      url: "https://www.riskofbias.info/welcome/robins-i-v2",
    },
    jbi: {
      title: trEn(
        "JBI · Eleştirel değerlendirme araçları",
        "JBI · Critical appraisal tools",
      ),
      group: trEn("Desen", "Design"),
      note: trEn(
        "Nitel, yarı deneysel, kohort, olgu-kontrol, analitik kesitsel ve sıklık araştırmalarına özgü sorular.",
        "Design-specific considerations across qualitative, quasi-experimental and observational research.",
      ),
      url: "https://jbi.global/critical-appraisal-tools",
    },
    wwctext: {
      title: trEn(
        "WWC · Yöntem ve Standartlar El Kitabı 5.0",
        "WWC · Procedures and Standards Handbook 5.0",
      ),
      group: trEn("Eğitim", "Education"),
      note: trEn(
        "Başlangıç denkliği, kümelenme, katılımcı kaybı ve tek denekli deneylerde yinelenen etki gösterimi.",
        "Baseline equivalence, clustering, attrition and single-case designs.",
      ),
      url: "https://ies.ed.gov/ncee/WWC/Docs/referenceresources/Final_WWC-HandbookVer5_0-0-508.pdf",
    },
    dbr: {
      title: "Design-Based Research Collective · 2003",
      group: trEn("Eğitim", "Education"),
      note: trEn(
        "Gerçek uygulama ortamında yinelemeli tasarım ve kuramsal çıkarım arasındaki bağ.",
        "Iterative design in authentic settings.",
      ),
      url: "https://www.designbasedresearch.org/reppubs/DBRC2003.pdf",
    },
    standards: {
      title: trEn(
        "AERA, APA ve NCME · Ölçme standartları, 2014",
        "AERA, APA and NCME · Testing standards",
      ),
      group: trEn("Ölçme", "Measurement"),
      note: trEn(
        "Belirli bir kullanımda puan yorumunun geçerliği, güvenirlik, ölçme hatası ve adalet.",
        "Validity evidence for a particular score interpretation and use.",
      ),
      url: "https://www.testingstandards.net/uploads/7/6/6/4/76643089/standards_2014edition.pdf",
    },
    cosm: {
      title: trEn(
        "COSMIN · Mokkink ve ark., 2018",
        "COSMIN · Mokkink et al., 2018",
      ),
      group: trEn("Ölçme", "Measurement"),
      note: trEn(
        "Ölçme özelliklerinin ayrı incelenmesi. Hasta bildirimli araçlara ilişkin ilkelerin eğitimdeki karşılığı SSAT yorumudur.",
        "Assess measurement properties separately.",
      ),
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5891552/",
    },
    q3: {
      title: "QUADAS-3 · Bristol, 2026",
      group: trEn("Tanısal doğruluk", "Diagnostic accuracy"),
      note: trEn(
        "Her doğruluk tahmini için katılımcılar, incelenen test, hedef durum ve analiz. Uygulanabilirlik ayrı değerlendirilir.",
        "Consider participants, tests and applicability for each accuracy estimate.",
      ),
      url: "https://www.bristol.ac.uk/population-health-sciences/projects/quadas/quadas-3/quadas-3-tool/",
    },
    probsource: {
      title: trEn("PROBAST+AI · Kapsam", "PROBAST+AI · Scope"),
      group: trEn("Tahmin", "Prediction"),
      note: trEn(
        "Model geliştirme ile mevcut bir modelin değerlendirilmesi ayrı amaçlardır.",
        "Distinguish model development from external validation.",
      ),
      url: "https://www.probast.org/probast_ai/scope-ai/",
    },
    probfull: {
      title: trEn(
        "PROBAST+AI · Ek materyal, 2025",
        "PROBAST+AI · Supplementary material, 2025",
      ),
      group: trEn("Tahmin", "Prediction"),
      note: trEn(
        "Veri kaynakları, yordayıcılar, sonuç ve analiz. Eğitim verilerine uyarlama SSAT’a aittir.",
        "Sources, predictors, outcomes and analysis.",
      ),
      url: "https://www.probast.org/wp-content/uploads/2025/03/PROBASTAI-Supplementals.pdf",
    },
    ec: {
      title: trEn(
        "NICE · Ekonomik değerlendirme, Bölüm 4",
        "NICE · Economic evaluation, Chapter 4",
      ),
      group: trEn("Ekonomi", "Economics"),
      note: trEn(
        "Karşılaştırıcı, maliyet ve sonuçların birlikte ele alınması, zaman ufku ve belirsizlik.",
        "Comparators, costs, outcomes and uncertainty.",
      ),
      url: "https://www.nice.org.uk/process/pmg36/chapter/economic-evaluation",
    },
    robis: {
      title: "ROBIS · Bristol",
      group: trEn("Kanıt sentezi", "Evidence synthesis"),
      note: trEn(
        "Derlemenin kendi yanlılık riskini, içerdiği araştırmaların riskinden ayrı ele alma.",
        "Distinguish bias in a review from bias in its included studies.",
      ),
      url: "https://www.bristol.ac.uk/population-health-sciences/projects/robis/",
    },
    amstarpmc: {
      title: trEn(
        "Shea ve ark. · AMSTAR 2, 2017",
        "Shea et al. · AMSTAR 2, 2017",
      ),
      group: trEn("Kanıt sentezi", "Evidence synthesis"),
      note: trEn(
        "Protokol, arama, dışlamalar ve yanlılığın yorumlanması. Önemli kusurlar bir toplam içinde eritilmez.",
        "Protocols, searches, exclusions and critical weaknesses in bias assessment.",
      ),
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5833365/",
    },
    meta: {
      title: trEn(
        "Cochrane El Kitabı · Bölüm 10",
        "Cochrane Handbook · Chapter 10",
      ),
      group: trEn("Kanıt sentezi", "Evidence synthesis"),
      note: trEn(
        "Etki ölçüsü, bağımlı sonuçlar, heterojenlik ve duyarlılık analizleri.",
        "Effect measures, dependence and heterogeneity.",
      ),
      url: "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10",
    },
    synth2: {
      title: trEn(
        "Cochrane El Kitabı · Bölüm 13",
        "Cochrane Handbook · Chapter 13",
      ),
      group: trEn("Kanıt sentezi", "Evidence synthesis"),
      note: trEn(
        "Eksik sonuçlar ve yayımlanmamış kanıtların senteze etkisi.",
        "Missing results and unpublished evidence.",
      ),
      url: "https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-13",
    },
    scr: {
      title: "PRISMA-ScR · 2018",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Kapsam derlemesinde haritalama ve seçim akışı. Her durumda eleştirel değerlendirme zorunluluğu getirmez.",
        "Mapping and selection in scoping reviews.",
      ),
      url: "https://www.prisma-statement.org/scoping",
    },
    prisma: {
      title: "PRISMA 2020",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Arama, seçim, dışlama ve sentez kararlarını izlenebilir kılma.",
        "Document searches, selection, exclusions and synthesis.",
      ),
      url: "https://www.prisma-statement.org/prisma-2020-statement",
    },
    p: {
      title: "PRISMA-P · 2015",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Sistematik derleme protokollerinde önceden belirlenen yöntemler.",
        "Prespecified methods for systematic reviews.",
      ),
      url: "https://www.prisma-statement.org/protocols",
    },
    consort: {
      title: trEn("SPIRIT ve CONSORT · 2025", "SPIRIT and CONSORT · 2025"),
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Deney protokolü ile tamamlanmış deneyin katılımcı akışı ve sonuçlarını ayrı inceleme.",
        "Distinguish trial protocols from completed trials.",
      ),
      url: "https://www.consort-spirit.org/",
    },
    strobe: {
      title: "STROBE",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Gözlemsel araştırmalarda katılımcılar, değişkenler ve analizlerin anlatımı.",
        "Participants, measurements and bias in observational studies.",
      ),
      url: "https://www.strobe-statement.org/",
    },
    srqr: {
      title: "SRQR · 2014",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Nitel araştırmada araştırmacının konumu, bağlam, analiz süreci ve kanıt örnekleri.",
        "Researcher positioning and transparency in qualitative research.",
      ),
      url: "https://www.equator-network.org/reporting-guidelines/srqr/",
    },
    coreq: {
      title: "COREQ · 2007",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Görüşme ve odak gruplarında araştırmacı ile katılımcı arasındaki ilişki.",
        "Research team and reflexivity in interviews and focus groups.",
      ),
      url: "https://www.equator-network.org/reporting-guidelines/coreq/",
    },
    cheers: {
      title: "CHEERS · 2022",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Ekonomik değerlendirmelerde bakış açısı, maliyetler ve varsayımların raporlanması.",
        "Perspective and reporting in economic evaluations.",
      ),
      url: "https://www.equator-network.org/reporting-guidelines/cheers/",
    },
    tripod: {
      title: "TRIPOD+AI · 2024",
      group: trEn("Raporlama", "Reporting"),
      note: trEn(
        "Tahmin modellerinde veri kaynağı, değerlendirme ve performansın açıklanması.",
        "Sources and evaluation of prediction models.",
      ),
      url: "https://www.tripod-statement.org/",
    },
    inquiry: {
      title: trEn(
        "BERA · Eğitim araştırmalarında etik, 2024",
        "BERA · Ethics in educational research",
      ),
      group: trEn("Etik", "Ethics"),
      note: trEn(
        "Katılımcı hakları ve araştırmacının sorumluluğu.",
        "Participant rights and researcher responsibilities.",
      ),
      url: "https://www.bera.ac.uk/publication/ethical-guidelines-for-educational-research-fifth-edition-2024",
    },
    opens: {
      title: "Center for Open Science · TOP",
      group: trEn("Şeffaflık", "Transparency"),
      note: trEn(
        "Materyal, veri ve analiz koduna erişim koşulları. Kısıtlı veriler için gerekçe.",
        "Access to materials, data and analysis code.",
      ),
      url: "https://www.cos.io/initiatives/top-guidelines",
    },
    ai2: {
      title: trEn("ICMJE · Yapay zekâ kullanımı", "ICMJE · AI use"),
      group: trEn("Şeffaflık", "Transparency"),
      note: trEn(
        "Yapay zekâ kullanımının açıklanması, içerik doğrulama ve insan sorumluluğu.",
        "Disclosure of AI use and human responsibility.",
      ),
      url: "https://www.icmje.org/recommendations/browse/artificial-intelligence/ai-use-by-authors.html",
    },
  };
});
