import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1008 }, deviceScaleFactor: 1 });
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(error.message));

await page.goto("http://127.0.0.1:4176", { waitUntil: "networkidle" });
await page.screenshot({ path: "qa-home.png", fullPage: true });

await page.getByRole("button", { name: "给老伴打电话", exact: true }).click();
await page.getByRole("heading", { name: "确认给“老伴”打电话吗？" }).waitFor();
await page.screenshot({ path: "qa-call-confirm.png", fullPage: true });
await page.getByRole("button", { name: "取消", exact: true }).click();
await page.getByRole("heading", { name: "确认给“老伴”打电话吗？" }).waitFor({ state: "detached" });

await page.getByRole("button", { name: "给老伴打电话", exact: true }).click();
await page.getByRole("button", { name: "确认呼叫", exact: true }).click();
await page.getByText("正在等待对方接听…").waitFor();
await page.screenshot({ path: "qa-call-waiting.png", fullPage: true });
await page.getByText("正在通话", { exact: true }).waitFor({ timeout: 5000 });
await page.screenshot({ path: "qa-phone-active.png", fullPage: true });
await page.getByRole("button", { name: "挂断并返回", exact: true }).click();
await page.getByRole("button", { name: "给老伴打电话", exact: true }).waitFor();

await page.getByRole("button", { name: "给老伴打视频", exact: true }).click();
await page.getByRole("heading", { name: "确认给“老伴”打视频通话吗？" }).waitFor();
await page.getByRole("button", { name: "确认呼叫", exact: true }).click();
await page.getByText("正在发起视频通话…").waitFor();
await page.getByText("视频通话中", { exact: true }).waitFor({ timeout: 5000 });
await page.screenshot({ path: "qa-video-active.png", fullPage: true });
await page.getByRole("button", { name: "挂断并返回", exact: true }).click();
await page.getByRole("button", { name: "给老伴打视频", exact: true }).waitFor();

await page.getByRole("button", { name: "陪伴", exact: true }).click();
await page.getByRole("heading", { name: "今天想一起做点什么？" }).waitFor();
await page.screenshot({ path: "qa-companion.png", fullPage: true });

await page.getByRole("button", { name: "陪我聊聊" }).first().click();
await page.getByPlaceholder("输入想说的话，也可以直接按住说话").fill("今天心情很好");
await page.getByRole("button", { name: "发送" }).click();
await page.getByText("我在听。慢慢说就好，我会一直陪着您。").waitFor();
await page.screenshot({ path: "qa-chat.png", fullPage: true });

await page.getByRole("button", { name: "健康", exact: true }).click();
await page.getByRole("button", { name: "查看血压" }).click();
await page.getByRole("heading", { name: "血压详情" }).waitFor();
await page.getByRole("button", { name: "记录一次血压" }).click();
await page.getByRole("heading", { name: "记录血压" }).waitFor();

await page.getByRole("button", { name: "家庭", exact: true }).click();
await page.getByRole("button", { name: "查看留言" }).click();
await page.getByRole("heading", { name: "家庭留言" }).waitFor();

const comparison = await browser.newPage({ viewport: { width: 1800, height: 680 }, deviceScaleFactor: 1 });
const source = readFileSync("public/assets/health.png").toString("base64");
const implementation = readFileSync("qa-companion.png").toString("base64");
await comparison.setContent(`
  <style>
    body { margin: 0; padding: 24px; background: #dcecee; font-family: Arial, sans-serif; }
    main { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    section { background: white; padding: 14px; border-radius: 18px; }
    h2 { margin: 0 0 12px; font-size: 18px; color: #405054; }
    img { display: block; width: 100%; aspect-ratio: 2048/1434; object-fit: contain; }
  </style>
  <main>
    <section><h2>视觉体系参考：健康一级页</h2><img src="data:image/png;base64,${source}" /></section>
    <section><h2>新增实现：陪伴一级页</h2><img src="data:image/png;base64,${implementation}" /></section>
  </main>
`);
await comparison.screenshot({ path: "qa-comparison.png", fullPage: true });

const callComparison = await browser.newPage({ viewport: { width: 1800, height: 680 }, deviceScaleFactor: 1 });
const homeSource = readFileSync("public/assets/home.png").toString("base64");
const callConfirm = readFileSync("qa-call-confirm.png").toString("base64");
await callComparison.setContent(`
  <style>
    body { margin: 0; padding: 24px; background: #dcecee; font-family: Arial, sans-serif; }
    main { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    section { background: white; padding: 14px; border-radius: 18px; }
    h2 { margin: 0 0 12px; font-size: 18px; color: #405054; }
    img { display: block; width: 100%; aspect-ratio: 2048/1434; object-fit: contain; }
  </style>
  <main>
    <section><h2>视觉体系参考：首页通话模块</h2><img src="data:image/png;base64,${homeSource}" /></section>
    <section><h2>新增实现：通话确认弹窗</h2><img src="data:image/png;base64,${callConfirm}" /></section>
  </main>
`);
await callComparison.screenshot({ path: "qa-call-comparison.png", fullPage: true });

console.log(JSON.stringify({
  viewport: await page.viewportSize(),
  consoleErrors,
  tested: [
    "一级页导航：首页→陪伴",
    "陪伴→聊天→发送消息并收到回复",
    "健康→血压详情→记录血压",
    "家庭→家庭留言",
    "首页→电话确认→取消",
    "首页→电话确认→呼叫等待→通话→挂断返回首页",
    "首页→视频确认→呼叫等待→视频通话→挂断返回首页",
  ],
}, null, 2));

await browser.close();
