const { execFileSync, spawnSync } = require('node:child_process');
const { constants, copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmdirSync, statSync } = require('node:fs');
const { homedir, tmpdir } = require('node:os');
const { dirname, extname, isAbsolute, join, relative, resolve, sep } = require('node:path');

const MODEL = process.env.ORCA_PERSONAL_IMAGE_MODEL || 'gpt-6.2-sol';
const EFFORT = 'xhigh';
const IMAGE_PROMPT = [
  '你负责制作一项位图资产。请调用内置 image_gen 工具，实际生成或编辑一张 PNG。',
  '视觉需求在下方派单。参考图仅按派单中标明的用途使用。',
  '生成后报告文件路径。只做生图，不运行 Shell 或脚本，不改项目文件。',
].join('\n');

function getPersonalCli() {
  const configuredCli = process.env.ORCA_PERSONAL_CODEX_EXE;
  if (configuredCli) {
    if (!isAbsolute(configuredCli) || !existsSync(configuredCli)) {
      throw new Error('ORCA_PERSONAL_CODEX_EXE 须指向本机官方 Codex 可执行文件。');
    }
    return configuredCli;
  }
  if (process.platform === 'win32') {
    const detected = execFileSync('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-Command',
      "$package = Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1; if ($package) { Join-Path $package.InstallLocation 'app/resources/codex.exe' }",
    ], { encoding: 'utf8', timeout: 15_000, windowsHide: true }).trim();
    if (detected && existsSync(detected)) return detected;
    return 'codex.exe';
  }
  return 'codex';
}

function generate(cwd, profile, brief, references) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !/^(CODEX_(HOME|THREAD_ID|MANAGED_.*|API_KEY)|OPENAI_.*|ORCA_.*)$/i.test(key),
  ));
  env.CODEX_HOME = profile;

  const result = spawnSync(getPersonalCli(), [
    '-c', 'forced_login_method=chatgpt', '-c', 'approval_policy=never',
    '-c', 'model_provider=openai', '-c', 'model_reasoning_effort=' + EFFORT,
    'exec', '--ignore-user-config', '--ephemeral', '--sandbox', 'read-only',
    '--skip-git-repo-check', '--model', MODEL, '--enable', 'image_generation',
    '--json', ...references.flatMap(reference => ['--image', reference]), '--', '-',
  ], {
    cwd, env, input: IMAGE_PROMPT + '\n\n<brief>\n' + brief + '\n</brief>\n',
    encoding: 'utf8', timeout: 240_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true,
  });
  if (result.error) throw result.error;
  const events = result.stdout.split(/\r?\n/).filter(line => line.trimStart().startsWith('{')).map(line => JSON.parse(line));
  const thread = events.find(event => event.type === 'thread.started')?.thread_id;
  const failed = events.find(event => event.type === 'turn.failed' || event.type === 'error');
  if (result.status !== 0 || failed || !events.some(event => event.type === 'turn.completed') || !/^[a-f0-9-]{36}$/i.test(thread ?? '')) {
    const details = failed?.error?.message ?? failed?.message ?? result.stderr.trim();
    throw new Error('个人 Codex 生图未完成。' + details);
  }

  const imagesRoot = join(profile, 'generated_images');
  const sessionPath = join(imagesRoot, thread);
  if (!existsSync(sessionPath)) throw new Error('本轮没有生成图片。');
  const imagesDir = realpathSync(sessionPath);
  const folderWithinRoot = relative(realpathSync(imagesRoot), imagesDir);
  if (folderWithinRoot.toLowerCase() !== thread.toLowerCase()) throw new Error('生成目录和会话不匹配。');

  const images = readdirSync(imagesDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && extname(entry.name).toLowerCase() === '.png');
  if (images.length !== 1) throw new Error('预期生成一张 PNG，本轮找到 ' + images.length + ' 张。');
  const generated = join(imagesDir, images[0].name);
  const resolved = relative(imagesDir, realpathSync(generated));
  if (!resolved || isAbsolute(resolved) || resolved.includes(sep) || resolved === '..') {
    throw new Error('图片路径超出会话目录。');
  }
  return generated;
}

function main([briefFile, outputFile, ...references]) {
  if (!briefFile || !outputFile || extname(outputFile).toLowerCase() !== '.png') {
    throw new Error('用法  node image.cjs "<UTF-8 生图派单>" "<输出.png>" [参考图 ...]');
  }
  const output = resolve(outputFile);
  if (existsSync(output)) throw new Error('输出文件已存在，请指定新文件名。');
  if (!statSync(dirname(output)).isDirectory()) throw new Error('输出目录不存在。');

  const briefInfo = statSync(briefFile);
  if (!briefInfo.isFile() || briefInfo.size > 20_000) throw new Error('请提供不超过 20 KB 的生图派单文件。');
  const brief = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(briefFile)).trim();
  if (!brief) throw new Error('生图派单为空。');

  const inputs = references.map(path => {
    const reference = realpathSync(path);
    if (!statSync(reference).isFile() || !/\.(png|jpe?g|webp)$/i.test(reference)) {
      throw new Error('参考图须为 PNG、JPEG 或 WebP 文件。');
    }
    return reference;
  });
  const configuredProfile = process.env.ORCA_PERSONAL_CODEX_HOME || join(homedir(), '.codex-personal');
  if (!isAbsolute(configuredProfile) || !existsSync(configuredProfile) || !statSync(configuredProfile).isDirectory()) {
    throw new Error('请先在独立目录完成个人 Codex 登录，再运行生图脚本。');
  }
  const profile = realpathSync(configuredProfile);
  const defaultProfile = join(homedir(), '.codex');
  if (existsSync(defaultProfile) && profile.toLowerCase() === realpathSync(defaultProfile).toLowerCase()) {
    throw new Error('请使用独立的个人 Codex 目录，例如 .codex-personal。');
  }
  const cwd = mkdtempSync(join(tmpdir(), 'orca-image-'));
  try {
    const image = generate(cwd, profile, brief, inputs);
    copyFileSync(image, output, constants.COPYFILE_EXCL);
    console.log('[生图模型] 个人 Codex / ' + MODEL + ' / ' + EFFORT);
    console.log('[图片] ' + output);
  } finally {
    rmdirSync(cwd);
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
