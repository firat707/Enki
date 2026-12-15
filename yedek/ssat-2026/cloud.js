// This module never receives a model key. All model requests require a user session.
const config = globalThis.SSAT_CONFIG;
export const db =
  config?.publishableKey &&
  globalThis.supabase?.createClient(config.url, config.publishableKey, {
    auth: { storageKey: "ssat-2026-session" },
  });
export async function request(payload) {
  const { data } = await db.auth.getSession();
  if (!data.session) throw Error("Önce giriş yapın.");
  const response = await fetch(config.url + "/functions/v1/ssat-review", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: config.publishableKey,
      Authorization: "Bearer " + data.session.access_token,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(75000),
  }).catch(() => {
    throw Error(
      "SSAT sunucusuna ulaşılamadı. İncelemeye yerel olarak devam edebilirsiniz.",
    );
  });
  const value = await response.json().catch(() => ({}));
  if (!response.ok)
    throw Error(
      response.status === 404
        ? "Yapay zekâ hizmeti henüz etkin değil."
        : value.error || "İşlem tamamlanamadı. Oturumunuzu kontrol edin.",
    );
  if (
    !Array.isArray(value.rows) ||
    value.rows.length !== 6 ||
    value.group !== payload.group ||
    new Set(value.rows.map((r) => r.id)).size !== 6 ||
    value.rows.some(
      (r) => !new RegExp("^" + payload.group + "[1-6]$").test(r.id),
    )
  )
    throw Error("Yanıt seçili modülle eşleşmedi.");
  return value;
}
export function verifiedQuote(source, context, quote) {
  const norm = (t) =>
    String(t || "")
      .replace(/\s+/g, " ")
      .trim();
  const text = norm(quote);
  return text.length >= 8 &&
    norm(source).split(text).length === 2 &&
    norm(context).split(text).length === 2
    ? text
    : "";
}
