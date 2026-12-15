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
