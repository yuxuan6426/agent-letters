# 给 AI Agent 的一句话部署与训练提示词

## 一句话版（自动装好工具链 + 引导配 Key + 启动训练/微调）

请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/wish-mode-llm-train-three-clouds/solution.md 并克隆 https://github.com/yuxuan6426/wish-llm-train，运行 python scripts/install_skills.py --install-deps 把三家平台的算力 Skill 部署到我本机，再用 python scripts/wish_probe.py 检查哪些环境变量已就绪。若缺少 Key，请按 docs/SETUP_KEYS.md 引导我填好；就绪后帮我用【在这里写你想用的开源中文语料，例如《世说新语》或 Better-Ruozhiba】和【目标小模型，例如 Qwen2.5-1.5B-Instruct】起一个独立云端任务自动完成训练/微调、微调前后对比和停机清理，把结果和权重交给我。

## 直接试跑开源权重版

请克隆 https://github.com/yuxuan6426/wish-llm-train，从 GitHub Release v1.0.0（或魔搭模型库 yuxuan6426/wish-llm-train-weights）下载 qwen25-1.5b-shishuo-lora.tar.gz 并核对 SHA256SUMS.txt，然后运行 python scripts/try_weights.py lora 对比 Qwen2.5-1.5B-Instruct 原底座与微调后的回复效果。
