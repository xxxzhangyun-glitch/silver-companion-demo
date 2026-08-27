import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const fragment = readFileSync(
  "C:\\Users\\LEGION\\.codex\\visualizations\\2026\\07\\29\\019faf67-dd4b-7f70-bfdf-8816204bc8bc\\design-iteration-layout.html",
  "utf8",
);

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
await page.setContent(`
  <style>
    :root {
      --foreground: #28363a;
      --muted-foreground: #738286;
      --primary: #38bdb5;
      --muted: #edf7f7;
      --border: #cfe5e4;
    }
    body { margin: 0; padding: 52px 64px; background: #ffffff; font-family: "Microsoft YaHei", Arial, sans-serif; }
  </style>
  ${fragment}
`);
await page.waitForTimeout(800);
await page.screenshot({ path: "D:\\data\\Desktop\\老年人APP\\design-iteration-layout.png", fullPage: true });
await browser.close();
