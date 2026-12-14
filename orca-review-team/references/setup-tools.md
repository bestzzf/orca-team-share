# 协作脚本配置

适用 Windows。安装 Node.js，运行 `node --version`。安装 Skill 时保留整个文件夹。命令示例中的相对路径以 Skill 目录为基准。

## 公司 CodeMaker

1. 按公司流程安装并登录 CodeMaker，用 `codemaker models netease-codemaker` 查看账号可用模型。
2. 审查脚本默认使用用户目录下的 `.codemaker/bin/codemaker.exe`，也能从 PATH 找到。如果采用其他安装路径，在调用进程内设置 `ORCA_CODEMAKER_EXE` 为真实的 `codemaker.exe` 绝对路径。
3. 用 `node scripts/review.cjs company examples/sample.diff` 验证。这个合成分页示例预期会报告少返回一条的问题。

## 个人 Codex 生图

1. 安装支持内置生图的官方 Codex。脚本会查找 Microsoft Store 安装，或调用 PATH 中的 `codex.exe`。如果安装了独立的原生 Codex 命令行，可以把该 `codex.exe` 的绝对路径放进 `ORCA_PERSONAL_CODEX_EXE`。使用已能正常登录 ChatGPT 的版本。
2. 让个人 Codex 使用独立配置夹。默认是当前用户目录下的 `.codex-personal`，也可通过 `ORCA_PERSONAL_CODEX_HOME` 指定另一个绝对路径。第一次登录可让本机 AI 为官方 Codex 启动进程单独传入 `CODEX_HOME` 指向这个目录，执行 `codex login --device-auth`，由本人完成授权，再在同一进程环境执行 `codex login status`。用 `codex login --help` 核对版本支持的参数。公司 Codex 的登录文件和全局设置保持原配置。
3. 默认使用个人 GPT 6.2 Sol，推理等级 xhigh。账号的模型选项有变化时，使用 `ORCA_PERSONAL_IMAGE_MODEL` 指定自己账号可用并支持生图的模型。试跑需实际获得一张新 PNG。
4. 个人 OpenCode 2 的聊天登录不会传入生图脚本。脚本需要上述独立的个人 Codex 登录。脚本失败时，先核对官方 Codex 版本是否支持 `exec --enable image_generation` 及当前账号的生图能力。

[Codex CLI 参考](https://developers.openai.com/codex/cli/reference/) · [Codex 身份验证](https://developers.openai.com/codex/auth/)
