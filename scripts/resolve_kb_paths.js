#!/usr/bin/env node

const path = require("path");

function usage() {
  console.error('Usage: node resolve_kb_paths.js "<knowledge-root>" "<page-slug>" [--skill-dir "<skill-dir>"]');
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === "" || (!!rel && !rel.startsWith("..") && !path.isAbsolute(rel));
}

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const args = process.argv.slice(2);
if (args.length < 2 || args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(args.length >= 2 ? 0 : 1);
}

const root = path.resolve(args[0]);
const slug = slugify(args[1]);

let skillDir = "";
for (let i = 2; i < args.length; i += 1) {
  if (args[i] === "--skill-dir") {
    skillDir = path.resolve(args[i + 1] || "");
    i += 1;
  }
}

const errors = [];
if (!slug) {
  errors.push("page slug is empty after normalization");
}

if (skillDir && isInside(root, skillDir)) {
  errors.push(`knowledge root must not be inside the skill directory: ${root}`);
}

const pagePath = path.join(root, "knowledge", `${slug}.html`);
const indexPath = path.join(root, "assets", "knowledge-data.js");

if (!isInside(pagePath, root)) {
  errors.push(`resolved page path escaped knowledge root: ${pagePath}`);
}

if (skillDir && isInside(pagePath, skillDir)) {
  errors.push(`resolved page path points inside the skill directory: ${pagePath}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      knowledgeRoot: root,
      slug,
      pagePath,
      indexPath,
      knowledgeDir: path.join(root, "knowledge"),
      assetsDir: path.join(root, "assets"),
    },
    null,
    2
  )
);
