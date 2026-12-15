const { url, publishableKey } = window.ENKI_CONFIG;
export const db = window.supabase?.createClient(url, publishableKey, {
  auth: { storageKey: "ssat-2026-session" },
});
export async function assess(payload) {
  const { data } = await db.auth.getSession();
  if (!data.session) throw Error("Önce giriş yapın.");
  const r = await fetch(url + "/functions/v1/enki-mmat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: publishableKey,
      Authorization: "Bearer " + data.session.access_token,
    },
    signal: AbortSignal.timeout(88000),
    body: JSON.stringify(payload),
  }).catch(() => {
    throw Error(
      "Enki inceleme hizmetine ulaşılamadı. Metniniz bu sayfada duruyor.",
    );
  });
  const v = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Error(
      r.status === 404
        ? "Enki yapay zekâ hizmeti henüz etkinleştirilmedi."
        : v.error || "Oturumu ve sunucu bağlantısını kontrol edin.",
    );
  return v;
}
