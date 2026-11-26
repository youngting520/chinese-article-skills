const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function loadPlaywright() {
  const bundled = path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules');
  try {
    const location = require.resolve('playwright', { paths: [process.cwd(), __dirname, bundled] });
    return require(location);
  } catch {
    throw new Error('当前环境找不到 Playwright。可用已有浏览器按 SKILL.md 的步骤检查。');
  }
}

async function main() {
  const [input, ...extra] = process.argv.slice(2);
  if (!input || extra.length) throw new Error('用法：node scripts/check-web.cjs "HTML 文件路径或文章网址"');
  const url = /^(https?:|file:)\/\//i.test(input) ? new URL(input) : pathToFileURL(path.resolve(input));
  const source = fs.readFileSync(path.join(__dirname, 'inspect-layout.js'), 'utf8');
  const { chromium } = loadPlaywright();
  const installedBrowser = fs.existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' };
  const browser = await chromium.launch({ headless: true, ...installedBrowser });
  try {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width === 390, hasTouch: width === 390 });
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 25000 });
      if (response && response.status() >= 400) throw new Error('页面返回 HTTP ' + response.status());
      const loaded = await page.waitForLoadState('load', { timeout: 5000 }).then(() => true, () => false);
      const settled = await page.evaluate(async () => {
        const animations = document.getAnimations().filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime));
        return Promise.race([
          Promise.allSettled([document.fonts.ready, ...animations.map(a => a.finished)]).then(() => true),
          new Promise(resolve => setTimeout(() => resolve(false), 3000))
        ]);
      });
      const layout = await page.evaluate('(' + source.trim() + ')()');
      console.log(JSON.stringify({ url: page.url(), requestedWidth: width, loaded, settled, ...layout }));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
