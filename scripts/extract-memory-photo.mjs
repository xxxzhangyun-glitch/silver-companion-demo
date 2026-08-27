import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 720, height: 560 }, deviceScaleFactor: 1 });

await page.goto("http://127.0.0.1:4176", { waitUntil: "networkidle" });
await page.setContent(`
  <style>html,body{margin:0;background:#fff}canvas{display:block;width:720px;height:560px}</style>
  <canvas width="720" height="560"></canvas>
`);

await page.evaluate(async () => {
  const image = new Image();
  image.src = "/assets/family.png";
  await image.decode();
  const canvas = document.querySelector("canvas");
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, 720, 560);
  context.drawImage(image, 895, 960, 800, 650, 0, 0, 720, 560);
});

await page.locator("canvas").screenshot({ path: "public/assets/lake-memory.png" });
await browser.close();
