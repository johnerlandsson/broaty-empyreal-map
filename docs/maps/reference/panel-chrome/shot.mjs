// Screenshots the preview panel (.station) for each case × option, injecting the option's CSS.
// node shot.mjs <outdir> <cases.json>
import { webkit } from "/home/john/dev/mallard/node_modules/playwright/index.mjs";
import { readFileSync } from "node:fs";

const [outDir, casesFile] = process.argv.slice(2);
const { cases, options } = JSON.parse(readFileSync(casesFile, "utf8"));
const browser = await webkit.launch();
for (const c of cases) {
  for (const o of options) {
    const page = await browser.newPage({ viewport: { width: c.w ?? 380, height: (c.h ?? 600) + 30 }, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => console.error(c.name, o.name, String(e)));
    await page.goto(`http://127.0.0.1:8791/dev/preview.html${c.query}`);
    await page.waitForTimeout(c.wait ?? 2500);
    if (o.css) await page.addStyleTag({ content: o.css });
    if (c.click) for (const sel of c.click) await page.click(sel).catch(() => {});
    await page.waitForTimeout(400);
    const el = await page.$(".station");
    await el.screenshot({ path: `${outDir}/${c.name}-${o.name}.png` });
    await page.close();
  }
}
await browser.close();
console.log("done");
