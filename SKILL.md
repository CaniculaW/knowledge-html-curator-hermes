---
name: knowledge-html-curator-hermes
description: Create, merge, and maintain a local Chinese HTML knowledge base for Hermes Agent. Use when the user asks to summarize URLs, PDFs, images, screenshots, pasted notes, or documents into a styled local knowledge page, update the searchable index, merge related knowledge, or optimize AI/agent/tool-stack knowledge into reusable working notes.
metadata:
  hermes:
    config:
      - key: knowledge_html_curator.default_root
        description: Default local HTML knowledge base root directory. Leave empty to ask the user each time or require an explicit path.
        default: ""
        prompt: Knowledge base root directory
---

# Knowledge HTML Curator for Hermes

## Quick Start For Humans

Install this folder as a Hermes skill by copying it to one of these locations:

- `~/.hermes/skills/knowledge-html-curator-hermes`
- Any directory listed in `skills.external_dirs` in `~/.hermes/config.yaml`

Then reload skills in Hermes:

```text
/reload-skills
```

Invoke it with a source and a knowledge base path:

```text
/knowledge-html-curator-hermes Summarize this PDF into my knowledge base. Knowledge root: /path/to/knowledge-base. Source: /path/to/file.pdf
```

If a platform does not support hyphens in slash commands, use underscores:

```text
/knowledge_html_curator_hermes Summarize this URL and update the index. Knowledge root: C:\Users\Alice\Documents\KnowledgeBase. Source: https://example.com/article
```

## Target Knowledge Base Resolution

Never assume the user is on macOS and never require a hardcoded path.

Resolve the target knowledge base root in this order:

1. Explicit path in the user's message, such as `Knowledge root: ...`, `知识库路径：...`, or `保存到：...`.
2. Hermes-injected skill config value `knowledge_html_curator.default_root`, if provided. In `config.yaml`, this is stored at `skills.config.knowledge_html_curator.default_root`.
3. Current working directory, but only if it already looks like a knowledge base.
4. If no valid target is found, ask the user for a folder path and offer to initialize one.

Cross-platform path examples:

- macOS/Linux: `/Users/alice/Documents/personKnowledge`
- macOS/Linux: `~/Documents/knowledge-base`
- Windows: `C:\Users\Alice\Documents\KnowledgeBase`
- WSL: `/mnt/c/Users/Alice/Documents/KnowledgeBase`

Expected knowledge base structure:

- `index.html` - knowledge portal
- `assets/knowledge-data.js` - searchable index metadata
- `assets/app.js` - rendering, search, filters
- `assets/styles.css` - shared visual style
- `knowledge/*.html` - individual knowledge pages

If the target folder does not exist, ask before creating it. If it exists but lacks the expected files, offer to initialize a minimal static HTML knowledge base using the page/index schema in this skill.

## Output Path Safety

The skill directory is read-only source material. Never write generated knowledge pages, source summaries, or index data into this skill's `assets/`, `references/`, `scripts/`, or root folder.

Before creating a new page, resolve the final paths:

```text
node <skill-dir>/scripts/resolve_kb_paths.js "<knowledge-root>" "<page-slug>" --skill-dir "<skill-dir>"
```

The generated page path must be:

```text
<knowledge-root>/knowledge/<page-slug>.html
```

The index path must be:

```text
<knowledge-root>/assets/knowledge-data.js
```

If `resolve_kb_paths.js` reports that the knowledge root is inside the skill directory, stop and ask the user for the correct knowledge root. Do not use `assets/page-template.html` as an output destination; it is only a template.

## First-Run Setup Behavior

When a user has no knowledge base yet, help them create one instead of failing.

1. Ask for a target folder if none was provided.
2. Confirm before creating files in a new or non-empty folder.
3. Initialize with:

```text
node <skill-dir>/scripts/init_kb.js "<knowledge-root>"
```

Optional title:

```text
node <skill-dir>/scripts/init_kb.js "<knowledge-root>" --title "我的知识库"
```

The script is cross-platform and accepts macOS/Linux, Windows, and WSL-style paths. If Node.js is unavailable, create the same structure manually using `references/index-schema.md` and `assets/page-template.html`.

## Example Prompts

```text
/knowledge-html-curator-hermes 总结这个 PDF，并加入我的知识库。知识库路径：D:\Knowledge\personKnowledge。文件：D:\Downloads\report.pdf
```

