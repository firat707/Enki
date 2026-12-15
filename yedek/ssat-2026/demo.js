// Each mark represents ten invited students. Its identity stays fixed across the four views.
const frame = document.querySelector("#demo"),
  svg = frame.querySelector("svg");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const scenes = [
  [
    "İlk iddia",
    "“<span>Tüm öğrencilerin</span> %80’i memnun.”",
    "1.000 öğrenci davet edildi. Hepsi memnuniyet sorusunu yanıtladı mı?",
  ],
  [
    "Kapsam hatası",
    "“<del>Tüm öğrencilerin</del> %80’i memnun.”",
    "500 öğrencinin geçerli yanıtı yok. Bu grup hakkında aynı sonuca varamayız.",
  ],
  [
    "Payda kontrolü",
    "<strong>400</strong> memnun öğrenci ÷ 500 geçerli yanıt",
    "400 ÷ 500 = %80. Oran yalnızca soruyu yanıtlayan öğrencileri temsil ediyor.",
  ],
  [
    "Düzeltilmiş sonuç",
    "“Yanıt veren 500 öğrencinin <strong>400’ü (%80)</strong> memnun.”",
    "Diğer 500 öğrencinin memnuniyeti bilinmiyor. Sonuç, verinin desteklediği grupla sınırlı.",
  ],
];
let seed = 179;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function add(tag, attributes) {
  const node = document.createElementNS(svg.namespaceURI, tag);
  for (const [key, v] of Object.entries(attributes)) node.setAttribute(key, v);
  svg.append(node);
  return node;
}
const dots = Array.from({ length: 100 }, (_, i) => {
  const cell = (i * 37) % 100;
  const x = 16 + (cell % 20) * 18.3 + rand() * 12,
    y = 12 + Math.floor(cell / 20) * 23 + rand() * 14;
  return { x, y, node: add("circle", { cx: 0, cy: 0, r: 4.8 }) };
});
const left = add("text", { x: 94, y: 142 }),
  right = add("text", { x: 286, y: 142 }),
  all = add("text", { x: 190, y: 142 });
const play = frame.querySelector("#play");
let index = -1,
  paused = reduce.matches,
  visible = false,
  elapsed = 0,
  last = 0,
  raf = 0;
const controls = scenes.map(([title], i) => {
  const el = document.createElement("button");
  el.setAttribute("aria-label", title);
  el.title = title;
  el.onclick = () => {
    setPaused(true);
    paint(i);
  };
  frame.querySelector("#steps").append(el);
  return el;
});
function paint(i) {
  index = i;
  elapsed = 0;
  const [title, line, caption] = scenes[i];
  frame.dataset.step = i;
  frame.querySelector("#phase").textContent =
    "0" + (i + 1) + " / 04 · " + title;
  frame.querySelector("#sentence").innerHTML = line;
  frame.querySelector("#caption").textContent = caption;
  controls.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  for (const [j, { node, x, y }] of dots.entries()) {
    const col = j % 10,
      row = Math.floor((j % 50) / 10);
    const u =
      i === 0
        ? x
        : i === 2
          ? 55 + col * 30
          : 23 + col * 15.8 + (j >= 50 ? 192 : 0);
    const v = i === 0 ? y : i === 2 ? 15 + row * 21 : 17 + row * 21;
    const color =
      i === 0
        ? "#6c7683"
        : j >= 50
          ? i === 1
            ? "#dc242b"
            : "#b9bcc4"
          : j < 40 && i >= 2
            ? "#1d4f91"
            : i === 1
              ? "#1d4f91"
              : "#333840";
    node.style.transform = "translate(" + u + "px," + v + "px)";
    node.style.fill =
      (j >= 50 && i !== 0) || (j >= 40 && j < 50 && i >= 2) ? "white" : color;
    node.style.stroke = color;
    node.style.opacity = i === 2 && j >= 50 ? 0 : 1;
  }
  left.textContent = ["", "500 geçerli yanıt", "", "400 memnun · 100 diğer"][i];
  right.textContent = ["", "500 yanıt yok", "", "500 bilinmiyor"][i];
  all.textContent = [
    "1 nokta = 10 öğrenci",
    "",
    "400 memnun · 100 diğer yanıt",
    "",
  ][i];
  svg.setAttribute(
    "aria-label",
    [...svg.querySelectorAll("text")].map((x) => x.textContent).join(" "),
  );
}
function tick(t) {
  elapsed += Math.min(t - last, 100);
  last = t;
  if (elapsed >= [3900, 4700, 4700, 6600][index]) paint((index + 1) % 4);
  raf = requestAnimationFrame(tick);
}
function run() {
  cancelAnimationFrame(raf);
  if (visible && !paused && !document.hidden) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}
function setPaused(v) {
  paused = v;
  play.textContent = v ? "▶︎" : "Ⅱ";
  play.title = v ? "Canlandırmayı oynat" : "Canlandırmayı duraklat";
  play.setAttribute("aria-label", play.title);
  frame.style.setProperty("--duration", v ? "0s" : ".82s");
  run();
}
play.onclick = () => setPaused(!paused);
document.addEventListener("visibilitychange", run);
reduce.addEventListener("change", () => {
  setPaused(reduce.matches);
  if (paused) paint(3);
});
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  run();
}).observe(frame);
setPaused(paused);
paint(paused ? 3 : 0);
