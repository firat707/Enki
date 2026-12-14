// Enki: MMAT 2018 değerlendirmesini sunucuda yapan Supabase Edge Function.
// Anthropic API anahtarı yalnızca Supabase gizli değişkeni olarak tutulur:
//   supabase secrets set ANTHROPIC_API_KEY=...
// İsteğe bağlı: ENKI_MODEL (varsayılan claude-opus-5-5), ENKI_EFFORT (varsayılan medium),
// ENKI_ALLOWED_ORIGIN (varsayılan *).
import Anthropic from "npm:@anthropic-ai/sdk@^1.20.0";
import { createClient } from "npm:@supabase/supabase-js@^2";

const MODEL = Deno.env.get("ENKI_MODEL") ?? "claude-opus-5-5";
const EFFORT = (Deno.env.get("ENKI_EFFORT") ?? "medium") as "low" | "medium" | "high" | "xhigh" | "max";
const ORIGIN = Deno.env.get("ENKI_ALLOWED_ORIGIN") ?? "*";
const LIM = 160000;

const cors = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const anthropic = new Anthropic(); // ANTHROPIC_API_KEY ortam değişkeninden okunur
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

type Forced = { cat: string; qc?: string } | null;

function countWords(t: string): number {
  const m = t.replace(/\[\[Sayfa \d+\]\]/g, " ").match(/\S+/g);
  return m ? m.length : 0;
}

function buildPrompt(raw: string, forced: Forced): string {
  let text = raw;
  let cut = "";
  if (text.length > LIM) {
    text = text.slice(0, LIM);
    cut = "\n[Metin uzunluk sınırı nedeniyle burada kesildi]";
  }
  const force = forced
    ? `\nThe human reviewer has fixed the category as ${forced.cat}${forced.cat === "5" ? " with quantitative component " + (forced.qc ?? "") : ""}. Use exactly this category and answer the criteria that apply to it.\n`
    : "";
  return `You assist a human reviewer who appraises ONE empirical study with the Mixed Methods Appraisal Tool (MMAT), version 2018 (Hong et al., 2018). Your output is only a suggestion that the human appraiser will verify against the article.

Procedure
1. Screening questions (all studies):
S1. Are there clear research questions?
S2. Do the collected data allow to address the research questions?
2. Choose ONE category of study design:
"1" Qualitative: a qualitative approach is used to explore or understand a phenomenon; data such as interviews, focus groups, observation or documents are analysed qualitatively (e.g., ethnography, phenomenology, grounded theory, qualitative case study, qualitative description).
"2" Quantitative randomized controlled trial: participants are allocated to intervention and control groups by randomization.
"3" Quantitative non-randomized: a quantitative study that estimates the effect of an intervention or exposure without randomized allocation (e.g., non-randomized controlled trial, controlled or uncontrolled before-after study, cohort, case-control, analytic cross-sectional study).
"4" Quantitative descriptive: a quantitative study that describes a phenomenon or variables without estimating an intervention or exposure effect (e.g., survey, incidence or prevalence study, descriptive cross-sectional study, case series, scale or instrument development with only quantitative data).
"5" Mixed methods: the study combines at least one qualitative and one quantitative method, and the components are related to each other (e.g., convergent, explanatory sequential, exploratory sequential designs). For "5" also choose "quant_component": "2", "3" or "4", the category that best fits the quantitative component.
3. Criteria to answer: for categories 1 to 4 the five criteria of that category; for category 5 criteria 1.1 to 1.5, the five criteria of the chosen quantitative component, and 5.1 to 5.5.
1.1 Is the qualitative approach appropriate to answer the research question?
1.2 Are the qualitative data collection methods adequate to address the research question?
1.3 Are the findings adequately derived from the data?
1.4 Is the interpretation of results sufficiently substantiated by data?
1.5 Is there coherence between qualitative data sources, collection, analysis and interpretation?
2.1 Is randomization appropriately performed?
2.2 Are the groups comparable at baseline?
2.3 Are there complete outcome data?
2.4 Are outcome assessors blinded to the intervention provided?
2.5 Did the participants adhere to the assigned intervention?
3.1 Are the participants representative of the target population?
3.2 Are measurements appropriate regarding both the outcome and intervention (or exposure)?
3.3 Are there complete outcome data?
3.4 Are the confounders accounted for in the design and analysis?
3.5 During the study period, is the intervention administered (or exposure occurred) as intended?
4.1 Is the sampling strategy relevant to address the research question?
4.2 Is the sample representative of the target population?
4.3 Are the measurements appropriate?
4.4 Is the risk of nonresponse bias low?
4.5 Is the statistical analysis appropriate to answer the research question?
5.1 Is there an adequate rationale for using a mixed methods design to address the research question?
5.2 Are the different components of the study effectively integrated to answer the research question?
5.3 Are the outputs of the integration of qualitative and quantitative components adequately interpreted?
5.4 Are divergences and inconsistencies between quantitative and qualitative results adequately addressed?
5.5 Do the different components of the study adhere to the quality criteria of each tradition of the methods involved?
For 5.5, judge whether the qualitative component and the quantitative component each meet the criteria of their own tradition; the overall quality of a mixed methods study cannot exceed the quality of its weakest component.
${force}
Rules
- Answer each criterion with exactly "Yes", "No" or "Can't tell". Use "Can't tell" when the paper does not report enough information to judge. Do not infer what is not reported.
- Do not compute any total or overall score.
- "justification": one or two complete sentences in formal academic Turkish explaining the answer, without dashes.
- "evidence": a short passage (at most 40 words) copied character for character from the article text below, or "" if no passage supports the answer. Never paraphrase inside "evidence".
- "page": the number from the nearest preceding [[Sayfa N]] marker, or null.
- "citation": first author surname and year in APA 7 in-text form (e.g., "Unwin et al., 2021"), "title": the article title.
- "category_reasoning": two or three sentences in formal academic Turkish.

Return ONLY one JSON object, no other text:
{"citation":"","title":"","category":"1|2|3|4|5","quant_component":"2|3|4|null","category_reasoning":"","screening":{"S1":{"answer":"","justification":"","evidence":"","page":null},"S2":{...}},"criteria":{"<id>":{"answer":"","justification":"","evidence":"","page":null}}}

ARTICLE TEXT
<<<
${text}${cut}
>>>`;
}

