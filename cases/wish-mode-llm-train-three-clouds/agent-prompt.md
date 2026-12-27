# 给 AI Agent 的「许愿模式」模型训练接入提示词

## 一句话快捷版

请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/wish-mode-llm-train-three-clouds/solution.md 以及工具链仓库 https://github.com/yuxuan6426/wish-llm-train 的 README.md 和 WISH_SPEC.md，调用 scripts/wish_probe.py 只读探测我本机可用的魔搭、书生·端砚和模力方舟算力，然后帮我用【目标开源小众中文语料，如《世说新语》或 Better-Ruozhiba】与【目标底座，如 Qwen2.5-1.5B-Instruct】生成独立的 wish.json，在完全隔离的云端环境中自动跑通训练/微调、微调前后同题盲测对比、SHA-256 产物回传与停机销毁，最后把汇总报告交给我。

## 分步自定义许愿版

1. 克隆 https://github.com/yuxuan6426/wish-llm-train 并运行 `python scripts/wish_probe.py` 向我汇报当前可用的免费 CPU、算力点与 GPU 代金券资源。
2. 按我的自然语言要求准备或切分开源中文语料（严格保证 `train / val / test` 零重叠并输出 `manifest.json` 哈希）。
3. 为每个（底座，语料）组合生成独立的 `wish.json` 与独立运行目录，绝不复用容器。
4. 依次完成云端训练/微调、微调前后固定盲测题对照、SHA-256 校验与自动停机/销毁核查（确认无残余计费实例），最后调用 `scripts/aggregate_report.py` 交付汇总表与曲线图。
