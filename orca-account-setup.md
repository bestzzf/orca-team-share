# Windows · 在 Orca 里接入自己的 ChatGPT 账号

把本文或完整压缩包交给能操作本机的 AI，再发一句「按本文配置 Orca 的个人 ChatGPT 图形聊天，验证公司和个人两个入口」。以下步骤使用你自己的账号。登录和浏览器授权由你本人完成。

## 1. 安装并检查现状

1. 安装并启动 Orca，打开一个本地 Windows 项目。公司账号按公司自己的流程安装并登录 CodeMaker。完成后先确认公司 Codex 图形聊天能选到公司模型。
2. 本机 AI 运行 `orca account list --json`，只汇报是否已配置个人账号，不回显账号详情。核对实际启动配置及其推理通道。模型名称可能相同，请以配置和真实请求的提供方为准。
3. 公司 Codex 使用自定义模型提供方时进入 **方案 B**。普通 Codex 使用官方 OpenAI 通道时进入 **方案 A**。已有可用账号就复用，避免重复登录。

[Orca 安装指南](https://orca.dev/docs/install) · [Orca 图形聊天指南](https://orca.dev/docs/agents/native-chat)

## 2. 方案 A · 官方 Codex 图形聊天

在 Orca 打开「设置 → AI 提供商账户 → Codex」。已有 **Personal (Plus)** 官方登录可直接选模型并测试。需要独立托管账号时，点击「添加账户」并由本人完成浏览器登录。也可以由本机 AI 发起以下命令。

```powershell
orca account add --agent 'codex'
```

授权后用 `orca account list --json` 确认账号已登记。用 Orca 底栏的 Codex 账号切换器选中个人账号，再开图形聊天。

[官方 Codex 账号切换指南](https://orca.dev/docs/agents/codex-hot-swap)

## 3. 方案 B · 公司 CodeMaker 和个人 Plus 共用一个 Orca

当前 Windows 上验证过的方式是公司入口用 **Codex**，个人入口用 **OpenCode 2**。两个入口都在 Orca 的图形聊天里。若 Orca 在添加 Codex 账号时提示自定义 provider 冲突，个人账号按下列步骤接入 OpenCode 2。

### 安装 OpenCode 2

1. 用 `orca agent installed --environment 'local' --json` 检查 Orca 是否能找到 `opencode2`。已经识别到就跳过安装。
2. 安装前检查 Node.js 及 `npm.cmd`。缺少时从 Node.js 官方网站安装 LTS。Windows 可通过 OpenCode 官方维护的 npm 包安装 OpenCode 2。
3. 将 OpenCode 2 的启动目录追加到当前用户的 PATH，原有条目保留。下列命令可以由本机 AI 在 PowerShell 里执行。

```powershell
$toolDir = Join-Path $env:LOCALAPPDATA 'OrcaAgentTools/opencode2'
$toolBin = Join-Path $toolDir 'node_modules/.bin'
npm.cmd install --prefix $toolDir '@opencode/cli@2.5.1' --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { throw 'OpenCode 2 安装失败。' }

$opencodeCommand = Join-Path $toolBin 'opencode2.cmd'
if (!(Test-Path -LiteralPath $opencodeCommand -PathType Leaf)) { throw '未找到 OpenCode 2 启动入口。' }
$userEntries = @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';' | Where-Object { $_ })
$normalizedEntries = @($userEntries | ForEach-Object { $_.TrimEnd([char[]]@('\', '/')) })
if ($normalizedEntries -notcontains $toolBin.TrimEnd([char[]]@('\', '/'))) {
    [Environment]::SetEnvironmentVariable('Path', (($userEntries + $toolBin) -join ';'), 'User')
}
if (($env:Path -split ';') -notcontains $toolBin) { $env:Path += ";$toolBin" }
& $opencodeCommand --version
orca agent installed --environment 'local' --json
```

Orca 界面仍显示「需要安装」时，在「设置 → 智能体 → 刷新」重新检测。选择 **OpenCode 2** 的「聊天」打开方式。

[OpenCode 安装说明](https://opencode.ai/docs/) · [Node.js 下载](https://nodejs.org/)

### 用自己的 ChatGPT 登录

1. 用 `orca account list --json` 检查 OpenCode 是否已有连接 OpenAI 的个人账号。没有时，在当前 PowerShell 中发起托管登录。

   ```powershell
   orca account add --agent 'opencode' --integration 'openai' --label '个人 GPT（Plus）'
   ```

2. 优先选 **Sign in with ChatGPT**。浏览器回跳失败时，可重新发起并选 **Codex device code (legacy)**，在工具提示的 OpenAI 授权页面输入当次设备码。启动登录的进程要保留到 Orca 确认成功。设备码过期时重新生成。
3. 确认命令成功退出，且 `orca account list --json` 显示 OpenCode 的个人档案及 `openai` 集成。需要手动选中时，用设置选择对应档案，或运行 `orca account select --agent 'opencode' --account '个人 GPT（Plus）'`。
4. 在任意本地项目点顶部「＋ → OpenCode 2」。快捷菜单未显示时搜索 **OpenCode 2**，点「配置 OpenCode 2 → 启动聊天」。在输入框旁的模型菜单选择带 **OpenAI /** 的模型。
5. 个人聊天发一条不含项目数据的测试消息，核对成功回复和 **OpenAI** 模型标签。公司聊天在 **Codex** 入口用公司模型分别验证。日常点两个聊天标签切换通道，在各自的输入框旁换模型。

[OpenCode 的 ChatGPT 订阅接入说明](https://opencode.ai/docs/providers/)

## 4. 安装 Gemini 与 GPT 协作 Skill

解压后，将整个 `orca-review-team` 文件夹放到目标项目的 `.agents/skills/` 下。在新会话里检查是否能找到 `$orca-review-team`，或用编辑器打开 Skill 的入口文档。目标已存在时先比较版本，保留同事的本地定制。详见 [Skill 入口](orca-review-team/SKILL.md)。

在 Orca 的公司 Codex 图形聊天选择账号实际可用的 Gemini 4 Carbon，然后发「用 `$orca-review-team` 审查当前改动」。公司路由会使用自己登录的 CodeMaker。

**个人生图可选。** OpenCode 2 的个人图形聊天账号和脚本使用的个人 Codex 登录是独立入口。只有需要自动生图时，才配置 [个人 Codex 生图脚本](orca-review-team/references/setup-tools.md)。
