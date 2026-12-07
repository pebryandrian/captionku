// Ambil screenshot untuk README: desktop terang, desktop gelap, dan mobile.
// Menjalankan alur nyata (isi form, generate) agar hasil terlihat hidup.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.SHOT_BASE ?? "https://captionku-one.vercel.app";
const OUT = "public";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function newPage(width, height, dark) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    colorScheme: dark ? "dark" : "light",
    locale: "id-ID",
  });
  await context.addInitScript((isDark) => {
    try {
      localStorage.setItem("captionku:theme", isDark ? "dark" : "light");
    } catch {}
  }, dark);
  const page = await context.newPage();
  return { context, page };
}

async function fillAndGenerate(page) {
  await page.getByRole("button", { name: /Coba contoh/i }).click();
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: /Buat caption/i }).click();

  // Tunggu kartu hasil muncul.
  await page.waitForFunction(
    () => document.querySelectorAll("article").length >= 3,
    { timeout: 90_000 },
  );
  await page.waitForTimeout(1200);
}

// 1) Desktop terang — tampilan hasil
{
  const { context, page } = await newPage(1440, 1100, false);
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90_000 });
  await fillAndGenerate(page);
  await page.locator("#hasil").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/screenshot-desktop.png`, fullPage: false });
  console.log("ok: screenshot-desktop.png");

  // Hero + form untuk gambar kedua
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/screenshot-form.png`, fullPage: false });
  console.log("ok: screenshot-form.png");
  await context.close();
}

// 2) Desktop gelap
{
  const { context, page } = await newPage(1440, 1100, true);
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90_000 });
  await fillAndGenerate(page);
  await page.locator("#hasil").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/screenshot-dark.png`, fullPage: false });
  console.log("ok: screenshot-dark.png");
  await context.close();
}

// 3) Mobile
{
  const { context, page } = await newPage(390, 844, false);
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90_000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/screenshot-mobile.png`, fullPage: false });
  console.log("ok: screenshot-mobile.png");

  await fillAndGenerate(page);
  await page.locator("#hasil").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/screenshot-mobile-hasil.png`, fullPage: false });
  console.log("ok: screenshot-mobile-hasil.png");
  await context.close();
}

await browser.close();
console.log("SELESAI");
