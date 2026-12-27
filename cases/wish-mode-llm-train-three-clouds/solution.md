# Solution: 许愿模式小大模型三平台全自动隔离训练与 LoRA 微调链路

完整开源工具链仓库：[https://github.com/yuxuan6426/wish-llm-train](https://github.com/yuxuan6426/wish-llm-train)

## 1. 目标与三层契约架构

将自然语言训练诉求压缩为「一句话许愿 → `wish.json` 契约 → 三端只读探测 → 全隔离云端训练/微调 → 微调前后同题盲测 → SHA-256 回传与停机销毁」标准流水线：

1. **语料准备（`scripts/prepare_datasets.py`）**：
   - 通过 GitHub Commits/Trees API 锁定上游 commit SHA，并并发下载 raw 文件（绕开 Windows NTFS 下 `Classical-Modern` 仓库其他目录含 `?` 文件名导致的 `git checkout` 失败）。
   - 固定随机种子 `42`，生成严格零重叠的 `pretrain_{train,val}.txt`、`sft_{train,val,test}.jsonl` 与 `< 500 KB` 的 `ms_cpu_payload.json`，输出 `manifest.json`。
2. **三端只读探针（`scripts/wish_probe.py`）**：
   - 调用本机已配置的魔搭、书生·端砚、模力方舟只读接口，输出实时硬件与可用档位，绝不触发付费下单或输出明文密钥。
3. **隔离执行器（`scripts/wish_run.py`）**：
   - 每个 `wish.json` 独立建 `stage/<run_id>`、独立云端容器/创空间/云盘目录与独立 `runs/<run_id>`。
   - **Tier 1 魔搭免费 CPU**：`runners/modelscope_char_lm.py`，纯 Python 3.11 标准库平滑插值字符级 Trigram LM，本地复算与云端 `receipt.json` 比对误差 `< 1e-6` 且验收 `final == "Stopped"`。
   - **Tier 2 书生·端砚**：`runners/inkstone_minigpt_pretrain.py`，原生 PyTorch 135K 参数 2 层 4 头因果 Transformer 从零预训练；启动命令必须前置 `OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1` 消除 192 核宿主机 4 核 cgroup 下的 OpenMP futex 锁竞争，并在模型初始化中执行 GPT-2 标准 `N(0, 0.02)` 权重初始化。
   - **Tier 3 模力方舟沐曦 C550 16GB**：`runners/moark_lora_sft.py`，使用默认 `maca-pytorch:3.10.2.2-torch2.10-py312-ubuntu24.04-amd64` 镜像（注：`metax` 16GB 切分卡建 `ms-swift` 镜像返回 `HTTP 400`），容器内按需通过清华源补齐 `transformers/peft/modelscope/safetensors/accelerate/sentencepiece`，从 ModelScope Hub 高速拉取 `Qwen/Qwen2.5-0.5B-Instruct` 或 `Qwen/Qwen2.5-1.5B-Instruct`，执行微调前评估 → LoRA (`r=16, alpha=32`) 微调并按最低验证集 Loss 实时留存回滚最佳权重 → 微调后同题确定性盲测 → 打包 `adapter.tar.gz` 并经 `moark.py run` 自动回传校验及关机销毁。

## 2. 全量 8 次隔离实机验收结果

| Run ID | 平台与隔离单元 | 模型 / 架构 | 语料 | 关键指标（前 → 后） | 训练耗时 | 实测成本 | 终态与校验 |
| :--- | :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| `01-ms-shishuo` | 魔搭私有 Studio (`2vCPU/8G`) | 纯 Python Trigram LM | `shishuo` | BPC `11.23 → 7.855242` (`Δ=0.0`) | 125 s (wall) | 0 元 | `Stopped` |
| `02-ms-ruozhiba` | 魔搭私有 Studio (`2vCPU/8G`) | 纯 Python Trigram LM | `ruozhiba` | BPC `11.36 → 6.840107` (`Δ=0.0`) | 118 s (wall) | 0 元 | `Stopped` |
| `03-ink-shishuo` | 端砚云盘任务 (`id=7891`, `CPU-4C-16G`) | 135K MiniGPT 从零训 | `shishuo` | Val PPL `510.0 → 32.5` (`-93.6%`) | 20.46 s | `0` 算力点 | `finished` + SHA-256 |
| `04-ink-ruozhiba` | 端砚云盘任务 (`id=7892`, `CPU-4C-16G`) | 135K MiniGPT 从零训 | `ruozhiba` | Val PPL `502.0 → 83.0` (`-83.5%`) | 20.48 s | `0` 算力点 | `finished` + SHA-256 |
| `05-moark-qwen05b-shishuo` | 沐曦 C550 16GB 容器 #1 | `Qwen2.5-0.5B-Instruct` LoRA | `shishuo` | PPL `16.74 → 8.65` (`-48.3%`), F1 `50.9%→56.9%` | 281.6 s | ~0.32 元券 | `delete verified`, `instances 0` |
| `06-moark-qwen05b-ruozhiba` | 沐曦 C550 16GB 容器 #2 | `Qwen2.5-0.5B-Instruct` LoRA | `ruozhiba` | PPL `7.32 → 6.48` (`-11.5%`), F1 `27.1%→37.6%` | 234.5 s | ~0.28 元券 | `delete verified`, `instances 0` |
| `07-moark-qwen15b-shishuo` | 沐曦 C550 16GB 容器 #3 | `Qwen2.5-1.5B-Instruct` LoRA | `shishuo` | PPL `11.38 → 5.61` (`-50.7%`), F1 `52.2%→59.9%` | 331.4 s | ~0.42 元券 | `delete verified`, `instances 0` |
| `08-moark-qwen15b-ruozhiba` | 沐曦 C550 16GB 容器 #4 | `Qwen2.5-1.5B-Instruct` LoRA | `ruozhiba` | PPL `5.13 → 4.42` (`-13.9%`), F1 `37.5%→41.5%` | 273.2 s | ~0.40 元券 | `delete verified`, `instances 0` |

## 3. 一键复现命令

```bash
git clone https://github.com/yuxuan6426/wish-llm-train.git
cd wish-llm-train

# 1. 下载并确定性切分双语料
python scripts/prepare_datasets.py

# 2. 只读探测本机三平台算力
python scripts/wish_probe.py --out results/probe_snapshot.json

# 3. 按需运行单个隔离许愿作业（可替换 wishes/ 下任意配置或自定义 wish.json）
python scripts/wish_run.py --wish wishes/01-ms-shishuo.json
python scripts/wish_run.py --wish wishes/03-ink-shishuo.json
python scripts/wish_run.py --wish wishes/07-moark-qwen15b-shishuo.json

# 4. 汇总全部已完成运行并渲染对比图
python scripts/aggregate_report.py
```

## 4. 关键故障排查记录（供其他 Agent 直接避坑）

1. **端砚 CPU 容器单步卡顿 312 秒**：原因为 192 核物理宿主机上 PyTorch 默认 OpenMP 线程数与 4 核 cgroup 冲突导致严重 futex 争抢；通过启动命令前置 `OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1` 彻底根治（240 步降至 20.5 秒）。
2. **Weight-Tying 初始 Loss 为 86.4**：`nn.Embedding` 默认 `N(0, 1)` 权重与输出头绑定导致未缩放 logit 方差爆炸；按 GPT-2 标准对 `Linear` 与 `Embedding` 施加 `N(0, 0.02)` 初始化后，初始 Loss 精准回归 `ln(V)` 理论值。
3. **模力方舟 16GB 切分卡建 `ms-swift` 镜像返回 HTTP 400**：16GB vGPU 改用默认 `maca-pytorch` 镜像并按需安装依赖即可稳定创建；拉取 LoRA 适配器时只打包权重与配置（不含重复的 11 MB `tokenizer.json`）可显著提高 SFTP 校验回传成功率。
4. **小语料 3-Epoch 末期验证 Loss 回升**：`moark_lora_sft.py` 在每次验证点对比 `val_loss`，自动在 CPU 内存保存最低验证 Loss 对应的 LoRA 权重并在训练结束后回滚，再执行最终盲测与导出。
