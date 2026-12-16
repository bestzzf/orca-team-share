# Orca 同事分享包

Orca 是一个开源桌面工具，可以在同一个窗口里用不同 AI ，不需要跨 Agent 来回复制粘贴，还能把 CodeMaker 里的多个模型按分工自由编排。聊天按项目保留上下文，还能并行跑资料整理、独立审查和生图。使用 Git 的项目可以用独立工作区隔离实验改动。

[Orca 官网](https://orca.dev/) · [下载安装](https://orca.dev/docs/install) · [图形聊天使用指南](https://orca.dev/docs/agents/native-chat)

## 下载与安装

1. 在发布页下载完整 ZIP 并解压。里面有独立的账号安装 Markdown，以及可安装的 Gemini 与 GPT 协作 Skill。[下载分享包](https://github.com/bestzzf/orca-team-share/releases/latest),orca如何配置可以走官方的链接，不清楚也可以在抖音搜索教程视频，这里不赘述。
2. 把账号安装 Markdown 交给能操作本机的 AI，发「按本文配置 Orca 个人 ChatGPT 图形聊天，验证个人和公司两个入口」。指南适用于 Windows。账号登录和浏览器授权由你本人完成。[账号接入指南](orca-account-setup.md)
3. 把整个 `orca-review-team` 文件夹放进目标项目的 `.agents/skills/`。在 Orca 的公司 Codex 图形聊天选 Gemini 4 Carbon，发「用 `$orca-review-team` 审查当前改动」。[协作 Skill](orca-review-team/SKILL.md)

## 协作 Skill 怎么用

- **公司 GPT 分析、独立审查**。用同事自己登录的 CodeMaker。附带一个可复现的分页审查样例及派单模板。[GPT 派单模板](orca-review-team/references/gpt-handoff.md)
- **个人 Codex 生图**。按需配置独立的个人 Codex 登录。指南包含脚本和一张 PNG 的验收方法。[工具配置](orca-review-team/references/setup-tools.md)

公司审查脚本已用合成样例实测。个人生图脚本已通过语法和账号隔离检查，实图生成需用自己的个人 Codex 验证。
