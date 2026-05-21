#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function usage() {
  console.error('Usage: node init_kb.js "<knowledge-root>" [--title "知识库名称"]');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const args = process.argv.slice(2);
if (!args.length || args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(args.length ? 0 : 1);
}

const root = path.resolve(args[0]);
let title = "个人知识库";

for (let i = 1; i < args.length; i += 1) {
  if (args[i] === "--title") {
    title = args[i + 1] || title;
    i += 1;
  }
}

const assetsDir = path.join(root, "assets");
const knowledgeDir = path.join(root, "knowledge");

function writeIfMissing(file, content) {
  if (fs.existsSync(file)) return false;
  fs.writeFileSync(file, content, "utf8");
  return true;
}

fs.mkdirSync(assetsDir, { recursive: true });
fs.mkdirSync(knowledgeDir, { recursive: true });

const safeTitle = escapeHtml(title);
const created = [];

if (
  writeIfMissing(
    path.join(root, "index.html"),
    `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeTitle}</title>
    <link rel="stylesheet" href="assets/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <nav class="nav" aria-label="主导航">
        <a class="brand" href="index.html" aria-label="返回首页">
          <span class="brand-mark">KB</span>
          <span>${safeTitle}</span>
        </a>
        <div class="nav-links">
          <a href="#knowledge">知识索引</a>
          <a href="#system">管理结构</a>
        </div>
      </nav>
    </header>

    <main>
      <section class="hero">
        <div class="hero-grid">
          <div>
            <h1>沉淀可复用的知识。</h1>
            <p>这里用于持续收纳文章、PDF、截图、笔记和复盘材料。每个知识点独立成页，首页负责检索、分类和链接索引。</p>
          </div>
          <aside class="hero-panel" aria-label="当前知识库状态">
            <strong>当前收录</strong>
            <p><span data-count>0</span> 个知识点。</p>
          </aside>
        </div>
      </section>

      <div class="shell">
        <aside class="toc" aria-label="页面目录">
          <p class="toc-title">目录</p>
          <a href="#knowledge">知识索引</a>
          <a href="#system">管理结构</a>
        </aside>

        <div class="content">
          <section class="section" id="knowledge">
            <p class="section-label">Knowledge Index</p>
            <h2>知识索引</h2>
            <div class="toolbar">
              <input class="search" type="search" placeholder="搜索标题、标签、阶段或关键词" aria-label="搜索知识点" data-search />
              <div class="filter-group" aria-label="分类筛选" data-filter-group></div>
            </div>
            <div class="cards-grid" data-knowledge-list></div>
            <div class="empty-state" data-empty>未找到匹配的知识点。</div>
          </section>

          <section class="section" id="system">
            <p class="section-label">Structure</p>
            <h2>管理结构</h2>
            <div class="summary-row">
              <article class="summary-card">
                <strong>首页索引</strong>
                <p><code>index.html</code> 负责检索、分类、标签与入口导航。</p>
              </article>
              <article class="summary-card">
                <strong>知识详情</strong>
                <p><code>knowledge/</code> 存放每个知识点的独立 HTML 页面。</p>
              </article>
              <article class="summary-card">
                <strong>内容数据</strong>
                <p><code>assets/knowledge-data.js</code> 维护首页卡片数据。</p>
              </article>
            </div>
          </section>
        </div>
      </div>
    </main>

    <footer class="site-footer">
      <div class="site-footer-inner">${safeTitle} · 本地静态 HTML 知识库</div>
    </footer>

    <script src="assets/knowledge-data.js"></script>
    <script src="assets/app.js"></script>
  </body>
</html>
`
  )
) {
  created.push("index.html");
}

if (
  writeIfMissing(
    path.join(assetsDir, "knowledge-data.js"),
    `window.KNOWLEDGE_ITEMS = [];
`
  )
) {
  created.push("assets/knowledge-data.js");
}

if (
  writeIfMissing(
    path.join(assetsDir, "app.js"),
    `const items = window.KNOWLEDGE_ITEMS || [];
const list = document.querySelector("[data-knowledge-list]");
const search = document.querySelector("[data-search]");
const filterGroup = document.querySelector("[data-filter-group]");
const empty = document.querySelector("[data-empty]");
const count = document.querySelector("[data-count]");

if (count) count.textContent = String(items.length);

const categories = ["全部", ...Array.from(new Set(items.map((item) => item.category).filter(Boolean)))];
let activeCategory = "全部";

function matches(item, query) {
  if (!query) return true;
  const haystack = [
    item.title,
    item.category,
    item.stage,
    item.description,
    ...(item.tags || []),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function renderFilters() {
  if (!filterGroup) return;
  filterGroup.innerHTML = categories
    .map((category) => \`<button class="filter-button\${category === activeCategory ? " active" : ""}" type="button" data-category="\${category}">\${category}</button>\`)
    .join("");
}

function render() {
  if (!list) return;
  const query = search ? search.value.trim() : "";
  const visible = items.filter((item) => {
    const categoryOk = activeCategory === "全部" || item.category === activeCategory;
    return categoryOk && matches(item, query);
  });

  list.innerHTML = visible
    .map((item) => \`
      <article class="knowledge-card">
        <div class="card-meta">
          <span class="tag accent">\${item.category || "未分类"}</span>
          <span class="tag">\${item.stage || "知识点"}</span>
        </div>
        <h3><a class="card-title" href="\${item.href}">\${item.title}</a></h3>
        <p class="card-desc">\${item.description || ""}</p>
        <div class="tag-row">\${(item.tags || []).map((tag) => \`<span class="tag">\${tag}</span>\`).join("")}</div>
        <p class="updated">更新：\${item.updated || ""}</p>
      </article>
    \`)
    .join("");

  if (empty) empty.style.display = visible.length ? "none" : "block";
}

filterGroup?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters();
  render();
});

search?.addEventListener("input", render);

renderFilters();
render();
`
  )
) {
  created.push("assets/app.js");
}

