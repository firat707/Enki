const listeners = [];
export let english =
  (globalThis.location &&
    new URLSearchParams(location.search).get("lang") === "en") ||
  false;
export const t = (tr, en) => (english ? en : tr);
export function onLanguage(fn) {
  listeners.push(fn);
  fn();
}
export function setEnglish(value) {
  english = !!value;
  for (const fn of listeners) fn();
}