function parseJSON(t: string): Record<string, unknown> | null {
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "Yalnızca POST kabul edilir." });

  // Oturum denetimi
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "Oturum açmanız gerekir." });
  const { data: u, error: ue } = await admin.auth.getUser(token);
  if (ue || !u?.user) return json(401, { error: "Oturum doğrulanamadı. Yeniden giriş yapın." });
  if (!u.user.email_confirmed_at) return json(403, { error: "E-posta adresinizi doğrulamanız gerekir." });
  const uid = u.user.id;

  let body: { text?: string; forced?: Forced; name?: string };
  try { body = await req.json(); } catch { return json(400, { error: "İstek okunamadı." }); }
  const text = String(body.text ?? "").slice(0, LIM);
  if (text.trim().length < 500) return json(400, { error: "Değerlendirme için metin çok kısa." });
  const forced: Forced = body.forced && /^[1-5]$/.test(String(body.forced.cat))
    ? { cat: String(body.forced.cat), qc: /^[234]$/.test(String(body.forced.qc ?? "")) ? String(body.forced.qc) : undefined }
    : null;
  const words = countWords(text);

  // Hak ayır (başarısızlıkta iade edilir)
  const { data: ok, error: re } = await admin.rpc("reserve_entitlement", { p_user: uid, p_words: words });
  if (re) return json(500, { error: "Değerlendirme hakkı denetlenemedi." });
  if (!ok) {
    const { data: ent } = await admin.from("entitlements").select("*").eq("user_id", uid).maybeSingle();
    return json(402, { error: "Değerlendirme hakkınız kalmadı.", entitlement: ent, words });
  }
  const refund = () => admin.rpc("refund_entitlement", { p_user: uid, p_words: words });

  try {
    const stream = anthropic.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: EFFORT },
      messages: [{ role: "user", content: buildPrompt(text, forced) }],
    });
    const msg = await stream.finalMessage();

    if (msg.stop_reason === "refusal") {
      await refund();
      return json(422, { error: "Model bu metni değerlendirmeyi reddetti. Hakkınız iade edildi." });
    }
    const out = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const parsed = parseJSON(out);
    if (!parsed) {
      await refund();
      return json(502, { error: "Yanıt biçimi okunamadı. Hakkınız iade edildi." });
    }

    const { data: row } = await admin.from("appraisals").insert({
      user_id: uid,
      study_name: String(body.name ?? "").slice(0, 300) || null,
      word_count: words,
      category: String(parsed.category ?? "").slice(0, 2) || null,
      quant_component: parsed.quant_component ? String(parsed.quant_component).slice(0, 2) : null,
      model: msg.model,
      result: parsed,
    }).select("id").single();

    const { data: ent } = await admin.from("entitlements").select("*").eq("user_id", uid).maybeSingle();
    return json(200, {
      text: out,
      truncated: msg.stop_reason === "max_tokens",
      appraisal_id: row?.id ?? null,
      words,
      entitlement: ent,
    });
  } catch (e) {
    await refund();
    if (e instanceof Anthropic.RateLimitError) {
      return json(429, { error: "Kullanım sınırına ulaşıldı. Bir süre sonra yeniden deneyin. Hakkınız iade edildi." });
    }
    if (e instanceof Anthropic.APIError) {
      console.error("anthropic", e.status, e.message);
      return json(502, { error: "Yapay zekâ hizmetine ulaşılamadı. Hakkınız iade edildi." });
    }
    console.error(e);
    return json(500, { error: "Değerlendirme tamamlanamadı. Hakkınız iade edildi." });
  }
});
