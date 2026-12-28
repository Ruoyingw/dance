// language: every text is there twice, class="zh" and class="en"
const root = document.documentElement;
const pick = l => { root.dataset.lang = l; root.lang = l === "zh" ? "zh-CN" : "en"; try { localStorage.lang = l } catch {} 
  document.querySelectorAll(".lang").forEach(b => b.textContent = l === "zh" ? "English" : "中文") };
let saved; try { saved = localStorage.lang } catch {}
pick(saved || (navigator.language.startsWith("zh") ? "zh" : "en"));
document.querySelectorAll(".lang").forEach(b => b.onclick = () => pick(root.dataset.lang === "zh" ? "en" : "zh"));
// before / after
document.querySelectorAll(".ba").forEach(box => {
  box.insertAdjacentHTML("beforeend", '<span class="bar"></span>');
  let p = 50;
  const set = v => { p = Math.min(100, Math.max(0, v)); box.style.setProperty("--p", p + "%"); box.setAttribute("aria-valuenow", Math.round(p)) };
  const at = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100) };
  box.tabIndex = 0; box.setAttribute("role", "slider"); box.setAttribute("aria-valuemin", 0); box.setAttribute("aria-valuemax", 100); set(50);
  if (!box.hasAttribute("aria-label")) box.setAttribute("aria-label", "前后对比 before / after");
  box.onpointerdown = e => { box.setPointerCapture(e.pointerId); at(e) };
  box.onpointermove = e => { if (box.hasPointerCapture(e.pointerId)) at(e) };
  box.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { set(p + d); e.preventDefault() } };
});
// silent clips play only while they are on the screen
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => on && !still ? v.play().catch(() => {}) : v.pause()), { threshold: .4 });
document.querySelectorAll("video").forEach(v => { v.muted = v.loop = v.playsInline = true; if (still) v.controls = true; io.observe(v) });
// "copy" under the one-sentence prompt (works without https too)
document.querySelectorAll(".spell button").forEach(b => b.onclick = async () => {
  const zh = root.dataset.lang === "zh", old = b.innerHTML, text = (b.parentElement.querySelector("p." + root.dataset.lang) || b.parentElement.querySelector("p")).textContent.trim();
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true } catch {
    const t = document.createElement("textarea"); t.value = text; t.readOnly = true; t.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(t); t.select(); t.setSelectionRange(0, 99999); ok = document.execCommand("copy"); t.remove() }
  b.textContent = ok ? (zh ? "已复制" : "Copied") : (zh ? "请长按文字复制" : "Press and hold the text to copy");
  setTimeout(() => b.innerHTML = old, 1600) });
// "back to top" at the very end of every page, after the footer
const main = document.querySelector("main"), foot = document.querySelector("footer"), up = document.createElement("button");
up.type = "button"; up.className = "totop"; up.innerHTML = '<span class="zh">↑ 回到顶端</span><span class="en">↑ Back to top</span>';
up.onclick = () => scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
foot ? foot.after(up) : main.append(up);
