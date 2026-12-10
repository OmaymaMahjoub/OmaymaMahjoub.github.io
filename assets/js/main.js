// ---------- theme ----------
(function () {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));
})();

function setThemeIcon() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  btn.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  btn.title = dark ? "Switch to light mode" : "Switch to dark mode";
}

// ---------- shared navbar / footer ----------
const PAGES = [
  { href: "index.html", label: "about" },
  { href: "publications.html", label: "publications" },
  { href: "repositories.html", label: "repositories" },
  { href: "cv.html", label: "cv" },
];

function renderChrome() {
  const current = location.pathname.split("/").pop() || "index.html";
  const nav = document.getElementById("navbar");
  if (nav) {
    nav.innerHTML = `
      <div class="inner">
        <a class="brand" href="index.html"><b>Omayma</b> Mahjoub</a>
        <div style="display:flex;align-items:center;gap:0.8rem;position:static">
          <ul class="nav-links" id="nav-links">
            ${PAGES.map(p => `<li><a href="${p.href}" class="${p.href === current ? "active" : ""}">${p.label}</a></li>`).join("")}
          </ul>
          <button class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode"></button>
          <button class="nav-burger" id="nav-burger" aria-label="Toggle navigation"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>`;
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      setThemeIcon();
    });
    document.getElementById("nav-burger").addEventListener("click", () =>
      document.getElementById("nav-links").classList.toggle("open"));
    setThemeIcon();
  }
  const footer = document.getElementById("footer");
  if (footer) footer.innerHTML = `© Copyright ${new Date().getFullYear()} Omayma Mahjoub.`;
}

// ---------- news ----------
function renderNews(el, limit) {
  const items = limit ? NEWS.slice(0, limit) : NEWS;
  el.innerHTML = `<table>${items.map(n =>
    `<tr><td class="date">${n.date}</td><td>${n.text}${n.img ? `<a class="news-img" href="${n.img}" target="_blank"><img src="${n.img}" alt="" loading="lazy"></a>` : ""}</td></tr>`).join("")}</table>`;
}

// ---------- publications ----------
function formatAuthors(a) {
  return a.replace(/Mahjoub, O\.(\*?)/g, "<em>Mahjoub, O.$1</em>");
}

function toBibtex(p) {
  const type = p.badge === "Tech Report" ? "techreport" : "inproceedings";
  const field = type === "techreport" ? "institution" : "booktitle";
  const authors = p.authors.replace(/\*/g, "").replace(/, et al\./, ", others")
    .split(/(?<=\.),\s/).join(" and ");
  return `@${type}{${p.key},
  title     = {${p.title}},
  author    = {${authors}},
  ${field.padEnd(9)} = {${type === "techreport" ? "InstaDeep" : p.venue}},
  year      = {${p.year}}${p.links.arXiv ? `,\n  url       = {${p.links.arXiv}}` : ""}
}`;
}

function pubItem(p) {
  const links = Object.entries(p.links)
    .map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join("");
  return `
    <li>
      <div class="pub-badge">
        <abbr class="${p.workshop ? "ws" : ""}">${p.badge}</abbr>
        <a class="pub-thumb" href="${Object.values(p.links)[0] || "#"}" target="_blank" rel="noopener"><img src="assets/img/publication_preview/${p.key}.png" alt="" loading="lazy" onerror="this.parentElement.remove()"></a>
      </div>
      <div class="pub-body">
        <div class="pub-title">${Object.values(p.links)[0] ? `<a href="${Object.values(p.links)[0]}" target="_blank" rel="noopener">${p.title}</a>` : p.title}</div>
        <div class="pub-authors">${formatAuthors(p.authors)}</div>
        <div class="pub-venue">In ${p.venue}, ${p.year}${p.award ? ` · <span class="award">${p.award}</span>` : ""}</div>
        ${p.note ? `<div class="pub-venue">${p.note}</div>` : ""}
        <div class="pub-links">
          <button type="button" data-bib="${p.key}">Bib</button>${links}
        </div>
        <pre class="pub-bibtex" id="bib-${p.key}">${toBibtex(p)}</pre>
      </div>
    </li>`;
}

function renderPubs(el, list, groupByYear) {
  if (!groupByYear) {
    el.innerHTML = `<ol class="bibliography">${list.map(pubItem).join("")}</ol>`;
  } else {
    const years = [...new Set(list.map(p => p.year))].sort((a, b) => b - a);
    el.innerHTML = years.map(y =>
      `<h2 class="year">${y}</h2><ol class="bibliography">${list.filter(p => p.year === y).map(pubItem).join("")}</ol>`
    ).join("");
  }
  el.querySelectorAll("button[data-bib]").forEach(btn =>
    btn.addEventListener("click", () => {
      document.getElementById("bib-" + btn.dataset.bib).classList.toggle("show");
      btn.classList.toggle("open");
    }));
}

document.addEventListener("DOMContentLoaded", () => {
  renderChrome();
  const news = document.getElementById("news");
  if (news) renderNews(news, Number(news.dataset.limit) || 0);
  const selected = document.getElementById("selected-pubs");
  if (selected) renderPubs(selected, PUBLICATIONS.filter(p => p.selected), false);
  const conf = document.getElementById("conf-pubs");
  if (conf) renderPubs(conf, PUBLICATIONS.filter(p => !p.workshop), true);
  const ws = document.getElementById("ws-pubs");
  if (ws) renderPubs(ws, PUBLICATIONS.filter(p => p.workshop), true);
});
