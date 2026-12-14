// Compatibility with the deployed, account-metered MMAT endpoint.
export function payload(d) {
  return d.pages.map((t, i) => "[[Sayfa " + (i + 1) + "]]\n" + t).join("\n");
}
export async function request(d) {
  const cfg = window.ENKI_CONFIG;
  if (!cfg?.supabaseUrl) throw Error("Bulut hesabı yapılandırılmamış.");
  if (!window.supabase)
    await new Promise((ok, no) => {
      let s = document.createElement("script");
      s.onload = ok;
      s.onerror = no;
      s.src = "assets/supabase.js";
      document.head.appendChild(s);
    });
  const sb = (window.ssatClient ??= supabase.createClient(
    cfg.supabaseUrl,
    cfg.supabaseAnonKey,
  ));
  const { data } = await sb.auth.getSession();
  if (!data.session)
    throw Error(
      "MMAT ve hesap sekmesinden giriş yapın. Ardından bu pencereye dönün.",
    );
  const text = payload(d);
  if (text.length < 500 || text.length > 160000)
    throw Error(
      "Bulut analizi 500–160.000 karakter arası tek çalışma gerektirir. Metin kesilmedi.",
    );
  const response = await fetch(
    cfg.supabaseUrl.replace(/\/$/, "") + "/functions/v1/appraise",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + data.session.access_token,
        apikey: cfg.supabaseAnonKey,
      },
      body: JSON.stringify({ text, name: d.name }),
    },
  );
  const r = await response.json();
  if (!response.ok)
    throw Error(
      r.error || "Analiz tamamlanamadı. Hesap haklarınızı kontrol edin.",
    );
  const raw = String(r.text || "");
  const obj = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  if (!/^[1-5]$/.test(obj.category))
    throw Error("Modelin yanıtı doğrulanamadı. Hesap geçmişini kontrol edin.");
  const result = {
    category: String(obj.category),
    category_reasoning: String(obj.category_reasoning || ""),
    criteria: {},
    at: new Date().toLocaleString("tr-TR"),
    title: d.name,
    quant_component: String(obj.quant_component || ""),
    truncated: !!r.truncated,
  };
  for (let [id, v] of Object.entries({ ...obj.screening, ...obj.criteria })) {
    if (!/^(S[12]|[1-5]\.[1-5])$/.test(id) || !v) continue;
    let quote = String(v.evidence || "").trim();
    let pages =
      quote.length >= 8
        ? d.pages.flatMap((t, i) =>
            t.replace(/\s+/g, " ").includes(quote.replace(/\s+/g, " "))
              ? [i + 1]
              : [],
          )
        : [];
    result.criteria[id] = {
      answer: String(v.answer || ""),
      justification: String(v.justification || ""),
      evidence: quote,
      page: pages.length === 1 ? pages[0] : null,
      check: { found: pages.length === 1, part: false },
    };
  }
  if (r.appraisal_id)
    await sb
      .from("appraisals")
      .update({ client_result: result, study_name: d.name })
      .eq("id", r.appraisal_id);
  return result;
}
