# Solution: 用一句话自动调度三家平台完成中文小模型训练与微调

- 主工具链仓库：[https://github.com/yuxuan6426/wish-llm-train](https://github.com/yuxuan6426/wish-llm-train)
- 模型权重与数据集快照（双源）：
  - GitHub Release：[v1.0.0](https://github.com/yuxuan6426/wish-llm-train/releases/tag/v1.0.0)
  - 魔搭社区模型库：[yuxuan6426/wish-llm-train-weights](https://www.modelscope.cn/models/yuxuan6426/wish-llm-train-weights)
- 独立算力 Skill 仓库：
  - [yuxuan6426/modelscope-compute](https://github.com/yuxuan6426/modelscope-compute)
  - [yuxuan6426/inkstone-compute](https://github.com/yuxuan6426/inkstone-compute)
  - [yuxuan6426/moark-compute](https://github.com/yuxuan6426/moark-compute)
- 账号注册、Key 创建与环境变量配置手册：[docs/SETUP_KEYS.md](https://github.com/yuxuan6426/wish-llm-train/blob/main/docs/SETUP_KEYS.md)

## 1. 给 AI Agent 的端到端执行顺序

1. **克隆工具链并一键部署三套算力 Skill**：
   ```bash
   git clone https://github.com/yuxuan6426/wish-llm-train.git
   cd wish-llm-train
   python scripts/install_skills.py --install-deps
   ```
   脚本会自动把 `skills/{modelscope-compute,inkstone-compute,moark-compute}` 挂载到 `~/.agents/skills/` 和 `~/.claude/skills/`，安装 `requests`/`paramiko`，并回报 4 个环境变量（`MODELSCOPE_API_TOKEN`、`DISCOVERY_ACCESS_KEY`、`DISCOVERY_SECRET_KEY`、`MOARK_API_KEY`）的配置状态（不打印明文）。
2. **引导用户补齐想用平台的环境变量**（详见 `docs/SETUP_KEYS.md`，只用哪家就配哪家），然后做只读检测：
   ```bash
   python scripts/wish_probe.py
   ```
3. **准备语料（支持上游与个人 Fork 自动回退，避开 Windows NTFS 非法字符）**：
   ```bash
   python scripts/prepare_datasets.py
   ```
4. **为每个（模型，语料）组合单独起一次隔离作业**：
   ```bash
   # 魔搭免费 CPU（0 元）
   python scripts/wish_run.py --wish wishes/01-ms-shishuo.json
   # 书生·端砚从零预训练（135K MiniGPT）
   python scripts/wish_run.py --wish wishes/03-ink-shishuo.json
   # 模力方舟沐曦 C550 16GB LoRA 微调 + 前后同题盲测（完结自动关机销毁）
   python scripts/wish_run.py --wish wishes/07-moark-qwen15b-shishuo.json
   ```
5. **汇总结果并试跑下载回来的权重**：
   ```bash
   python scripts/aggregate_report.py
   python scripts/try_weights.py lora --base Qwen/Qwen2.5-1.5B-Instruct \
     --adapter runs/07-moark-qwen15b-shishuo/adapter.tar.gz \
     --prompt "请将下面这句话改写为《世说新语》风格的文言文：\n当时有人从长安来，元帝问起洛阳的情况，听完后不自觉地伤心流泪。"
   ```

## 2. 8 次实机结果记录

| 实验编号 | 平台与实测硬件 | 模型与方式 | 语料 | 指标变化（前 → 后） | 耗时 | 实测费用 | 终态核验 |
| :--- | :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| `01-ms-shishuo` | 魔搭 `2vCPU/8G` | 纯 Python 字符级 Trigram LM | `shishuo` | BPC `11.23 → 7.855242` (`Δ=0.0`) | 125 s | 0 元 | `Stopped` |
| `02-ms-ruozhiba` | 魔搭 `2vCPU/8G` | 纯 Python 字符级 Trigram LM | `ruozhiba` | BPC `11.36 → 6.840107` (`Δ=0.0`) | 118 s | 0 元 | `Stopped` |
| `03-ink-shishuo` | 端砚 `CPU-4C-16G` (`id=7891`) | 135K MiniGPT 从零训 240 步 | `shishuo` | Val PPL `510.0 → 32.5` (`−93.6%`) | 20.46 s | `0` 点 | `finished` + SHA-256 |
| `04-ink-ruozhiba` | 端砚 `CPU-4C-16G` (`id=7892`) | 135K MiniGPT 从零训 240 步 | `ruozhiba` | Val PPL `502.0 → 83.0` (`−83.5%`) | 20.48 s | `0` 点 | `finished` + SHA-256 |
| `05` | 沐曦 C550 16GB 容器 #1 | `Qwen2.5-0.5B-Instruct` LoRA | `shishuo` | PPL `16.74 → 8.65`, F1 `50.9%→56.9%` | 281.6 s | ~0.32 元券 | `delete verified`, `instances 0` |
| `06` | 沐曦 C550 16GB 容器 #2 | `Qwen2.5-0.5B-Instruct` LoRA | `ruozhiba` | PPL `7.32 → 6.48`, F1 `27.1%→37.6%` | 234.5 s | ~0.28 元券 | `delete verified`, `instances 0` |
| `07` | 沐曦 C550 16GB 容器 #3 | `Qwen2.5-1.5B-Instruct` LoRA | `shishuo` | PPL `11.38 → 5.61`, F1 `52.2%→59.9%` | 331.4 s | ~0.42 元券 | `delete verified`, `instances 0` |
| `08` | 沐曦 C550 16GB 容器 #4 | `Qwen2.5-1.5B-Instruct` LoRA | `ruozhiba` | PPL `5.13 → 4.42`, F1 `37.5%→41.5%` | 273.2 s | ~0.40 元券 | `delete verified`, `instances 0` |

## 3. 四个实机踩坑与对应修复

1. **端砚多核宿主机 CPU 线程争抢**：启动命令前置 `OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1`（从单步 312s 降至 240 步共 20.5s）。
2. **权重共享初始化**：对 `Linear` 和 `Embedding` 显式用 `N(0, 0.02)` 初始化，避免初始 Loss 飙到 86.4。
3. **沐曦 16GB 切分卡镜像**：用默认 `maca-pytorch` 镜像并按需走清华源补齐依赖（`ms-swift` 镜像在 16GB 切分卡建机返回 HTTP 400）。
4. **千条级语料过拟合**：在 CPU 内存中保存验证损失最低的那份 LoRA 权重并在训练结束自动回滚后再做盲测和导出。
