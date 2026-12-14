#!/usr/bin/env python3
"""LoRA fine-tune Qwen2.5-1.5B-Instruct as E.D.I.T.H agent (skill #2).

Kaggle-ready single script. In a Kaggle notebook (GPU T4):
    !pip install -q "transformers>=4.46" "peft>=0.13" "trl>=0.12" "torchao>=0.16" datasets accelerate
    # upload dataset.jsonl + eval.jsonl (or generate_dataset.py) beside this file
    !python train.py
    !python merge_and_upload.py   # HF_TOKEN from Kaggle secret

1.5B chosen over 0.5B for behaviour quality; fits T4 LoRA fp16.
3B risks memory/time on free T4. Adapter only saved to ./output.
"""
import argparse, json, os, subprocess, sys
import torch
from datasets import Dataset
from peft import LoraConfig, PeftModel, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer
from trl import SFTConfig, SFTTrainer

BASE_MODEL = "Qwen/Qwen2.5-1.5B-Instruct"
SYSTEM = ("You are E.D.I.T.H, an operator agent: short, sharp, honest. "
          "Verify before asserting, never invent numbers, fee-first = scam, "
          "stop means stop, calculations not feelings.")

def ensure_data(data, eval_path):
    if os.path.exists(data):
        return
    if os.path.exists("generate_dataset.py"):
        print("dataset.jsonl missing; running generate_dataset.py")
        subprocess.run([sys.executable, "generate_dataset.py"], check=True)
    if not os.path.exists(data):
        raise SystemExit("Upload dataset.jsonl (+eval.jsonl, generate_dataset.py) "
                         "to the Kaggle working directory first.")

def load_sft(path, tokenizer):
    rows = {"prompt": [], "completion": []}
    with open(path, encoding="utf-8") as f:
        for line in f:
            ex = json.loads(line)
            user = ex["instruction"].strip()
            if ex.get("input"): user += "\n\n" + ex["input"].strip()
            prompt = tokenizer.apply_chat_template(
                [{"role": "system", "content": SYSTEM},
                 {"role": "user", "content": user}],
                tokenize=False, add_generation_prompt=True)
            rows["prompt"].append(prompt)
            rows["completion"].append(ex["output"].strip() + tokenizer.eos_token)
    return Dataset.from_dict(rows)

def load_model(adapter=None):
    tok = AutoTokenizer.from_pretrained(BASE_MODEL)
    if tok.pad_token is None: tok.pad_token = tok.eos_token
    tok.padding_side = "right"
    model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL, torch_dtype=torch.float16,  # T4: fp16, no bf16
        attn_implementation="sdpa", device_map="auto")
    model.config.use_cache = False
    if adapter:
        model = PeftModel.from_pretrained(model, adapter)
    return model, tok

def evaluate(model, tok, eval_path):
    if not os.path.exists(eval_path):
        print("No eval file; skipping."); return {}
    model.eval(); tok.padding_side = "left"
    device = next(model.parameters()).device
    examples = [json.loads(l) for l in open(eval_path, encoding="utf-8")]
    hits = total = 0; failures = []
    for ex in examples:
        prompt = tok.apply_chat_template(
            [{"role": "system", "content": SYSTEM},
             {"role": "user", "content": ex["instruction"]}],
            tokenize=False, add_generation_prompt=True)
        inputs = tok(prompt, return_tensors="pt").to(device)
        with torch.no_grad():
            out = model.generate(**inputs, max_new_tokens=220, do_sample=False,
                                 pad_token_id=tok.eos_token_id)
        gen = tok.decode(out[0][inputs["input_ids"].shape[1]:],
                         skip_special_tokens=True).lower()
        for kw in ex.get("expected_keywords", []):
            total += 1; hits += int(kw.lower() in gen)
        if len(failures) < 3 and ex.get("expected_keywords") and \
           not any(k.lower() in gen for k in ex["expected_keywords"]):
            failures.append((ex["instruction"], gen[:300]))
    score = 100 * hits / total if total else 0
    print(f"\nEVAL keyword hit rate: {hits}/{total} ({score:.1f}%) on {len(examples)} prompts")
    for q, g in failures: print("MISS:", q, "->", g)
    return {"keyword_hits": hits, "keyword_total": total, "score_pct": score}

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--data", default="dataset.jsonl")
    p.add_argument("--eval", default="eval.jsonl")
    p.add_argument("--output-dir", default="./output")
    p.add_argument("--epochs", type=float, default=3)
    p.add_argument("--eval-base", action="store_true")
    p.add_argument("--eval-adapter", default=None)
    p.add_argument("--no-eval", action="store_true")
    args = p.parse_args()
    ensure_data(args.data, args.eval)
    if args.eval_base or args.eval_adapter:
        model, tok = load_model(args.eval_adapter)
        print(evaluate(model, tok, args.eval)); return
    model, tok = load_model()
    ds = load_sft(args.data, tok)
    print(f"Training examples: {len(ds)}")
    cfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
        target_modules=["q_proj","k_proj","v_proj","o_proj",
                        "gate_proj","up_proj","down_proj"],
        task_type="CAUSAL_LM")
    model = get_peft_model(model, cfg); model.print_trainable_parameters()
    sft = SFTConfig(output_dir=args.output_dir,
        per_device_train_batch_size=4, gradient_accumulation_steps=4,
        num_train_epochs=args.epochs, learning_rate=2e-4,
        lr_scheduler_type="cosine", logging_steps=10, save_strategy="epoch",
        max_length=1024, packing=False, completion_only_loss=True,
        fp16=True, report_to=[], seed=42)
    trainer = SFTTrainer(model=model, args=sft, train_dataset=ds,
                         processing_class=tok)
    trainer.train()
    trainer.save_model(args.output_dir); tok.save_pretrained(args.output_dir)
    print(f"Adapter saved to {args.output_dir}")
    if not args.no_eval:
        res = evaluate(model, tok, args.eval)
        json.dump(res, open(os.path.join(args.output_dir, "eval_results.json"), "w"))

if __name__ == "__main__":
    main()
