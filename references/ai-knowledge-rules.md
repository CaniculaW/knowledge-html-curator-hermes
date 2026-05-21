# AI Knowledge Rules

Use these rules when curating AI, LLM, Agent, Skill, MCP, automation, AI IDE, or AI transformation knowledge.

## Separate Stable Concepts From Fast-Changing Tools

Stable concepts:

- Compute infrastructure
- Foundation models
- Context and memory
- Prompting
- Tools and function calling
- Skills/SOPs
- MCP or connector protocols
- Agent planning and execution
- Evaluation and governance
- Product/application surfaces

Fast-changing examples:

- Specific model names and rankings
- AI IDE names
- Agent platforms
- Vendor features and pricing

Capture fast-changing examples as examples, not as permanent conclusions.

## Preferred AI Full-Stack Map

1. Compute: local GPU, workstation, cloud GPU, inference infrastructure
2. Model: open/closed/fine-tuned LLMs and multimodal models
3. Context: prompts, memory, RAG, files, business data
4. Protocol/Connectors: MCP, API, database, CRM, file system, browser
5. Tools/Skills: code execution, retrieval, data processing, workflow SOPs
6. Agent: task planning, tool use, iteration, multi-agent collaboration
7. App: chat, AI IDE, office, domain workflow, automation
8. Governance: permissions, audit, evals, monitoring, cost, compliance

## Optimization Guidance

- Do not stop at summary. Add learning path, use cases, risks, and implementation checklist.
- For enterprise AI, add data readiness, permission design, evaluation, audit, and rollback.
- For AI coding, add requirement clarity, context management, tests, review, and deployment safety.
- For Agent content, explain what the Agent can decide, what it can execute, and what still needs human approval.
- For MCP/tool access, emphasize least privilege, logs, and reversible actions.

## Recommended Practical Sections

- "概念分工": what each layer does
- "落地路径": from prompt to skill to tool access to agent workflow
- "选型维度": cost, latency, context length, privacy, ecosystem, integration, eval quality
- "企业检查清单": data, workflow, risk, value
- "风险提醒": hallucination, permission, data leakage, silent failure, vendor churn
