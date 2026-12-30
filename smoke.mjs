import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(60000);
  const url = process.env.TEST_URL || "http://localhost:3000";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Toggle color theme");
  await p.waitForSelector("html.dark");
  await click("Contact Me");
  await p.keyboard.press("Escape");
  const d = p.waitForEvent("download");
  await click("Download Resume");
  assert.equal((await d).suggestedFilename(), "Resume.pdf");
  await p.goto(url + "/admin");
  await p.getByLabel("Childhood story").fill("Preview text");
  await click("+ Add entry");
  await p.getByLabel("Title", { exact: true }).fill("Test entry");
  await click("Save changes");
  await p.getByText("Saved in this browser.").waitFor();
  await p.goto(url + "/about");
  await p.getByText("Preview text").waitFor();
  await p.goto(url);
  await p.getByText("Test entry").click();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 840 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow at " + width,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Smoke tests passed");
} finally {
  await b.close();
}
