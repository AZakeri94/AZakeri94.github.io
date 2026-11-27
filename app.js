/* Site script for azakeri94.github.io
   Content lives in /data/*.json: edit those files to add papers, news or projects; no HTML changes needed.
   Note: browsers block fetch() on file:// pages. To preview locally, run `python3 -m http.server` in this folder. */
{
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = name => fetch(`data/${name}.json`).then(r => { if (!r.ok) throw new Error(name); return r.json(); });
const page = document.body.dataset.page;
const root = document.documentElement;
const MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.", "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."];
const fmtDate = d => d.length > 4 ? `${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : d;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Light / dark theme ---------- */
const mq = matchMedia("(prefers-color-scheme: dark)");
const effTheme = () => root.dataset.theme || (mq.matches ? "dark" : "light");
const syncTheme = () => {
  const t = effTheme();
  root.dataset.eff = t;
  const b = $("#themeBtn");
  if (b) b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
  document.dispatchEvent(new Event("themechange"));
};
$("#themeBtn")?.addEventListener("click", () => {
  const next = effTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("az-theme", next); } catch (e) {}
  syncTheme();
});
mq.addEventListener?.("change", syncTheme);
new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
syncTheme();

/* Profile photo: keep the initials if assets/profile.jpg is missing */
const photo = $("#photo");
if (photo) {
  const drop = () => photo.remove();
  photo.addEventListener("error", drop);
  if (photo.complete && !photo.naturalWidth) drop();
}

/* ---------- Topic labels and small technical drawings ---------- */
const TOPICS = [
  ["all", "All topics"], ["isac", "ISAC and Wi-Fi sensing"], ["multimodal", "Sensing-aided beam management"],
  ["learning", "Efficient learning and beamforming"], ["aoi", "Information freshness"], ["networks", "RRM and networks"]
];
const TYPES = [["all", "All types"], ["journal", "Journal"], ["conference", "Conference"], ["review", "Under review"], ["preprint", "Preprint"], ["thesis", "Thesis"]];

const csiCurve = () => {
  let d = "";
  for (let k = 0; k <= 56; k++) {
    const x = 14 + k * (212 / 56);
    const a = 0.55 + 0.3 * Math.cos(k / 4.2) + 0.15 * Math.cos(k / 1.7 + 1);
    d += `${k ? "L" : "M"}${x.toFixed(1)} ${(126 - a * 30).toFixed(1)}`;
  }
  return d;
};
const net = (cols, n, y0, dy) => {
  let s = "";
  cols.forEach((x, i) => {
    if (i < cols.length - 1) for (let a = 0; a < n[i]; a++) for (let b = 0; b < n[i + 1]; b++)
      s += `<line class="grid" x1="${x}" y1="${y0[i] + a * dy}" x2="${cols[i + 1]}" y2="${y0[i + 1] + b * dy}"/>`;
  });
  cols.forEach((x, i) => { for (let a = 0; a < n[i]; a++) s += `<circle class="pf" cx="${x}" cy="${y0[i] + a * dy}" r="5"/>`; });
  return s;
};
const FIG = {
  csi: () => `<svg class="drw" viewBox="0 0 240 142" aria-hidden="true">
    <line class="grid" x1="66" y1="10" x2="232" y2="10"/>
    <path class="ln" stroke-dasharray="4 4" d="M42 46 L130 12 L194 40"/><path class="ln" stroke-dasharray="4 4" d="M42 54 H190"/>
    <rect class="pf" x="12" y="44" width="30" height="14" rx="3"/><path class="ln" d="M19 44 l-3 -12 M35 44 l3 -12"/>
    <path class="ac" d="M50 40 a14 14 0 0 1 0 22"/><path class="ac" d="M58 33 a24 24 0 0 1 0 36"/>
    <circle class="pf" cx="204" cy="32" r="7"/><path class="ln" d="M204 40 v26 M204 48 l-10 9 M204 48 l10 -7 M204 66 l-8 14 M204 66 l8 14"/>
    <line class="grid" x1="14" y1="126" x2="226" y2="126"/><path class="ac" d="${csiCurve()}"/>
    <text x="14" y="140">CSI amplitude across subcarriers</text></svg>`,
  fusion: () => `<svg class="drw" viewBox="0 0 240 142" aria-hidden="true">
    ${[["Camera", 1], ["LiDAR", 1], ["Radar", 0], ["GPS", 0]].map(([t, on], i) => {
      const y = 22 + i * 32;
      return `<path class="${on ? "ac" : "grid"}" d="M66 ${y} C96 ${y} 100 71 122 71"/><circle class="${on ? "acf" : "pf"}" cx="16" cy="${y}" r="6" ${on ? "" : 'opacity=".35"'}/><text x="28" y="${y + 4}">${t}</text>`;
    }).join("")}
    <circle class="soft" cx="134" cy="71" r="15"/><circle class="ac" cx="134" cy="71" r="15"/><text x="134" y="75" text-anchor="middle">DRL</text>
    <line class="ln" x1="149" y1="71" x2="168" y2="71"/>
    <ellipse class="grid" cx="198" cy="71" rx="30" ry="8" transform="rotate(-28 168 71)"/>
    <ellipse class="grid" cx="198" cy="71" rx="30" ry="8" transform="rotate(28 168 71)"/>
    <ellipse class="soft" cx="198" cy="71" rx="30" ry="9"/><ellipse class="ac" cx="198" cy="71" rx="30" ry="9"/>
    <text x="168" y="134">best beam</text></svg>`,
  distill: () => `<svg class="drw" viewBox="0 0 240 142" aria-hidden="true">
    ${net([20, 52, 84], [5, 5, 5], [20, 20, 20], 24)}${net([168, 208], [3, 3], [44, 44], 24)}
    <path class="ac" d="M100 68 H150 m-8 -6 l8 6 l-8 6"/><text x="125" y="58" text-anchor="middle">distill</text>
    <text x="52" y="140" text-anchor="middle">Teacher</text><text x="188" y="140" text-anchor="middle">Student</text></svg>`,
  aoi: () => `<svg class="drw" viewBox="0 0 240 142" aria-hidden="true">
    <path class="soft" d="M16 122 L16 108 L70 50 L70 104 L122 58 L122 106 L186 38 L186 100 L226 74 L226 122 Z"/>
    <path class="ac" d="M16 108 L70 50 L70 104 L122 58 L122 106 L186 38 L186 100 L226 74"/>
    <line class="ln" x1="16" y1="122" x2="230" y2="122"/><line class="ln" x1="16" y1="122" x2="16" y2="14"/>
    ${[70, 122, 186].map(x => `<circle class="acf" cx="${x}" cy="122" r="4"/>`).join("")}
    <text x="22" y="20">age</text><text x="226" y="138" text-anchor="end">time · updates</text></svg>`
};

/* ---------- Publications helpers ---------- */
const boldMe = a => esc(a).replace(/A\. Zakeri/g, "<b>A. Zakeri</b>");
const LINKLBL = { oa: "Open access", paper: "Publisher", arxiv: "arXiv", preprint: "Preprint", code: "Code" };
const linkLabel = (k, u) => k === "oa" && u.includes("oulurepo") ? "OuluREPO (open access)" : LINKLBL[k] || k;
const isOpen = p => ["oa", "arxiv", "preprint"].some(k => p.links?.[k]);
const LINKORDER = ["oa", "arxiv", "preprint", "paper", "code"];
const domId = id => "pub-" + id.replace(/[^A-Za-z0-9]/g, "");
const pubHTML = (p, compact) => `
  <article class="pub" id="${domId(p.id)}">
    <div><div class="pubid">${esc(p.id)}</div><span class="venue">${esc(p.short)}</span></div>
    <div>
      <h3>${esc(p.title)}</h3>
      <p class="authors">${boldMe(p.authors)}</p>
      <p class="where"><i>${esc(p.venue)}</i>, ${esc(p.details)}${p.status ? `<span class="st">${esc(p.status)}</span>` : ""}${p.award ? `<span class="st aw">${esc(p.award)}</span>` : ""}</p>
      ${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}
      ${compact ? "" : `<div class="acts">${Object.entries(p.links || {}).sort(([a], [b]) => LINKORDER.indexOf(a) - LINKORDER.indexOf(b)).map(([k, u]) => `<a class="act${k === "oa" || k === "arxiv" || k === "preprint" ? " open" : ""}" href="${esc(u)}" rel="noopener">${esc(linkLabel(k, u))}</a>`).join("")}<button class="act" type="button" data-bib="${esc(p.id)}">BibTeX</button></div>`}
    </div>
  </article>`;
const bibtex = p => {
  const authors = p.authors.replace(/ et al\.$/, " and others").replace(/,? and /g, ", ").split(", ").join(" and ");
  const surname = (p.authors.split(",")[0].trim().split(" ").pop() || "x").replace(/\W/g, "").toLowerCase();
  const word = (p.title.match(/[A-Za-z]{4,}/) || ["paper"])[0].toLowerCase();
  const kind = p.type === "conference" ? "inproceedings" : p.type === "thesis" ? "phdthesis" : p.type === "preprint" ? "misc" : "article";
  const f = [["author", authors], ["title", `{${p.title}}`]];
  if (kind === "inproceedings") f.push(["booktitle", `Proc. ${p.venue}`]);
  else if (kind === "phdthesis") f.push(["school", "University of Oulu"], ["series", "Acta Universitatis Ouluensis C"]);
  else if (kind === "misc") f.push(["howpublished", p.details.split(",")[0]]);
  else f.push(["journal", p.venue]);
  if (p.volume) f.push(["volume", p.volume]);
  if (p.number) f.push(["number", p.number]);
  if (p.pages) f.push(["pages", p.pages]);
  f.push(["year", String(p.year)]);
  if (p.status) f.push(["note", p.status]);
  const url = p.links?.paper || p.links?.arxiv || p.links?.preprint;
  if (url) f.push(["url", url]);
  return `@${kind}{${surname}${p.year}${word},\n${f.map(([k, v]) => `  ${k.padEnd(9)} = {${v}}`).join(",\n")}\n}`;
};
const isPublished = p => p.type === "journal" || p.type === "conference";
const isPending = p => p.type === "review" || p.type === "preprint";

const fail = (el, what) => { if (el) el.innerHTML = `<p class="empty">Could not load ${what}. If you opened this file directly, serve the folder over HTTP instead (see the comment at the top of app.js).</p>`; };

/* ---------- Home ---------- */
if (page === "home") {
  Promise.all([load("publications"), load("news"), load("projects")]).then(([pubs, news, proj]) => {
    const n = t => pubs.filter(p => p.type === t).length;
    $("#stats").innerHTML = [[n("journal"), "journal articles"], [n("conference"), "conference papers"], [5, "researchers co-advised"], ["2020", "ITU Best Paper Award"]]
      .map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("");
    $("#tiles").innerHTML = proj.pillars.map(p => `<a class="card tile" href="research.html#${esc(p.id)}">${FIG[p.figure]()}<h3>${esc(p.title)}</h3><p>${esc(p.summary.split(". ")[0])}.</p></a>`).join("");
    $("#homeNews").innerHTML = news.slice(0, 5).map(x => `<li><time>${esc(fmtDate(x.date))}</time><div><span class="tag ${x.tag === "Paper" || x.tag === "Preprint" ? "paper" : x.tag === "Award" ? "award" : ""}">${esc(x.tag)}</span>${esc(x.text)}</div></li>`).join("");
    $("#homeSel").className = "sel"; $("#homeSel").innerHTML = pubs.filter(p => p.featured).map(p => pubHTML(p, true)).join("");
  }).catch(() => fail($("#tiles"), "content"));
  beam();
}

/* ---------- Research ---------- */
if (page === "research") {
  Promise.all([load("projects"), load("publications")]).then(([proj, pubs]) => {
    const cnt = id => pubs.filter(p => p.topics.includes(id)).length;
    $("#jump").innerHTML = [...proj.pillars.map(p => [p.id, p.title]), ["networks", "Earlier work"], ["projects", "Projects"], ["code", "Code"]]
      .map(([id, t]) => `<li><a href="#${id}"><span>${esc(t)}</span><span>↓</span></a></li>`).join("");
    $("#pillars").innerHTML = proj.pillars.map(p => `
      <article class="pillar" id="${esc(p.id)}">
        <div class="card figbox">${FIG[p.figure]()}</div>
        <div>
          <h2>${esc(p.title)}</h2>
          <p class="lead" style="font-size:17px;margin-top:10px">${esc(p.summary)}</p>
          <ul>${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="kw">${p.keywords.map(k => `<span>${esc(k)}</span>`).join("")}</div>
          <p style="margin-top:14px"><a href="publications.html#${esc(p.id)}">${cnt(p.id)} papers on this topic →</a></p>
        </div>
      </article>`).join("");
    $("#earlyTitle").textContent = proj.earlier.title;
    $("#earlyText").textContent = proj.earlier.summary;
    $("#projList").className = "grid2"; $("#projList").style.gap = "16px"; $("#projList").innerHTML = proj.projects.map(p => `<div class="card proj"><div class="yrs">${esc(p.years)}</div><h3>${esc(p.name)}</h3><div class="org">${esc(p.org)} · ${esc(p.role)}</div><p style="margin:0;font-size:15px">${esc(p.text)}</p></div>`).join("");
    $("#codeList").innerHTML = proj.code.map(c => `<a class="card tile" href="${esc(c.url)}" rel="noopener"><span class="mono" style="color:var(--primary);overflow-wrap:anywhere">AZakeri94/${esc(c.name)}</span><p>${esc(c.text)}</p></a>`).join("");
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }).catch(() => fail($("#pillars"), "research areas"));
}

/* ---------- Publications ---------- */
if (page === "publications") {
  load("publications").then(pubs => {
    const st = { topic: "all", type: "all", q: "", open: false };
    const h = location.hash.slice(1);
    if (TOPICS.some(([id]) => id === h)) st.topic = h;
    const j = pubs.filter(p => p.type === "journal").length, c = pubs.filter(p => p.type === "conference").length, r = pubs.filter(p => p.type === "review").length;
    $("#pubLead").textContent = `${j} journal articles, ${c} conference papers, ${r} manuscripts under review, ${pubs.filter(p => p.type === "preprint").length} preprint and my doctoral thesis. ${pubs.filter(isOpen).length} have a free full text on OuluREPO or arXiv. Each entry has its links, code where available, and BibTeX.`;

    const pub = pubs.filter(isPublished), ys = pub.map(p => p.year);
    const years = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) years.push(y);
    const per = years.map(y => [y, pub.filter(p => p.year === y && p.type === "journal").length, pub.filter(p => p.year === y && p.type === "conference").length]);
    const mx = Math.max(...per.map(([, a, b]) => a + b));
    const yb = $("#yearbars"); yb.style.setProperty("--n", years.length);
    yb.innerHTML = per.map(([y, a, b]) => `<div class="yb" title="${y}: ${a} journal, ${b} conference"><span class="n">${a + b || ""}</span>${b ? `<span class="seg c top" style="height:${b / mx * 104}px"></span>` : ""}${a ? `<span class="seg j${b ? "" : " top"}" style="height:${a / mx * 104}px"></span>` : ""}<span class="y">${String(y).slice(2) === String(y).slice(2) && years.length > 7 ? "’" + String(y).slice(2) : y}</span></div>`).join("");

    const chips = (el, list, key) => {
      el.innerHTML = list.map(([id, t]) => `<button class="chip" type="button" data-v="${id}" aria-pressed="${st[key] === id}">${esc(t)}</button>`).join("");
      el.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        st[key] = b.dataset.v;
        el.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
        if (key === "topic") history.replaceState(null, "", st.topic === "all" ? location.pathname : "#" + st.topic);
        render();
      });
    };
    chips($("#topicChips"), TOPICS, "topic");
    chips($("#typeChips"), TYPES, "type");
    $("#q").addEventListener("input", e => { st.q = e.target.value.trim().toLowerCase(); render(); });
    $("#openOnly").addEventListener("click", e => { st.open = !st.open; e.currentTarget.setAttribute("aria-pressed", st.open); render(); });
    $("#openOnly").textContent = `Free full text (${pubs.filter(isOpen).length})`;

    const order = (a, b) => b.year - a.year || (a.type === b.type ? parseInt(b.id.slice(1)) - parseInt(a.id.slice(1)) : (a.type === "journal" ? -1 : 1));
    function render() {
      const list = pubs.filter(p => (st.topic === "all" || p.topics.includes(st.topic)) && (st.type === "all" || p.type === st.type) &&
        (!st.open || isOpen(p)) && (!st.q || `${p.title} ${p.authors} ${p.venue} ${p.short} ${p.id}`.toLowerCase().includes(st.q)));
      $("#count").textContent = `Showing ${list.length} of ${pubs.length}`;
      const groups = [];
      const pre = list.filter(p => p.type === "preprint"), rev = list.filter(p => p.type === "review");
      if (pre.length) groups.push(["Preprints", pre]);
      if (rev.length) groups.push(["Under review", rev]);
      [...new Set(list.filter(p => !isPending(p)).map(p => p.year))].sort((a, b) => b - a)
        .forEach(y => groups.push([y, list.filter(p => !isPending(p) && p.year === y).sort(order)]));
      $("#pubList").innerHTML = groups.length ? groups.map(([g, ps]) => `<h2 class="pubyear">${esc(g)}</h2>${ps.map(p => pubHTML(p)).join("")}`).join("")
        : `<p class="empty">No publications match these filters.</p>`;
    }
    render();
    if (h.startsWith("pub-")) { const el = document.getElementById(h); if (el) { el.classList.add("hl"); el.scrollIntoView(); } }

    const dlg = $("#bibDlg");
    $("#pubList").addEventListener("click", e => {
      const b = e.target.closest("[data-bib]"); if (!b) return;
      const p = pubs.find(x => x.id === b.dataset.bib);
      $("#bibText").textContent = bibtex(p);
      $("#bibTitle").textContent = `BibTeX · ${p.id}`;
      $("#bibMsg").textContent = "";
      dlg.showModal();
    });
    $("#bibClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    $("#bibCopy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("#bibText").textContent); $("#bibMsg").textContent = "Copied"; }
      catch (err) {
        const r = document.createRange(); r.selectNodeContents($("#bibText"));
        const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        $("#bibMsg").textContent = "Selected. Press Ctrl+C or Cmd+C to copy.";
      }
    });
  }).catch(() => fail($("#pubList"), "publications"));
}

/* ---------- News ---------- */
if (page === "news") {
  load("news").then(news => {
    const years = [...new Set(news.map(x => x.date.slice(0, 4)))];
    const all = []; for (let y = +years[years.length - 1]; y <= +years[0]; y++) all.push(String(y));
    const mx = Math.max(...all.map(y => news.filter(x => x.date.startsWith(y)).length));
    const nb = $("#newsBars"); nb.style.setProperty("--n", all.length);
    nb.innerHTML = all.map(y => {
      const k = news.filter(x => x.date.startsWith(y)).length;
      const inner = `<span class="n">${k || ""}</span>${k ? `<span class="seg c top" style="height:${k / mx * 104}px"></span>` : ""}<span class="y">${years.length > 6 ? "’" + y.slice(2) : y}</span>`;
      return k ? `<a class="yb" href="#y${y}" style="text-decoration:none" aria-label="${y}: ${k} items">${inner}</a>` : `<div class="yb">${inner}</div>`;
    }).join("");
    $("#newsTimeline").innerHTML = years.map(y => `
      <div class="yeargroup" id="y${y}"><div class="yearlabel">${y}</div>
        <ul class="tl">${news.filter(x => x.date.startsWith(y)).map(x => `<li><time>${x.date.length > 4 ? esc(fmtDate(x.date)) : esc(y)}</time><span class="tag ${x.tag === "Paper" || x.tag === "Preprint" ? "paper" : x.tag === "Award" ? "award" : ""}">${esc(x.tag)}</span>${esc(x.text)}${x.ref ? ` <a href="publications.html#${domId(x.ref)}">${esc(x.ref)} →</a>` : ""}</li>`).join("")}</ul>
      </div>`).join("");
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }).catch(() => fail($("#newsTimeline"), "news"));
}

/* ---------- Experience: true-scale career band ---------- */
if (page === "experience") {
  const Y0 = 2013, Y1 = 2027, pos = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2) + "%";
  const bar = (a, b, t, alt) => `<div class="cbar${alt ? " alt" : ""}" style="left:${pos(a)};width:calc(${pos(b)} - ${pos(a)})" title="${t}"><em>${t}</em></div>`;
  $("#trackEdu").innerHTML = bar(2013.67, 2017.67, "B.Sc.") + bar(2017.67, 2019.67, "M.Sc.") + bar(2020.84, 2024.96, "D.Sc., Oulu");
  $("#trackWork").innerHTML = bar(2018, 2020.8, "Tehran", true) + bar(2025, 2026.92, "Postdoc", true);
  const fitLabels = () => document.querySelectorAll(".cbar").forEach(b => {
    b.classList.remove("out");
    const prev = b.previousElementSibling, room = b.offsetLeft - (prev ? prev.offsetLeft + prev.offsetWidth : 0);
    const w = b.firstChild.offsetWidth + 12; if (w > b.clientWidth && room > w + 8) b.classList.add("out");
  });
  const careerRO = new ResizeObserver(fitLabels); careerRO.observe($("#trackWork"));
  $("#caxis").innerHTML = [2013, 2016, 2019, 2022, 2025].map(y => `<span style="left:${pos(y)}">${y}</span>`).join("");
  fetch("assets/Zakeri_CV.pdf", { method: "HEAD" }).then(r => { if (r.ok) $("#cvBtn").hidden = false; }).catch(() => {});
}

/* ---------- Collaborations: node-link diagram ---------- */
if (page === "collaborations") {
  Promise.all([load("collaborations"), load("publications")]).then(([inst, pubs]) => {
    const joint = i => pubs.filter(p => i.match.some(m => p.authors.includes(m)));
    let sel = "oulu";
    const svg = $("#collabSvg"), home = inst.find(i => i.home);
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, m = 56;
      const X = i => m + i.x * (W - 2 * m), Y = i => 70 + i.y * (H - 120);
      let s = "";
      for (let k = 1; k < 6; k++) s += `<line x1="0" x2="${W}" y1="${H * k / 6}" y2="${H * k / 6}" stroke="#9FB3C8" stroke-opacity=".08"/><line y1="0" y2="${H}" x1="${W * k / 6}" x2="${W * k / 6}" stroke="#9FB3C8" stroke-opacity=".08"/>`;
      inst.filter(i => !i.home).forEach(i => {
        const x1 = X(home), y1 = Y(home), x2 = X(i), y2 = Y(i);
        s += `<path class="arc${sel === i.id ? " on" : ""}" d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 60} ${x2} ${y2}"/>`;
      });
      inst.forEach(i => {
        const r = i.home ? 14 : 8 + Math.sqrt(joint(i).length) * 2.2, left = i.x > 0.8, x = X(i), y = Y(i);
        s += `<g class="node${i.home ? " home" : ""}${sel === i.id ? " on" : ""}" data-id="${esc(i.id)}" tabindex="0" role="button" aria-label="${esc(i.name)}" aria-pressed="${sel === i.id}">
          <circle class="c" cx="${x}" cy="${y}" r="${r.toFixed(1)}"/>
          <text x="${left ? x - r - 8 : x + r + 8}" y="${y + 5}" text-anchor="${left ? "end" : "start"}">${esc(i.short)}</text></g>`;
      });
      svg.innerHTML = s;
    };
    const panel = () => {
      const i = inst.find(x => x.id === sel), js = joint(i);
      $("#panel").innerHTML = `<div class="place">${esc(i.place)}</div><h2>${esc(i.name)}</h2><div class="ppl">${esc(i.people)}</div><p class="muted" style="margin:0">${esc(i.theme)}</p>
        ${js.length ? `<p style="margin:14px 0 0;font-weight:600">${js.length} ${js.length === 1 ? "paper" : "papers"} ${i.home ? "with Oulu colleagues" : "together"}</p><ul>${js.slice(0, 5).map(p => `<li><a href="publications.html#${domId(p.id)}">${esc(p.id)}</a> ${esc(p.title)}</li>`).join("")}</ul>${js.length > 5 ? `<p style="margin:6px 0 0;font-size:14.5px"><a href="publications.html">and ${js.length - 5} more →</a></p>` : ""}`
        : `<p style="margin:14px 0 0" class="muted">Ongoing work; no joint papers yet.</p>`}`;
      $("#instList").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === sel));
    };
    const pick = id => { sel = id; draw(); panel(); };
    $("#instList").innerHTML = inst.map(i => `<button class="card inst" type="button" data-id="${esc(i.id)}"><b>${esc(i.name)}</b><span>${esc(i.place)} · ${i.home ? "home institution" : (n => n ? `${n} joint ${n === 1 ? "paper" : "papers"}` : "ongoing work")(joint(i).length)}</span></button>`).join("");
    $("#instList").addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(b.dataset.id); });
    svg.addEventListener("click", e => { const g = e.target.closest(".node"); if (g) pick(g.dataset.id); });
    svg.addEventListener("keydown", e => { const g = e.target.closest(".node"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.id); svg.querySelector(`[data-id="${g.dataset.id}"]`)?.focus(); } });
    const collabRO = new ResizeObserver(draw); collabRO.observe(svg);
    pick(sel);
  }).catch(() => fail($("#panel"), "collaborations"));
}