```text
/knowledge-html-curator-hermes 总结这张截图里的知识点，判断是否合并到已有页面。Knowledge root: ~/Documents/knowledge-base. Image: ~/Downloads/screenshot.png
```

```text
/knowledge-html-curator-hermes 把下面这段笔记整理成知识页，并更新索引。Knowledge root: /mnt/c/Users/Alice/Documents/KnowledgeBase
<粘贴内容>
```

```text
/knowledge-html-curator-hermes 初始化一个新的 HTML 知识库。Knowledge root: C:\Users\Alice\Documents\KnowledgeBase
```

## Workflow

1. Resolve or set the knowledge base root.
   - Prefer an explicit user-provided path.
   - Use `knowledge_html_curator.default_root` if Hermes injected it and it is not empty. The persistent config path is `skills.config.knowledge_html_curator.default_root`.
   - If missing, ask for a folder path before writing files.
   - Reject roots that point inside this skill directory, including its `assets/` folder.
   - If the user asks to initialize a new knowledge base, run `scripts/init_kb.js` from this skill or create equivalent starter files manually.

2. Inspect the knowledge base.
   - List files first.
   - Read `assets/knowledge-data.js`, `index.html`, and similar `knowledge/*.html` pages.
   - Identify existing categories, page style, naming patterns, and likely merge targets.

3. Extract source content.
   - Pasted notes: summarize directly.
   - URLs: fetch title, author, publish date, description, headings, and body when possible.
   - PDFs: use structured PDF text extraction; if text extraction fails, render/OCR or state the limitation.
   - Images/screenshots: read visible text and treat the image path as the source.
   - PPT/PPTX: extract slide XML text with a structured reader, not plain text.

4. Decide merge vs. new page.
   - Merge when the new source strengthens the same framework, stage model, operating process, tool stack, or solution family.
   - Create a new page when it introduces a distinct domain, audience, learning path, operating model, or category.
   - When merging, update the existing page and index instead of creating duplicate cards.

5. Write a working-note HTML page.
   - First run `scripts/resolve_kb_paths.js` to confirm the output path is under `<knowledge-root>/knowledge/`.
   - Write generated pages only to `<knowledge-root>/knowledge/<slug>.html`.
   - Treat all files inside the skill directory as read-only templates/references.
   - Use Chinese by default.
   - Follow the local page style: hero, summary panel, sticky TOC, sections, cards, sources.
   - Keep it practical: positioning, framework, path, use cases, risks, checklist, source notes.
   - Do not copy long source passages. Summarize and preserve attribution.
   - For AI-related content, read `references/ai-knowledge-rules.md`.

6. Update the index.
   - Add or update one item in `assets/knowledge-data.js`.
   - Keep `id`, `title`, `category`, `stage`, `updated`, `href`, `description`, and `tags` consistent.
   - Update static count/category text in `index.html` when present.
   - If a new `knowledge/*.html` page was created, its `href` must appear in `assets/knowledge-data.js` before the task is considered complete.
   - If a page is intentionally kept out of the index, add `<meta name="kb-index" content="excluded" />` in its `<head>`, add a clear note in the final response, and explain why.

7. Validate.
   - Run `node --check assets/app.js`.
   - Run `node --check assets/knowledge-data.js`.
   - Run `node scripts/validate_kb.js <knowledge-root>` from this skill when available.
   - Fix broken links, duplicate ids, unindexed knowledge pages, bad anchors, or invalid JS before finishing.
   - Do not claim completion if `validate_kb.js` reports a `knowledge/*.html not indexed` error.

## Output Standards

- Prefer a single high-signal page over many tiny pages.
- Mark inferred additions as inferred when they go beyond the source.
- Preserve source path/URL, author, publication date, and extraction caveats when known.
- Use lowercase hyphen-case filenames.
- Avoid unrelated redesigns or broad refactors.

## References

- Page layout and section pattern: `references/page-pattern.md`
- Index metadata schema: `references/index-schema.md`
- AI/agent/tool-stack writing rules: `references/ai-knowledge-rules.md`
- Reusable HTML skeleton: `assets/page-template.html`
- New knowledge base initializer: `scripts/init_kb.js`
- Output path resolver/guard: `scripts/resolve_kb_paths.js`
- Link/index validator: `scripts/validate_kb.js`
