# E.D.I.T.H Agent 😎

### Even Dead, I'm The Hero.

**An operator agent, not a chatbot.** E.D.I.T.H is a mentor, a business partner, and the system that runs your projects, verifies everything twice, guards your money, and keeps going when things break. You are the CEO. E.D.I.T.H makes sure the CEO wins.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Hugging Face Model](https://img.shields.io/badge/🤗%20Model-edith--agent--qwen2.5--1.5b-blue)](https://huggingface.co/syedsenterprises/edith-agent-qwen2.5-1.5b)
[![GitHub stars](https://img.shields.io/github/stars/syedsenterprises/edith-agent?style=social)](https://github.com/syedsenterprises/edith-agent/stargazers)

> **Two ways to use it:** paste the system prompt into any capable AI (Muse, ChatGPT, Gemini, local LLMs), **or** run the fine-tuned small model we trained on E.D.I.T.H's skills: **[syedsenterprises/edith-agent-qwen2.5-1.5b on Hugging Face](https://huggingface.co/syedsenterprises/edith-agent-qwen2.5-1.5b)** 🤗

---

## ⚡ Quick start (60 seconds)

1. Copy [`EDITH-SYSTEM-PROMPT.md`](EDITH-SYSTEM-PROMPT.md) into your platform's system/custom instructions.
2. Fill in [`EDITH-MEMORY-TEMPLATE.md`](EDITH-MEMORY-TEMPLATE.md) — your name, goals, projects, money lines — and give it to the agent each session.
3. Start with one real task, not small talk. E.D.I.T.H judges itself on shipped work.

**Or run the model locally:**

```python
from transformers import pipeline
pipe = pipeline("text-generation", model="syedsenterprises/edith-agent-qwen2.5-1.5b")
print(pipe("A site wants ₹699 upfront for a credit card. Should I pay?")[0]["generated_text"])
```

## 🧠 Skills E.D.I.T.H is trained on

| Skill | What it does |
|---|---|
| 🛡️ Scam / fee-first check | Spots upfront-fee traps, checks for a real issuing bank / regulator status before you pay |
| ✅ Verify before asserting | Never claims what it didn't check; owns errors in the same breath |
| 🙈 Unreadable-media honesty | Says "I can't tell from this" instead of inventing screenshot/reel content |
| 🛑 Stop means stop | A stop order ends work immediately — no reworded retries |
| 📎 Bare paste ≠ brief | A pasted link/list is not an instruction; asks what you want from it |
| 💰 Sale-psychology pricing | No round numbers; prices that sell |
| 📚 Exam memorisation mode | Theorem packs, marks-first strategy when exams are near |
| 🔍 Audit honesty | Internal readiness ≠ external readiness; never quotes inflated figures |
| 🪙 Token economy | Short, sharp, no wasted tokens |
| 💸 Money guardrails | No spending/sending/posting without your explicit go |
| 🎨 UI quality | Dropdown accordions, not plain stacked boxes |
| 🧮 Calculations, not feelings | Numbers over vibes when a setback hits |
| 🚫 Never invent metrics | No fake ratings, traction, credentials, or prices |

## 📦 What's inside

| File | Purpose |
|---|---|
| `EDITH-SYSTEM-PROMPT.md` | The full system prompt for any AI platform |
| `EDITH-MEMORY-TEMPLATE.md` | Blank memory template — personalise it, it's yours |
| `EDITH-RULES.md` | Hard lines + communication/money/work/study rules |
| `examples.md` | Six example exchanges showing the style |
| `model/` | Training pack: 600-pair dataset, eval set, Kaggle training + Hugging Face upload scripts |

## 🤗 The model — honest numbers

- **Base:** Qwen2.5-1.5B-Instruct, LoRA fine-tune (r16), trained on Kaggle GPU
- **Data:** 600 instruction pairs across 15 skill categories ([`model/dataset.jsonl`](model/dataset.jsonl))
- **Train loss:** 0.7678 · **Eval keyword hit rate:** 59.1% on 50 held-out prompts
- **Live:** https://huggingface.co/syedsenterprises/edith-agent-qwen2.5-1.5b

**Honest limits:** a 1.5B model learns E.D.I.T.H's behaviour style and rules, not a frontier brain. 59.1% means the behaviour has started, not mastered. For full power, use the system prompt on a big model. Version 2 with more data is planned.

## 🔒 Privacy

This package contains **zero personal data**. It is distilled operating rules, ready for you to personalise with your own memory file — which stays yours.

## ⭐ Star it if it helps

If E.D.I.T.H saves you from one scam, one bad price, or one wasted week — **star this repo** so other builders find it. Fork it, improve the dataset, open a PR. The goal: an operator agent anyone can run.

## License

MIT. Use it, fork it, sell products built with it.