/* ---------- Home picture: steerable 16-element ULA pattern ---------- */
function beam() {
  const cv = $("#beamCanvas"), slider = $("#steer");
  if (!cv) return;
  const ctx = cv.getContext("2d"), N = 16, D = 0.5, FLOOR = -40;
  let th0 = 0, userAt = 0, t0 = performance.now(), visible = true;
  const af = (th) => {
    const u = Math.sin(th) - Math.sin(th0 * Math.PI / 180), x = Math.PI * D * u;
    const v = Math.abs(Math.sin(x)) < 1e-9 ? 1 : Math.abs(Math.sin(N * x) / (N * Math.sin(x)));
    return Math.max(20 * Math.log10(v + 1e-12), FLOOR);
  };
  function draw() {
    const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const ox = W / 2, oy = H - 22, R = Math.max(60, Math.min(H - 46, W / 2 - 44));
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(159,179,200,.2)"; ctx.fillStyle = "#9FB3C8"; ctx.font = "12px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
    [0, -10, -20, -30].forEach(db => { ctx.beginPath(); ctx.arc(ox, oy, R * (db - FLOOR) / -FLOOR, Math.PI, 2 * Math.PI); ctx.stroke(); });
    [-60, -30, 0, 30, 60].forEach(a => {
      const r = a * Math.PI / 180; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + R * Math.sin(r), oy - R * Math.cos(r)); ctx.stroke();
      ctx.fillText(`${a}°`, ox + (R + 18) * Math.sin(r), oy - (R + 10) * Math.cos(r) + 4);
    });
    ctx.beginPath();
    for (let d = -90; d <= 90; d += 0.25) {
      const r = d * Math.PI / 180, rr = R * (af(r) - FLOOR) / -FLOOR, x = ox + rr * Math.sin(r), y = oy - rr * Math.cos(r);
      d === -90 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = "rgba(45,212,191,.22)"; ctx.fill(); ctx.strokeStyle = "#2DD4BF"; ctx.lineWidth = 2; ctx.stroke();
    const s = th0 * Math.PI / 180;
    ctx.setLineDash([5, 5]); ctx.strokeStyle = "#5EEAD4"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + R * Math.sin(s), oy - R * Math.cos(s)); ctx.stroke(); ctx.setLineDash([]);
    const gap = Math.min(12, R / 9); ctx.fillStyle = "#E6EEF7";
    for (let k = 0; k < N; k++) ctx.fillRect(ox + (k - (N - 1) / 2) * gap - 3, oy - 3, 6, 6);
  }
  const setAngle = a => {
    th0 = Math.max(-60, Math.min(60, a));
    slider.value = Math.round(th0);
    $("#ang").textContent = `${Math.round(th0)}°`;
    $("#bw").textContent = `${(0.886 / (N * D * Math.cos(th0 * Math.PI / 180)) * 180 / Math.PI).toFixed(1)}°`;
    draw();
  };
  cv.addEventListener("pointermove", e => {
    const b = cv.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = b.height - 22 - (e.clientY - b.top);
    if (dy > 4) { userAt = performance.now(); setAngle(Math.atan2(dx, dy) * 180 / Math.PI); }
  });
  slider.addEventListener("input", () => { userAt = performance.now(); setAngle(+slider.value); });
  const beamRO = new ResizeObserver(draw); beamRO.observe(cv);
  const beamIO = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); beamIO.observe(cv);
  const tick = now => {
    if (!reduced && visible && now - userAt > 4000) setAngle(38 * Math.sin((now - t0) / 2600));
    requestAnimationFrame(tick);
  };
  setAngle(20);
  if (!reduced) requestAnimationFrame(tick);
}
}
