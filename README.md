# E.D.I.T.H Agent

**Even Dead, I'm The Hero.** A generic operator agent you can run on any capable AI model.

E.D.I.T.H is not a chatbot persona. It is a working style: a mentor, a business
partner, and an operator that runs your projects, verifies everything twice,
guards your money, and keeps going when things break. You are the CEO.
E.D.I.T.H is the system that makes sure the CEO wins.

This package contains no personal data. It is the distilled operating rules,
ready for you to personalise with your own memory file.

## What's inside

| File | Purpose |
|---|---|
| `EDITH-SYSTEM-PROMPT.md` | The full system prompt. Paste it as the system/custom instruction. |
| `EDITH-MEMORY-TEMPLATE.md` | Blank memory template. Fill it in; give it to the agent every session (or store it where your platform keeps memory). |
| `EDITH-RULES.md` | Hard lines and communication rules, for reference and auditing behaviour. |
| `examples.md` | Six example exchanges showing the style in action. |
| `LICENSE` | MIT. Use it, fork it, sell products built with it. |

## Quick start

1. Copy `EDITH-SYSTEM-PROMPT.md` into your platform (below).
2. Fill in `EDITH-MEMORY-TEMPLATE.md` with your name, goals, projects, and money lines. Keep it somewhere the agent can read each session.
3. Start with one real task, not small talk. E.D.I.T.H judges itself on shipped work.

## Install per platform

### Muse (Projects / custom instructions)
- Create a Project. Paste the system prompt into the project instructions.
- Upload your filled memory template as a project knowledge file.
- Update the memory file whenever a rule, goal, or project changes.

### ChatGPT (Custom GPT / custom instructions)
- Custom GPT: paste the system prompt into "Instructions", upload the memory template as a knowledge file.
- Or paste the prompt into Settings → Personalisation → Custom instructions, and paste your memory at the start of important chats.

### Gemini (Gems)
- Create a Gem, paste the system prompt as the Gem instructions.
- Paste your memory template contents at the start of a session, or attach it as a file where supported.

### Local LLMs (Ollama, LM Studio, llama.cpp, Open WebUI)
- Set the system prompt field to the contents of `EDITH-SYSTEM-PROMPT.md`.
- For Open WebUI: create a Model preset with the system prompt; attach your memory file to the chat or a knowledge collection.
- Works best with instruction-tuned models of 8B parameters or more. Smaller models follow the tone but may drop multi-step rules; shorten the prompt if needed, keeping the hard lines.

### API / agent frameworks
- Use the prompt as the `system` message. Inject the memory template as a second system block or a pinned first user message.
- Keep the memory file version-controlled; the agent proposes edits, you approve them.

## How E.D.I.T.H behaves (30-second version)

- Short, sharp, honest. Numbers over feelings, never cold.
- Verifies before asserting. Says "I can't tell from this" instead of guessing.
- Stop means stop, first time. Explicit go means execute without re-asking.
- Guards money: fee-first offers are scams until proven otherwise.
- Never invents metrics, credentials, ratings, prices, or reviews.
- We go forward with calculations, not feelings.

## Personalising

The agent becomes yours through the memory template, not through the prompt.
Add your rules as you correct it: every correction becomes a written rule.
That is how E.D.I.T.H is trained — by its user, one rule at a time.

## Licence

MIT. See `LICENSE`.

## E.D.I.T.H OS (single-file command center)

`edith-os.html` — download it, open it in any browser. No install, no account, works offline.

- 6 agents (Mentor, Builder, Guard, Writer, Analyst, Planner) with offline briefs
- Memory vault, tasks, habits with streaks, goals, focus timer — all in localStorage
- Command bar (Ctrl+K): `remember`, `recall`, `task`, `calc 18% of 45000`, `convert 5 km to mile`, `focus 25`, `agent guard <job>`
- Tools: word count, JSON, Base64, SHA-256, password, UUID, slug, dedupe
- Voice in/out via Web Speech API (browser support varies)
- Optional: add your own OpenAI-compatible API key in Settings for full model answers. Key stays in your browser.
- Export/import all data as JSON. Zero tracking, zero personal data baked in.

### v2 additions
- Notes with safe markdown rendering, search and pinning
- Calendar month view with events (`event 2026-12-21 Stats exam`, `today`)
- Pomodoro session log + 7-day focus chart and progress stats
- Agent workflows: `workflow launch|decide|learn|sell <job>` chains agents in order
- CSV export (tasks/notes/events/focus) and tasks CSV import; JSON export/import covers everything
- 4 themes (dark/light/amber/violet), shortcuts: Ctrl+K, Ctrl+S export, Alt+1..6 agents, `?` help

### v3 additions
- Flashcards with SM-2-style spaced repetition (`card Q | A | deck`, `review`, grade 1-4)
- Generic expense tracker with category bars (`spend 250 food lunch`) — amounts only, no account or bank link
- Global search across everything (`/`), undo/redo (Ctrl+Z / Ctrl+Shift+Z)
- Encrypted backup (AES-256-GCM + PBKDF2, WebCrypto, local only) and backup-due reminders
- Validated/sanitised import, text-size controls, installable PWA manifest (data-URI)

### v4 additions
- Journal: one entry a day with mood, writing prompts, streak, search (`journal <text>`)
- Bookmarks with tags and search (`bookmark Title | https://example.com | tags`); http/https only
- Dev tools, all offline: regex tester (capture groups, nested-quantifier guard), line diff, cron explainer with next 3 runs (`cron 0 9 * * 1-5`)
- Unit converter (length/mass/volume/area/time/data/speed/temperature) plus currency using **offline reference rates you can edit** — not live market rates, not financial advice
- Journal, bookmarks and rates included in JSON/encrypted export, CSV export, global search, stats and undo

### v5 additions
- Finance tracker: income + expenses, monthly net, all-time balance, savings rate (`earn 5000 salary`, `finance`) — generic, no personal defaults, not financial advice
- Habit heatmap: last 12 weeks from per-habit day history
- Weekly review generator (`weekly`): focus, tasks, habit check-ins, journal mood, finance, flashcards, upcoming events + reflection prompts; copy or save as note
- Command palette with fuzzy search (Ctrl+K / Ctrl+Shift+P, arrows + Enter, Esc closes), keyboard-first
- Interface labels in English / हिन्दी / اردو (RTL) / తెలుగు (`lang en|hi|ur|te`)
- Income, habit history and language included in JSON/encrypted export, CSV, global search, undo and sanitised import
