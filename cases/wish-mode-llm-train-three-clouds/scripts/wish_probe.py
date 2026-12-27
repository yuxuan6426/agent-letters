"""Read-only compute probe across ModelScope, InkStone, and Moark.

Never submits jobs, never creates instances, never prints credentials.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

PYTHON = os.environ.get("WISH_PYTHON", sys.executable)
ASC_ROOT = Path(os.environ.get("ASC_SUITES_ROOT", "D:/ASC/suites"))


def run_probe(cmd: list[str], timeout: int = 30) -> tuple[bool, str]:
    env = dict(os.environ)
    env["MSYS2_ARG_CONV_EXCL"] = "*"
    try:
        r = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
            env=env,
        )
        out = (r.stdout or "").strip()
        err = (r.stderr or "").strip()
        return r.returncode == 0, out if out else err
    except Exception as exc:
        return False, f"{type(exc).__name__}: {exc}"


def probe_modelscope() -> dict:
    script = ASC_ROOT / "modelscope-compute" / "domain" / "studio.py"
    if not script.exists():
        return {"available": False, "reason": "suite_not_found"}
    ok, out = run_probe([PYTHON, "-B", "-X", "utf8", "-u", str(script), "check"])
    if not ok:
        return {"available": False, "error": out[:200]}
    try:
        data = json.loads(out)
        return {
            "available": bool(data.get("free_hardware")),
            "free_hardware": data.get("free_hardware", []),
            "free_gpu": data.get("free_gpu", []),
            "owned_xgpu_count": data.get("owned_xgpu_count", 0),
            "tier": "tier1_free_cpu",
        }
    except Exception:
        return {"available": False, "raw": out[:200]}


def probe_inkstone() -> dict:
    script = ASC_ROOT / "inkstone-compute" / "domain" / "ink.py"
    if not script.exists():
        return {"available": False, "reason": "suite_not_found"}
    ok_i, info = run_probe([PYTHON, "-B", "-X", "utf8", "-u", str(script), "info"])
    ok_r, res = run_probe([PYTHON, "-B", "-X", "utf8", "-u", str(script), "resources"])
    if not (ok_i and ok_r):
        return {"available": False, "error": (info or res)[:200]}
    try:
        return {
            "available": True,
            "cloud_disk": json.loads(info),
            "resources": json.loads(res),
            "tier": "tier2_batch_pretrain",
        }
    except Exception:
        return {"available": False, "raw": (info + " " + res)[:200]}


def probe_moark() -> dict:
    script = ASC_ROOT / "moark-compute" / "domain" / "moark.py"
    if not script.exists():
        return {"available": False, "reason": "suite_not_found"}
    ok_s, specs_raw = run_probe([PYTHON, "-B", "-X", "utf8", "-u", str(script), "specs"])
    ok_l, list_raw = run_probe([PYTHON, "-B", "-X", "utf8", "-u", str(script), "list"])
    if not (ok_s and ok_l):
        return {"available": False, "error": (specs_raw or list_raw)[:200]}
    specs = []
    for line in specs_raw.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            row = json.loads(line)
            if row.get("zone") == "metax" and row.get("gpu_model_id") == 25:
                specs.append(row)
        except Exception:
            pass
    return {
        "available": bool(specs),
        "metax_c550_specs": specs,
        "active_instances_summary": list_raw.splitlines()[0] if list_raw else "unknown",
        "tier": "tier3_gpu_lora_sft",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Read-only three-cloud compute probe for Wish-Mode LLM training")
    parser.add_argument("--out", type=Path, help="Optional JSON file path to save probe snapshot")
    args = parser.parse_args()

    report = {
        "modelscope": probe_modelscope(),
        "inkstone": probe_inkstone(),
        "moark": probe_moark(),
        "recommended_ladder": [
            "Tier 1 (0 CNY): ModelScope free CPU Studio -> deterministic pure-Python char LM",
            "Tier 2 (Compute Points): InkStone batch job -> PyTorch ~1M MiniGPT from-scratch pretraining",
            "Tier 3 (Metax Voucher): Moark Metax C550 16GB (ms-swift image) -> isolated Qwen2.5 LoRA SFT + blind eval",
        ],
    }
    text = json.dumps(report, ensure_ascii=False, indent=2)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text + "\n", encoding="utf-8", newline="\n")
    print(text)


if __name__ == "__main__":
    main()
