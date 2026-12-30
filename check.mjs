import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
page.setDefaultTimeout(120000);
page.on("pageerror", console.error);
await page.goto("http://localhost:3000");
for (const width of [1440, 850, 390]) {
  await page.setViewportSize({ width, height: 960 });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/" + width + ".jpg" });
}
await browser.close();
