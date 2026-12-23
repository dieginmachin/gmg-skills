// Builds docs/ from the skills and site.json. Run: node build.mjs
import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync } from "node:fs";
const S = JSON.parse(read("site.json", "utf8")), RAW = "https://raw.githubusercontent.com/dieginmachin/gmg-skills/main", REPO = "https://github.com/dieginmachin/gmg-skills", URL_ = "https://dieginmachin.github.io/gmg-skills/";
const book = from => `https://calendio.ai/diego-garza/intro-call?utm_source=gmg-skills&amp;utm_content=${from}`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ARROW = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 9h15M11 4.5 16 9l-5 4.5"/></svg>`, COPY = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6.5 6.5h8v8h-8zM11.5 3.5h-8v8"/></svg>`;
const go = (href, text, cls = "") => `<a class="go ${cls}" href="${href}"><span>${text}</span>${ARROW}</a>`;
const prompt = k => `Install the free GoodMeetsGreat "${k.name}" skill. Download ${RAW}/skills/${k.id}/SKILL.md with curl and save it unchanged as ~/.claude/skills/gmg-${k.id}/SKILL.md. Read it, tell me in one line what it does, then follow it. Start by asking me for what it needs.`;
const copy = (k, cls = "") => `<button type="button" class="go ${cls}" data-copy="${esc(prompt(k))}"><span class="cp"><span>Copy install prompt</span><span aria-hidden="true">Copied. Paste in Claude Code</span></span>${COPY}</button>`;

const bar = (n, c = "") => `<span class="bar ${c}"><i style="--n:${n}%"></i></span>`;
const VIZ = {
  "outbound-estimate": v => `<div class="v-fun"><small class="cap">Meetings in 90 days</small>${v.rows.map(([a, n, w]) => `<div class="r"><span>${a}</span>${bar(w)}<b>${n}</b></div>`).join("")}</div>`,
  "50-company-test": v => `<div class="v-grid" style="--cols:${v.cols}">${v.cells.split("").map((c, i) => `<i class="${c === "y" ? "y" : c === "m" ? "m" : ""}" style="--i:${i}"></i>`).join("")}</div><div class="key">${v.key.map(([c, t]) => `<span><i class="${c}"></i>${t}</span>`).join("")}</div>`,
  "campaign-diagnosis": v => `<div class="v-chain">${v.steps.map(([a, b, bad]) => `<div${bad ? ' class="bad"' : ""}>${a}<small>${b}</small></div>`).join("")}</div>`,
  "reply-desk": v => `<div class="v-rep">${v.rows.map(([q, t, c]) => `<div><q>${q}</q><b class="${c || ""}">${t}</b></div>`).join("")}</div>`,
  "lead-router": v => `<div class="v-rt">${v.rows.map(([a, t, n, held]) => `<div><span>${a}<small>${t}</small></span><b>${n}</b>${bar(n, held ? "am" : "")}</div>`).join("")}</div>`
};
const viz = k => `<div class="viz" role="img" aria-label="${esc(k.alt)}">${VIZ[k.id](k.viz)}</div>`;

// Just enough Markdown for our own skill files
function md(src) {
  const inl = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/https:\/\/[^\s&"<]+/g, u => { const t = u.replace(/[.,]$/, ""); return `<a href="${t}">${t}</a>${u.slice(t.length)}`; });
  const out = []; let list = "";
  const end = () => { if (list) { out.push(`</${list}>`); list = ""; } }, open = t => { if (list !== t) { end(); out.push(`<${t}>`); list = t; } };
  const L = src.replace(/^---[\s\S]*?---\n/, "").replace(/^\s*# .*\n/, "").split("\n");
  for (let i = 0; i < L.length; i++) {
    const l = L[i]; let m;
    if (l.startsWith("|")) { end(); const rows = []; while (L[i]?.startsWith("|")) rows.push(L[i++].slice(1, -1).split("|").map(c => inl(c.trim()))); i--; const [h, , ...b] = rows; out.push(`<div class="tb" tabindex="0"><table><thead><tr>${h.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${b.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); }
    else if (m = l.match(/^(##+) (.*)/)) { end(); const h = m[1].length + 1; out.push(`<h${h}>${inl(m[2])}</h${h}>`); }
    else if (m = l.match(/^- (.*)/)) { open("ul"); out.push(`<li>${inl(m[1])}</li>`); }
    else if (m = l.match(/^\d+\. (.*)/)) { open("ol"); out.push(`<li>${inl(m[1])}</li>`); }
    else if (l.trim()) { end(); out.push(`<p>${inl(l)}</p>`); }
  }
  end(); return out.join("\n");
}

const page = ({ title, desc, up, path, body, from, run = "" }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${URL_}${path}"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${URL_}${path}"><meta property="og:image" content="${URL_}card.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${up}icon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..500&amp;family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@500;700&amp;display=swap"><link rel="stylesheet" href="${up}site.css"></head><body>
<header class="nav"><div class="w"><a class="name" href="https://goodmeetsgreat.com">goodmeetsgreat</a><a href="${up || "./"}#skills">Skills</a><a href="${up || "./"}#install">Install</a><a href="${REPO}">GitHub</a>${go(book(from + "-nav"), "Book a call", "white")}</div></header>
<main>${body}
<section class="call"><div class="texture" id="texture"></div><div class="w"><h2>Rather have us run it?</h2><p>GoodMeetsGreat is a B2B outbound agency. We find the companies, write to the right person and book the calls. Bring your estimate, or we'll go through it together in 30 minutes.</p>${go(book(from + "-end"), "Book a call", "white")}</div></section></main>
<footer class="w foot"><span>Open source by <a href="https://goodmeetsgreat.com">GoodMeetsGreat</a></span><a href="${REPO}">Code</a><a href="https://dieginmachin.github.io/lead-router/">Lead Router app</a><a href="${REPO}/blob/main/LICENSE">MIT license</a></footer>
<div class="sr" role="status" id="status"></div>${run}<script src="${up}site.js"></script></body></html>`;

const SHAPE = ["wide", "slim", "", "", "full"], K = S.skills;
const card = (k, i) => `<article class="card ${SHAPE[i]}${i === 0 || i === 4 ? " dark" : ""} wait"><div><h3><a href="skills/${k.id}/">${k.name}</a></h3><p>${k.what}</p></div>${viz(k)}<div class="acts">${copy(k)}<a class="more" href="skills/${k.id}/">See a real run</a></div></article>`;
const home = `<section class="hero"><canvas aria-hidden="true"></canvas><div class="w"><div><h1>${S.h1}</h1><p class="lead">${S.lead}</p><div class="acts">${go("#skills", "Browse the skills", "white")}${go(REPO, "View on GitHub", "glass")}</div></div>
<div class="stage dark" aria-label="Real results from each skill" role="group"><div class="top" aria-hidden="true"><i></i><i></i><i></i><span>Claude Code</span></div><div class="ask"></div><div class="res"></div><div class="dots">${K.map((k, i) => `<button type="button" aria-label="Show ${k.name}"${i ? "" : ' aria-current="true"'}></button>`).join("")}</div></div></div></section>
<section class="band" id="skills"><div class="w"><h2>Take the one you need today.</h2><p class="sub">${S.sub}</p><div class="grid">${K.map(card).join("\n")}</div></div></section>
<section class="band" id="install"><div class="w"><h2>Copy, paste, answer.</h2><p class="sub">You need <a href="https://claude.com/product/claude-code">Claude Code</a>. The skills are plain text files you can read before you use them.</p><div class="three"><div><span class="digits">1</span><h3>Copy a prompt</h3><p>Every skill has its own button. You don't need to sign up.</p></div><div><span class="digits">2</span><h3>Paste it in Claude Code</h3><p>It downloads one text file. When it asks to save it, say yes.</p></div><div><span class="digits">3</span><h3>Answer what it asks</h3><p>Usually a website or a list. It stays installed for next time.</p></div></div>
<div class="all"><h3>Or install all five at once</h3><div class="cmd"><pre>/plugin marketplace add dieginmachin/gmg-skills</pre><button type="button" data-copy="/plugin marketplace add dieginmachin/gmg-skills">Copy</button></div><div class="cmd" style="margin-top:10px"><pre>/plugin install gmg@goodmeetsgreat</pre><button type="button" data-copy="/plugin install gmg@goodmeetsgreat">Copy</button></div><p class="note">Run them one after the other inside Claude Code.</p></div></div></section>`;

mkdirSync("docs", { recursive: true });
write("docs/index.html", page({ title: "Free outbound skills for Claude Code | GoodMeetsGreat", desc: S.desc, up: "", path: "", from: "home", body: home, run: `<script>window.RUNS=${JSON.stringify(K.map(k => ({ ask: k.ask, say: k.say, viz: viz(k) }))).replace(/</g, "\\u003c")}</script>` }));
K.forEach((k, i) => {
  const src = read(`skills/${k.id}/SKILL.md`, "utf8"), n = K[(i + 1) % K.length], body = `<section class="hero one"><canvas aria-hidden="true"></canvas><div class="w"><div><a class="back" href="../../#skills">All skills</a><h1>${k.name}</h1><p class="lead">${k.what}</p>${copy(k, "white")}</div><dl class="io"><div><dt>You give it</dt><dd>${k.give}</dd></div><div><dt>You get</dt><dd>${k.get}</dd></div><div><dt>It won't</dt><dd>${k.wont}</dd></div></dl></div></section>
<div class="w"><section class="run dark wait" aria-label="A real run"><p class="q">${k.ask}</p><div class="cols"><div><p class="say">${k.say}</p><ul>${k.found.map(f => `<li>${f}</li>`).join("")}</ul></div>${viz(k)}</div></section><p class="note">${k.note}</p>
<section class="inst" id="install"><h2>Install it</h2><div class="cmd"><pre>${esc(prompt(k))}</pre><button type="button" data-copy="${esc(prompt(k))}">Copy</button></div><p class="note">Paste this in Claude Code, and say yes when it asks to save the file. After that, type <b>/gmg-${k.id}</b> any time.</p></section>
<section class="file"><h2>What's inside</h2><p class="note" style="margin:0 0 24px">This is the whole skill. Nothing is hidden, and you can <a href="${REPO}/blob/main/skills/${k.id}/SKILL.md">read it on GitHub</a> too.</p><div class="md">${md(src)}</div></section><p class="next"><a class="serif" style="font-size:30px" href="../${n.id}/">${n.name}</a><span>Next skill</span></p></div>`;
  mkdirSync(`docs/skills/${k.id}`, { recursive: true });
  write(`docs/skills/${k.id}/index.html`, page({ title: `${k.name} | GoodMeetsGreat skills`, desc: k.what, up: "../../", path: `skills/${k.id}/`, from: k.id, body }));
});
console.log("built", K.length + 1, "pages");
