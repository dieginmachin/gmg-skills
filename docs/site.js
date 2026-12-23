{
  const $ = (s, n = document) => n.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia("(prefers-reduced-motion: reduce)").matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const nav = $(".nav"), hero = $(".hero"), bar = () => nav.classList.toggle("solid", scrollY > hero.offsetHeight - 90); addEventListener("scroll", bar, { passive: true }); bar();

  // Copy buttons
  for (const b of $$("[data-copy]")) b.addEventListener("click", async () => {
    let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = Object.assign(document.createElement('textarea'), { value: b.dataset.copy, className: 'sr' }); document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); b.focus(); }
    const plain = !b.classList.contains("go"), label = b.textContent;
    $("#status").textContent = ok ? "Copied. Paste it in Claude Code." : "Copying is blocked here. Open the skill page and select the text.";
    if (!ok) { if (plain) { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); } else location.href = b.closest(".card") ? b.closest(".card").querySelector("h3 a").href + "#install" : "#install"; return; }
    if (b.dataset.busy) return; b.dataset.busy = 1; b.classList.add("ok"); if (plain) b.textContent = "Copied";
    await wait(2400); b.classList.remove("ok"); if (plain) b.textContent = label; delete b.dataset.busy;
  });

  // Pictures draw themselves the first time they are seen
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("wait"); io.unobserve(e.target); } }), { threshold: .3 });
  $$(".wait").forEach(n => still ? n.classList.remove("wait") : io.observe(n));

  // Hero: quiet 0s and 1s, with a pulse travelling through them now and then
  {
    const cv = $("canvas", hero), g = cv.getContext("2d"), hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const draw = t => {
      const q = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); }
      g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = "#fff"; g.font = '500 11px "Geist Mono",monospace';
      const top = cv.getBoundingClientRect(), text = [...hero.querySelectorAll('.w>div:not(.stage),.io')].map(n => n.getBoundingClientRect()).map(r => [r.left - top.left - 16, r.right - top.left + 8, r.top - top.top - 24, r.bottom - top.top + 12]), c = 18, ring = (t * .16) % (W * 1.5);
      for (let y = 0; y * c < H; y++) for (let x = 0; x * c < W; x++) {
        const h = hash(x, y); if (h < .42) continue;
        const X = x * c, Y = y * c; if (text.some(([l, r, u, d]) => X > l && X < r && Y > u && Y < d)) continue;
        const d = Math.hypot(X - W * .74, Y - H * .5), hit = Math.exp(-(((d - ring) / 46) ** 2)), edge = Math.min(1, Math.abs(X - W * .3) / (W * .5) + Math.abs(Y - H * .42) / (H * .75));
        g.globalAlpha = Math.min(.8, .05 + .2 * edge * h + hit * .5); g.fillText((Math.floor(t / (900 + h * 3000) + h * 9) + (x ^ y)) & 1, X, Y + 11);
      }
    };
    if (still) { draw(1500); new ResizeObserver(() => draw(1500)).observe(cv); }
    else { let on = true, last = 0; new IntersectionObserver(([e]) => on = e.isIntersecting).observe(cv); const tick = t => { if (on && t - last > 45) { last = t; draw(t); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  }

  // Stage: the question is typed, then the real answer appears
  const stage = $(".stage");
  if (stage) {
    const ask = $(".ask", stage), res = $(".res", stage), dots = [...stage.querySelectorAll(".dots button")]; let turn = 0, held = false, seen = true;
    new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(stage); stage.addEventListener("pointerenter", () => held = true); stage.addEventListener("pointerleave", () => held = false); stage.addEventListener("focusin", () => held = true); stage.addEventListener("focusout", () => held = false);
    const fill = r => res.innerHTML = `<p class="say">${r.say}</p>${r.viz}`;
    async function play(i, quick) {
      const me = ++turn, r = RUNS[i], live = () => me === turn; dots.forEach((d, n) => n === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
      if (quick) { ask.innerHTML = r.ask; fill(r); delete res.dataset.off; if (still) return; }
      else {
        res.dataset.off = ""; await wait(380); if (!live()) return; ask.textContent = ""; ask.classList.add("typing"); const tmp = document.createElement("i"); tmp.innerHTML = r.ask; const text = tmp.textContent;
        for (let n = 1; n <= text.length; n += 2) { ask.textContent = text.slice(0, n); await wait(26); if (!live()) return ask.classList.remove("typing"); } ask.textContent = text; await wait(500); ask.classList.remove("typing"); if (!live()) return; fill(r); res.offsetWidth; delete res.dataset.off;
      }
      for (let n = 0; n < 62; n++) { await wait(100); if (!live()) return; if (held || !seen || document.hidden) n--; } play((i + 1) % RUNS.length);
    }
    dots.forEach((d, i) => d.addEventListener("click", () => play(i, still))); play(0, true);
  }

  // The 0/1 strip above the last section
  {
    let seed = 7, out = ""; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < 11; y++) for (let x = 0; x < 134; x++) { const solid = rnd() < [1, .8, .5, .3, .14, .05][y], digit = rnd() < [.5, .5, .55, .5, .42, .3, .2, .13, .08, .05, .03][y]; if (solid) out += `<rect x="${x * 12}" y="${y * 12}" width="12" height="12"/>`; if (digit) out += `<text x="${x * 12 + 3}" y="${y * 12 + 9}"${solid ? ' class="on"' : ` opacity="${(1 - y / 13).toFixed(2)}"`}>${rnd() < .5 ? 0 : 1}</text>`; }
    $("#texture").innerHTML = `<svg viewBox="0 0 1608 132" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${out}</svg>`;
  }
}