if (
  writeIfMissing(
    path.join(assetsDir, "styles.css"),
    `:root {
  color-scheme: light;
  --bg: #f7f8fb;
  --surface: #ffffff;
  --surface-soft: #eef3f8;
  --ink: #17202a;
  --muted: #66758a;
  --line: #dbe3ed;
  --accent: #176b87;
  --accent-strong: #0f4c5c;
  --accent-soft: #dff1f4;
  --shadow: 0 18px 48px rgba(23, 32, 42, 0.09);
  --radius: 8px;
  --max: 1180px;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", Arial, sans-serif;
  line-height: 1.65;
}
a { color: inherit; text-decoration: none; }
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid rgba(219, 227, 237, 0.82);
  background: rgba(247, 248, 251, 0.92);
  backdrop-filter: blur(18px);
}
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  max-width: var(--max);
  margin: 0 auto;
  padding: 16px 24px;
}
.brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 760; }
.brand-mark {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
  font-weight: 760;
}
.nav-links { display: flex; align-items: center; gap: 18px; color: var(--muted); font-size: 14px; }
.hero { max-width: var(--max); margin: 0 auto; padding: 64px 24px 34px; }
.hero-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr); gap: 36px; align-items: end; }
.hero h1 { max-width: 820px; margin: 0; font-size: clamp(34px, 5vw, 68px); line-height: 1.05; }
.hero p { max-width: 760px; margin: 20px 0 0; color: var(--muted); font-size: 18px; }
.hero-panel, .toc, .section, .knowledge-card, .summary-card, .logic-card {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.hero-panel { box-shadow: var(--shadow); padding: 22px; }
.hero-panel strong { display: block; margin-bottom: 8px; }
.hero-panel p { margin: 0; font-size: 14px; }
.shell { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 28px; max-width: var(--max); margin: 0 auto; padding: 24px 24px 72px; }
.toc { position: sticky; top: 82px; align-self: start; padding: 16px; }
.toc-title, .section-label { margin: 0 0 12px; color: var(--muted); font-size: 12px; font-weight: 760; letter-spacing: 0.08em; text-transform: uppercase; }
.toc a { display: block; padding: 8px 0; border-top: 1px solid var(--line); color: var(--muted); font-size: 14px; }
.toc a:first-of-type { border-top: 0; }
.content { min-width: 0; }
.section { margin-bottom: 20px; padding: 28px; }
.section h2 { margin: 0 0 14px; font-size: 25px; line-height: 1.25; }
.cards-grid, .logic-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
.summary-row { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.knowledge-card, .summary-card, .logic-card { padding: 16px; }
.card-meta, .tag-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.tag { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; color: var(--muted); font-size: 12px; }
.tag.accent { background: var(--accent-soft); color: var(--accent-strong); border-color: transparent; }
.card-title:hover, .nav-links a:hover, .toc a:hover { color: var(--accent); }
.card-desc, .summary-card p, .logic-card p, .updated, .muted { color: var(--muted); }
.toolbar { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.search { flex: 1 1 260px; min-height: 42px; border: 1px solid var(--line); border-radius: var(--radius); padding: 0 12px; font: inherit; }
.filter-group { display: flex; flex-wrap: wrap; gap: 8px; }
.filter-button { border: 1px solid var(--line); border-radius: 999px; background: var(--surface); padding: 8px 12px; color: var(--muted); cursor: pointer; }
.filter-button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.empty-state { display: none; color: var(--muted); }
.site-footer { border-top: 1px solid var(--line); color: var(--muted); }
.site-footer-inner { max-width: var(--max); margin: 0 auto; padding: 22px 24px; }
@media (max-width: 820px) {
  .hero-grid, .shell { grid-template-columns: 1fr; }
  .toc { position: static; }
}
`
  )
) {
  created.push("assets/styles.css");
}

console.log(JSON.stringify({ root, created, skippedExisting: true }, null, 2));
