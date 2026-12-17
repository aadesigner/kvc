/**
 * Renders the branded share card (1200x630) for en / ru / ar and writes
 * public/seo/og/home-<lang>.webp. Every page without its own card falls back to these.
 *
 * Usage: node scripts/generate-og-cards.mjs
 * Needs a local Chromium-family browser (Edge/Chrome). Override with OG_BROWSER=<path>.
 * Needs network once for Google Fonts (Manrope, Noto Sans Arabic).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compressOgWebp } from "./seo-og-compress.mjs";

const dir = dirname(fileURLToPath(import.meta.url));
const outDir = join(dir, "..", "public", "seo", "og");
mkdirSync(outDir, { recursive: true });

const BROWSERS = [
  process.env.OG_BROWSER,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) throw new Error("No Chromium-family browser found (set OG_BROWSER)");

const CARDS = {
  en: {
    dir: "ltr",
    h1Size: 58,
    eyebrow: "Korean VIN check",
    h1: "The Korean insurance file, by VIN.",
    h1b: "Not the listing photos.",
    lead: "Accidents, repairs, owners, plates, mileage and rental use — before you pay the seller.",
    sample: "Sample report",
    rows: [
      ["ok", "Accidents & repairs"],
      ["warn", "Mileage readings"],
      ["ok", "Owners & plates"],
      ["ok", "Rental / taxi use"],
      ["bad", "Total-loss flags"],
    ],
    tags: { ok: "Clear", warn: "Review", bad: "Flagged" },
  },
  ru: {
    dir: "ltr",
    h1Size: 46,
    eyebrow: "Проверка корейского VIN",
    h1: "Корейское страховое дело, по VIN.",
    h1b: "Не фото из объявления.",
    lead: "ДТП, ремонт, владельцы, номера, пробег и прокат — до оплаты продавцу.",
    sample: "Пример отчёта",
    rows: [
      ["ok", "ДТП и ремонт"],
      ["warn", "Пробег"],
      ["ok", "Владельцы и номера"],
      ["ok", "Прокат / такси"],
      ["bad", "Признаки тотала"],
    ],
    tags: { ok: "Чисто", warn: "Проверить", bad: "Есть риск" },
  },
  ar: {
    dir: "rtl",
    h1Size: 44,
    eyebrow: "فحص VIN الكوري",
    h1: "ملف التأمين الكوري، برقم VIN.",
    h1b: "ليس صور الإعلان.",
    lead: "الحوادث والإصلاحات والملاك واللوحات والمسافة المقطوعة والتأجير — قبل أن تدفع للبائع.",
    sample: "نموذج تقرير",
    rows: [
      ["ok", "الحوادث والإصلاحات"],
      ["warn", "المسافة المقطوعة"],
      ["ok", "الملاك واللوحات"],
      ["ok", "التأجير / التاكسي"],
      ["bad", "مؤشرات الخسارة الكلية"],
    ],
    tags: { ok: "سليم", warn: "راجِع", bad: "تحذير" },
  },
};

const ICON = {
  ok: `<svg viewBox="0 0 24 24" fill="none" stroke="#12A26B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" fill="none" stroke="#D98E04" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/></svg>`,
  bad: `<svg viewBox="0 0 24 24" fill="none" stroke="#E63946" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7l10 10M17 7L7 17"/></svg>`,
};

const LOGO = `<svg viewBox="0 0 40 40" width="46" height="46"><circle cx="20" cy="20" r="18" fill="#2F5BEA"/><path d="M2 20 A18 18 0 0 1 38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20 Z" fill="#E63946"/><path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#F5B83D" stroke-width="1.1" stroke-dasharray="2.2 2.2"/></svg>`;

function html(lang) {
  const c = CARDS[lang];
  const rows = c.rows
    .map(
      ([k, label]) => `<li class="${k}"><i>${ICON[k]}</i><span>${label}</span><b>${c.tags[k]}</b></li>`,
    )
    .join("");
  return `<!doctype html><html lang="${lang}" dir="${c.dir}"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=JetBrains+Mono:wght@700&family=Noto+Sans+Arabic:wght@500;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:"Manrope","Noto Sans Arabic",system-ui,sans-serif;color:#fff;background:#0B1020;position:relative}
.bg{position:absolute;inset:0;background:
  radial-gradient(620px 420px at 88% 8%,rgba(47,91,234,.55),transparent 70%),
  radial-gradient(520px 380px at 70% 105%,rgba(124,77,255,.35),transparent 70%),
  radial-gradient(480px 360px at 0% 100%,rgba(18,162,107,.25),transparent 70%)}
.grid{position:absolute;inset:0;opacity:.5;background-image:radial-gradient(rgba(255,255,255,.14) 1px,transparent 1.2px);background-size:28px 28px;-webkit-mask-image:linear-gradient(115deg,transparent 25%,#000 90%);mask-image:linear-gradient(115deg,transparent 25%,#000 90%)}
.wrap{position:absolute;inset:0;padding:64px 72px;display:flex;gap:40px;align-items:center;justify-content:space-between}
.col{flex:1;min-width:0;display:flex;flex-direction:column;height:100%;justify-content:space-between}
.brand{display:flex;align-items:center;gap:14px;font-weight:800;font-size:34px;letter-spacing:-.02em;direction:ltr}
.brand em{font-style:normal;color:#7AA2FF}
.eyebrow{display:inline-flex;align-self:flex-start;margin-bottom:20px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);font:700 15px "JetBrains Mono","Manrope",monospace;letter-spacing:.12em;text-transform:uppercase;color:#CFE0FF}
[dir=rtl] .eyebrow{letter-spacing:0;font-family:"Noto Sans Arabic",sans-serif;font-size:18px;text-transform:none}
h1{font-size:var(--h1,58px);line-height:1.08;letter-spacing:-.035em;font-weight:800}
[dir=rtl] h1{letter-spacing:0;line-height:1.3}
[dir=rtl] .brand{justify-content:flex-end}
h1 span{display:block;color:#7CE3B6}
.lead{margin-top:22px;max-width:560px;font-size:24px;line-height:1.5;color:#B6C0D9;font-weight:500}
.url{font:700 20px "JetBrains Mono",monospace;color:#8C97B5;direction:ltr;align-self:flex-start}
[dir=rtl] .url{align-self:flex-start}
.card{flex:none;width:404px;border-radius:26px;background:#fff;color:#0B1020;padding:22px 22px 14px;box-shadow:0 40px 80px -30px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.4);transform:rotate(-2.5deg)}
[dir=rtl] .card{transform:rotate(2.5deg)}
.ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.ch b{font:700 13px "JetBrains Mono",monospace;letter-spacing:.06em;color:#5B6586;direction:ltr}
.ch u{text-decoration:none;font-weight:800;font-size:13px;padding:5px 12px;border-radius:999px;background:#EAF0FF;color:#2F5BEA}
.card ul{list-style:none;padding:0;display:grid}
.card li{display:flex;align-items:center;gap:14px;padding:15px 0;border-top:1px solid #E8ECF5;font-weight:700;font-size:20px}
.card li span{flex:1}
.card li i{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;flex:none}
.card li i svg{width:20px;height:20px}
.card li.ok i{background:#E6F7EF}.card li.warn i{background:#FFF3DB}.card li.bad i{background:#FDE8EA}
.card li b{font-size:13px;font-weight:800;padding:5px 11px;border-radius:999px}
.card li.ok b{background:#E6F7EF;color:#0E7A52}.card li.warn b{background:#FFF3DB;color:#9A6200}.card li.bad b{background:#FDE8EA;color:#C0262F}
</style></head><body style="--h1:${c.h1Size}px">
<div class="bg"></div><div class="grid"></div>
<div class="wrap">
  <div class="col">
    <div class="brand">${LOGO}<span>KoreaVIN<em>Check</em></span></div>
    <div>
      <div class="eyebrow">${c.eyebrow}</div>
      <h1>${c.h1}<span>${c.h1b}</span></h1>
      <p class="lead">${c.lead}</p>
    </div>
    <div class="url">koreavincheck.com</div>
  </div>
  <div class="card">
    <div class="ch"><b>KMHXX00XXXX000001</b><u>${c.sample}</u></div>
    <ul>${rows}</ul>
  </div>
</div></body></html>`;
}

const port = 9400 + Math.floor(Math.random() * 400);
const userDir = mkdtempSync(join(tmpdir(), "og-card-"));
const proc = spawn(
  browser,
  [
    `--remote-debugging-port=${port}`,
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    `--user-data-dir=${userDir}`,
    "--window-size=1200,630",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break;
    } catch {
      /* retry */
    }
    await sleep(250);
  }
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result ?? m.error);
      pending.delete(m.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });

  for (const lang of Object.keys(CARDS)) {
    const tmp = join(userDir, `card-${lang}.html`);
    writeFileSync(tmp, html(lang), "utf8");
    await send("Page.navigate", { url: `file:///${tmp.replace(/\\/g, "/")}` });
    await sleep(1500);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>true)", awaitPromise: true });
    await sleep(600);
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
    await compressOgWebp(Buffer.from(shot.data, "base64"), join(outDir, `home-${lang}.webp`));
    console.log(`Wrote public/seo/og/home-${lang}.webp`);
  }
  ws.close();
} finally {
  proc.kill();
}
