# Index Schema

The searchable index lives in:

`assets/knowledge-data.js`

Use this object shape:

```js
{
  id: "lowercase-hyphen-id",
  title: "中文标题",
  category: "分类",
  stage: "阶段或类型",
  updated: "YYYY-MM-DD",
  href: "knowledge/page-name.html",
  description: "一句话说明知识价值。",
  tags: ["标签一", "标签二", "标签三"],
}
```

## Rules

- `id` must be unique and match the page topic.
- `href` must point to an existing local HTML page.
- `updated` should be the current date when the page/index was changed.
- Keep category vocabulary stable. Prefer existing categories unless a new one is clearly needed.
- If a source is merged into an existing page, update that existing item's `updated`, `description`, or `tags` instead of adding a duplicate item.
- If `index.html` has a static count or category sentence, update it after changing the index.
- Every `knowledge/*.html` page should have exactly one corresponding `href` entry in `assets/knowledge-data.js`, unless the page is deliberately archived or excluded.
- For an excluded page, add `<meta name="kb-index" content="excluded" />` in the page `<head>` and explain the exception in the final response.
- Creating a page without adding/updating its index item is an incomplete task.

## Target Folder Setup

The skill should not assume a fixed operating system or path. Resolve the knowledge root from:

1. Explicit user path.
2. Hermes-injected `knowledge_html_curator.default_root` skill config. In `config.yaml`, this is stored at `skills.config.knowledge_html_curator.default_root`.
3. Current working directory only when it already contains the expected structure.

If no root is available, ask the user for a folder path. Examples:

- macOS/Linux: `~/Documents/knowledge-base`
- Windows: `C:\Users\Alice\Documents\KnowledgeBase`
- WSL: `/mnt/c/Users/Alice/Documents/KnowledgeBase`

For a new knowledge base, create:

```text
knowledge-base/
├── index.html
├── assets/
│   ├── app.js
│   ├── styles.css
│   └── knowledge-data.js
└── knowledge/
```

Preferred initializer:

```text
node <skill-dir>/scripts/init_kb.js "<knowledge-root>" --title "个人知识库"
```

The initializer must not overwrite existing files unless the user explicitly asks for replacement. It creates missing directories and starter files only.

## Output Path Safety

Generated knowledge pages must be written to:

```text
<knowledge-root>/knowledge/<slug>.html
```

Index data must be updated at:

```text
<knowledge-root>/assets/knowledge-data.js
```

Never write generated pages into the skill directory, including:

- `<skill-dir>/assets/`
- `<skill-dir>/references/`
- `<skill-dir>/scripts/`

Use the path resolver before writing:

```text
node <skill-dir>/scripts/resolve_kb_paths.js "<knowledge-root>" "<slug>" --skill-dir "<skill-dir>"
```
