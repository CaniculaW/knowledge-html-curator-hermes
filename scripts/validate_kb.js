#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const root = path.resolve(process.argv[2] || process.cwd());
const errors = [];

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function exists(file) {
  return fs.existsSync(file);
}

function idsIn(html) {
  return new Set([...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
}

function refsIn(html) {
  return [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
}

function isIndexExcluded(html) {
  return (
    /<meta\s+name=["']kb-index["']\s+content=["']excluded["']\s*\/?>/i.test(html) ||
    /<meta\s+content=["']excluded["']\s+name=["']kb-index["']\s*\/?>/i.test(html) ||
    /data-kb-index=["']excluded["']/i.test(html)
  );
}

const knowledgeDir = path.join(root, "knowledge");
const files = [path.join(root, "index.html")];

if (exists(knowledgeDir)) {
  for (const name of fs.readdirSync(knowledgeDir)) {
    if (name.endsWith(".html")) files.push(path.join(knowledgeDir, name));
  }
}

for (const file of files) {
  if (!exists(file)) {
    errors.push(`missing file: ${path.relative(root, file)}`);
    continue;
  }

  const html = read(file);
  const localIds = idsIn(html);

  for (const ref of refsIn(html)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;

    if (ref.startsWith("#")) {
      if (!localIds.has(ref.slice(1))) {
        errors.push(`${path.relative(root, file)}: missing anchor ${ref}`);
      }
      continue;
    }

    const [target, hash] = ref.split("#");
    if (!target) continue;

    const resolved = path.resolve(path.dirname(file), target);
    if (!exists(resolved)) {
      errors.push(`${path.relative(root, file)}: missing local target ${ref}`);
      continue;
    }

    if (hash && resolved.endsWith(".html")) {
      const targetIds = idsIn(read(resolved));
      if (!targetIds.has(hash)) {
        errors.push(`${path.relative(root, file)}: missing target anchor ${ref}`);
      }
    }
  }
}

const dataFile = path.join(root, "assets", "knowledge-data.js");
if (exists(dataFile)) {
  const data = read(dataFile);
  const ids = [...data.matchAll(/id:\s*"([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  for (const id of new Set(duplicates)) {
    errors.push(`assets/knowledge-data.js: duplicate id ${id}`);
  }

  const indexedHrefs = [];
  for (const match of data.matchAll(/href:\s*"([^"]+)"/g)) {
    const href = match[1];
    indexedHrefs.push(href);
    const [target] = href.split("#");
    if (target && !exists(path.join(root, target))) {
      errors.push(`assets/knowledge-data.js: missing href ${href}`);
    }
  }

  const hrefCounts = new Map();
  for (const href of indexedHrefs) {
    const [target] = href.split("#");
    if (!target || !target.startsWith("knowledge/") || !target.endsWith(".html")) continue;
    hrefCounts.set(target, (hrefCounts.get(target) || 0) + 1);
  }

  if (exists(knowledgeDir)) {
    for (const name of fs.readdirSync(knowledgeDir)) {
      if (!name.endsWith(".html")) continue;
      const href = `knowledge/${name}`;
      const html = read(path.join(knowledgeDir, name));
      if (isIndexExcluded(html)) continue;
      const count = hrefCounts.get(href) || 0;
      if (count === 0) {
        errors.push(`knowledge/${name}: not indexed in assets/knowledge-data.js`);
      } else if (count > 1) {
        errors.push(`assets/knowledge-data.js: duplicate href ${href}`);
      }
    }
  }
} else {
  errors.push("missing file: assets/knowledge-data.js");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("knowledge base links ok");
