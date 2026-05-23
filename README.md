# Knowledge HTML Curator for Hermes

A Hermes Agent skill for turning URLs, PDFs, images, screenshots, pasted notes, and documents into a local static HTML knowledge base.

The skill can:

- summarize and structure source material into reusable Chinese knowledge pages
- decide whether to merge into an existing page or create a new page
- update `assets/knowledge-data.js` so the page appears in the index
- initialize a new static HTML knowledge base on macOS, Linux, Windows, or WSL
- validate links, duplicate ids, and unindexed `knowledge/*.html` pages

## Install

Copy this folder into Hermes:

```bash
mkdir -p ~/.hermes/skills
cp -R knowledge-html-curator-hermes ~/.hermes/skills/
```

Or add its parent folder to `~/.hermes/config.yaml`:

```yaml
skills:
  external_dirs:
    - "/path/to/skills-folder"
```

Then reload skills in Hermes:

```text
/reload-skills
```

## Use

Always provide a source and either a knowledge base path or a configured default root.

```text
/knowledge-html-curator-hermes Summarize this PDF into my knowledge base. Knowledge root: /path/to/knowledge-base. Source: /path/to/file.pdf
```

On platforms that do not support hyphens in slash commands, use underscores:

```text
/knowledge_html_curator_hermes Summarize this URL and update the index. Knowledge root: C:\Users\Alice\Documents\KnowledgeBase. Source: https://example.com/article
```

## Configure Default Knowledge Root

Recommended command:

```bash
hermes config set skills.config.knowledge_html_curator.default_root /path/to/knowledge-base
```

In `~/.hermes/config.yaml`, Hermes stores skill settings under `skills.config`:

```yaml
skills:
  config:
    knowledge_html_curator:
      default_root: "/path/to/knowledge-base"
```

Windows example:

```powershell
hermes config set skills.config.knowledge_html_curator.default_root "C:\Users\Alice\Documents\KnowledgeBase"
```

```yaml
skills:
  config:
    knowledge_html_curator:
      default_root: "C:\\Users\\Alice\\Documents\\KnowledgeBase"
```

## Initialize A New Knowledge Base

The skill includes a cross-platform initializer:

```bash
node scripts/init_kb.js "/path/to/knowledge-base" --title "我的知识库"
```

It creates:

```text
knowledge-base/
├── index.html
├── assets/
│   ├── app.js
│   ├── styles.css
│   └── knowledge-data.js
└── knowledge/
```

## Validate

```bash
node scripts/validate_kb.js "/path/to/knowledge-base"
```

The validator fails if:

- an indexed page is missing
- a `knowledge/*.html` page is not indexed
- duplicate ids or duplicate hrefs exist
- local links or anchors are broken

To intentionally exclude a page from the index, add this in the page `<head>`:

```html
<meta name="kb-index" content="excluded" />
```

## Avoid Writing Into The Skill Folder

Generated pages should never be saved into this repository's `assets/` folder. That folder contains only reusable skill assets.

Before writing a page, Hermes can resolve safe output paths with:

```bash
node scripts/resolve_kb_paths.js "/path/to/knowledge-base" "my-page-slug" --skill-dir "$(pwd)"
```

## Skill Files

- `SKILL.md` - Hermes skill instructions
- `references/page-pattern.md` - page structure and CSS class guidance
- `references/index-schema.md` - `knowledge-data.js` schema and index rules
- `references/ai-knowledge-rules.md` - AI/Agent/MCP/Skill knowledge curation rules
- `assets/page-template.html` - reusable page skeleton
- `scripts/init_kb.js` - knowledge base initializer
- `scripts/resolve_kb_paths.js` - output path resolver and guard
- `scripts/validate_kb.js` - knowledge base validator
