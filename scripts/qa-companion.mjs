import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});

const page = await browser.newPage({
  viewport: { width: 1440, height: 1008 },
  deviceScaleFactor: 1,
});

const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(error.message));

await page.goto("http://127.0.0.1:4176", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "陪伴", exact: true }).click();
await page.getByRole("button", { name: "说说心里话", exact: true }).waitFor();
await page.waitForFunction(() => {
  const image = document.querySelector(".reference-screen > img");
  return image?.src.includes("companion-screen.png") && image.complete && image.naturalWidth > 0;
});
await page.screenshot({ path: "qa-companion-replaced.png", fullPage: true });

await page.getByRole("button", { name: "说说心里话", exact: true }).click();
await page.locator(".composer input").waitFor();
await page.screenshot({ path: "qa-secondary-tablet-frame.png", fullPage: true });

await page.getByRole("button", { name: "陪伴", exact: true }).click();
await page.getByRole("button", { name: "回忆往事", exact: true }).click();
await page.locator(".memory-layout").waitFor();

await page.getByRole("button", { name: "陪伴", exact: true }).click();
await page.getByRole("button", { name: "今日提醒", exact: true }).click();
await page.locator(".reminder-card").waitFor();

await page.getByRole("button", { name: "陪伴", exact: true }).click();
await page.getByRole("button", { name: "继续五子棋", exact: true }).click();
await page.locator(".activity-grid").waitFor();

await page.getByRole("button", { name: "首页", exact: true }).click();
await page.getByRole("button", { name: "打开相册", exact: true }).click();
await page.locator(".photo-grid").waitFor();
await page.screenshot({ path: "qa-album.png", fullPage: true });
await page.getByRole("button", { name: "打开照片：科莫湖旅行合照", exact: true }).click();
await page.locator(".photo-detail-layout").waitFor();
await page.screenshot({ path: "qa-photo-detail.png", fullPage: true });

const comparison = await browser.newPage({ viewport: { width: 1800, height: 760 }, deviceScaleFactor: 1 });
const reference = readFileSync("C:\\Users\\LEGION\\AppData\\Local\\Temp\\codex-clipboard-45cd2c60-5f23-431d-a8d4-4054ef5bfa3e.png").toString("base64");
const detail = readFileSync("qa-photo-detail.png").toString("base64");
await comparison.setContent(`
  <style>
    body { margin: 0; padding: 24px; background: #dcecee; font-family: Arial, sans-serif; }
    main { display: grid; grid-template-columns: 1fr 1.7fr; gap: 24px; align-items: start; }
    section { background: white; padding: 14px; border-radius: 18px; }
    h2 { margin: 0 0 12px; color: #405054; font-size: 18px; }
    img { display: block; width: 100%; height: auto; object-fit: contain; }
  </style>
  <main>
    <section><h2>参考：回忆卡片的左图右文关系</h2><img src="data:image/png;base64,${reference}" /></section>
    <section><h2>实现：照片详情页</h2><img src="data:image/png;base64,${detail}" /></section>
  </main>
`);
await comparison.screenshot({ path: "qa-album-comparison.png", fullPage: true });

console.log(JSON.stringify({
  errors,
  tested: [
    "陪伴一级页替换",
    "说说心里话→聊天",
    "回忆往事→家庭回忆",
    "今日提醒→提醒列表",
    "继续五子棋→活动/游戏页",
    "首页相册→Apple Photos 风格图库",
    "相册照片→左图右文详情",
  ],
}, null, 2));

await browser.close();
