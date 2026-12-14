---
name: orca-review-team
description: 用 Gemini 主会话协调公司 CodeMaker GPT 分析与审查，并按需调用个人 Codex 生图。适用于用户指定协作小组、派单、独立审查或通过个人 GPT 生成位图时。
---

# Orca 协作小组

主会话理解需求、确定范围和验收标准，组织分析或生成，然后核对交付。用户只要求审查时保持只读。收到审查派单的执行者直接审查并回报，避免再次派发。

先读 [GPT 派单模板](references/gpt-handoff.md)，把任务、可用输入、范围和验收标准写成独立 UTF-8 派单。命令以本 Skill 目录为基准。若从项目根目录执行，给下列脚本及输入文件传实际路径。

## 公司 GPT

- 审查时只提交本次 unified diff 与简短派单。默认模型使用公司 CodeMaker 的 GPT 6.2 Sol 第三方，推理等级 high。执行 `node scripts/review.cjs company '<diff>' --brief '<派单>'`。
- 分析、方案比较或诊断时执行 `codemaker run --pure --agent plan -m netease-codemaker/gpt-6.2-sol-hc-yd --variant high --file '<派单>' -- '按派单完成并回报'`。
- 若默认模型当前不可用，列出真实可用的公司模型再按用户要求选用。显式模型 ID 作为审查脚本第三个位置参数传入。只有用户要求执行修改时才启用实施任务。

## 个人生图

生成或编辑位图时优先使用当前会话可用的原生生图工具。需要委派给个人 Codex 时，按 [工具配置](references/setup-tools.md) 检查个人登录和模型。执行 `node scripts/image.cjs '<派单>' '<新输出.png>' [参考图 ...]`，每次交付一张 PNG。只将任务所需且允许发送到个人通道的视觉说明和参考图交给生图工具。

检查生成内容或审查发现，分清验证过的结果和待核实项。账号、模型、额度或工具出错时按实际结果说明。
