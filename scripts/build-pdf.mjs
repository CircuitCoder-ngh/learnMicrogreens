/*
 * Build the printable booklets from docs/index.html.
 *
 *   npm run pdf              both paper sizes
 *   npm run pdf:letter       half-letter pages, folded booklet on US Letter
 *   npm run pdf:a4           A5 pages, folded booklet on A4
 *
 * For each paper size it writes two files to docs/pdf/:
 *   roots-in-water-<page>.pdf          reading copy: one booklet page per PDF page
 *   roots-in-water-booklet-<sheet>.pdf ready to fold: two pages per sheet side, in
 *                                      saddle-stitch order. Print double-sided,
 *                                      flip on the short edge, fold in half, staple.
 *   roots-in-water-booklet-<sheet>-1-fronts.pdf, -2-backs.pdf, -2-backs-reversed.pdf
 *                                      the same booklet split for printers that
 *                                      print on one side only (see README).
 *
 * How it works: Chromium prints the page twice. The first pass finds which page
 * each chapter and plant profile starts on, and how many pages there are. The
 * second pass fills in the page numbers on the contents page and the plant
 * finder, and adds blank "Notes" pages so the total is a multiple of 4, which a
 * folded booklet needs. It warns if a plant profile no longer fits its two pages.
 */
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs", "pdf");
const PT = 72; // points per inch

const PAPERS = {
  letter: {
    label: "half-letter on US Letter",
    pageCSS: "5.5in 8.5in", page: [5.5 * PT, 8.5 * PT], sheet: [11 * PT, 8.5 * PT],
    read: "roots-in-water-half-letter.pdf", booklet: "roots-in-water-booklet-letter.pdf",
    css: "",
  },
  a4: {
    label: "A5 on A4",
    pageCSS: "148mm 210mm", page: [419.53, 595.28], sheet: [841.89, 595.28],
    read: "roots-in-water-a5.pdf", booklet: "roots-in-water-booklet-a4.pdf",
    css: `
      .cover, .back-cover, .cover svg, .back-cover svg { width: 148mm !important; height: 210mm !important; }
      .inside-cover { min-height: 6.9in !important; }
      .notes-page { height: 6.95in !important; }
      .notes-page .lines { height: 6.3in !important; }
    `,
  },
};

const arg = (process.argv.find((a) => a.startsWith("--paper=")) || "--paper=all").split("=")[1];
const papers = arg === "all" ? Object.keys(PAPERS) : [arg];
for (const p of papers) if (!PAPERS[p]) { console.error(`Unknown paper "${p}". Use letter, a4 or all.`); process.exit(1); }

async function pageTexts(buf) {
  const doc = await getDocument({ data: new Uint8Array(buf), useSystemFonts: false, verbosity: 0 }).promise;
  const texts = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    texts.push(tc.items.map((it) => it.str.trim()).filter(Boolean));
  }
  await doc.destroy();
  return texts;
}

async function printPdf(page, extra = {}) {
  return page.pdf({ preferCSSPageSize: true, printBackground: true, outline: true, tagged: true, ...extra });
}

async function impose(readBuf, paper) {
  const src = await PDFDocument.load(readBuf);
  const n = src.getPageCount();
  if (n % 4) throw new Error(`Page count ${n} is not a multiple of 4`);
  const out = await PDFDocument.create();
  const pages = await out.embedPages(src.getPages());
  const [sw, sh] = paper.sheet, [pw] = paper.page;
  const side = (left, right) => {
    const s = out.addPage([sw, sh]);
    s.drawPage(pages[left], { x: 0, y: 0, width: pw, height: sh });
    s.drawPage(pages[right], { x: sw - pw, y: 0, width: pw, height: sh });
  };
  for (let i = 0; i < n / 4; i++) {
    side(n - 1 - 2 * i, 2 * i);       // front of sheet i
    side(2 * i + 1, n - 2 - 2 * i);   // back of sheet i
  }
  out.setTitle("Roots in Water: a practical guide to simple hydroponics (fold-ready booklet)");
  out.setSubject("Print double-sided, flip on the short edge, fold in half and staple.");
  out.setCreator("Roots in Water build script");
  return out.save();
}

// For printers that cannot print on both sides: the fold-ready booklet split
// into its fronts and its backs. Page N of each file is sheet N; the reversed
// backs file starts from the last sheet, for when the reloaded pile is the
// other way up.
async function splitForManualDuplex(bookletBytes, paper) {
  const src = await PDFDocument.load(bookletBytes);
  const sheets = src.getPageCount() / 2;
  const base = paper.booklet.replace(/\.pdf$/, "");
  const parts = [
    [`${base}-1-fronts.pdf`, "fronts (print first)", (i) => 2 * i],
    [`${base}-2-backs.pdf`, "backs, first sheet first", (i) => 2 * i + 1],
    [`${base}-2-backs-reversed.pdf`, "backs, last sheet first", (i) => 2 * (sheets - 1 - i) + 1],
  ];
  const names = [];
  for (const [name, what, pick] of parts) {
    const out = await PDFDocument.create();
    const pages = await out.copyPages(src, Array.from({ length: sheets }, (_, i) => pick(i)));
    pages.forEach((pg) => out.addPage(pg));
    out.setTitle(`Roots in Water: fold-ready booklet, ${what}`);
    out.setSubject("For printers without two-sided printing. See README: Print on a one-sided printer.");
    out.setCreator("Roots in Water build script");
    await writeFile(path.join(OUT, name), await out.save());
    names.push(name);
  }
  return names;
}

async function build(browser, port, key) {
  const paper = PAPERS[key];
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://localhost:${port}/`, { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.ready === "1", null, { timeout: 30000 });
  if (errors.length) throw new Error(`Page errors: ${errors.join("; ")}`);
  await page.emulateMedia({ media: "print" });
  await page.addStyleTag({ content: `@page { size: ${paper.pageCSS}; } ${paper.css}` });

  // Pass 1: find where each chapter and plant profile starts, and the page count.
  const chapters = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".chapter[id]")).map((c) => ({ id: c.id, label: c.querySelector(".chapter-no").textContent.trim() }))
  );
  const ids = chapters.map((c) => c.id);
  // Each plant profile is found by its Latin name, which only its first page shows.
  const plants = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".profile[id]")).map((p) => ({ id: p.id, name: p.querySelector("h3").textContent.trim(), mark: p.dataset.mark }))
  );
  const measure = async () => {
    const texts = await pageTexts(await printPdf(page));
    const pageOf = {};
    for (const { id, label } of chapters) {
      const i = texts.findIndex((items) => items.includes(label));
      if (i < 0) throw new Error(`Could not find "${label}" (${id}) in the first pass`);
      pageOf[id] = i + 1;
    }
    const joined = texts.map((items) => items.join(" ").replace(/\s+/g, " "));
    for (const { id, mark } of plants) {
      const i = joined.findIndex((t) => t.includes(mark));
      if (i < 0) throw new Error(`Could not find the profile for "${mark}" (${id}) in the first pass`);
      pageOf[id] = i + 1;
    }
    return { texts, pageOf };
  };
  let { texts, pageOf } = await measure();

  // The profiles are two-page spreads, so the first must start on a left-hand
  // (even) page. Chromium ignores `break-before: left`, so if it would not, add a
  // lined "Plant notes" page in front of it and measure again.
  if (plants.length && pageOf[plants[0].id] % 2) {
    await page.evaluate(() => {
      const extra = document.querySelector("[data-notes-template]").cloneNode(true);
      extra.removeAttribute("data-notes-template");
      extra.querySelector("h2").textContent = "Plant notes";
      document.querySelector(".profile-zone").before(extra);
    });
    ({ texts, pageOf } = await measure());
  }

  // Every profile should fill exactly two facing pages: left page even, the next one two pages on.
  const warnings = [];
  plants.forEach(({ id, name }, k) => {
    const start = pageOf[id];
    const next = k + 1 < plants.length ? pageOf[plants[k + 1].id] : pageOf[ids[ids.indexOf("plants") + 1]];
    if (start % 2) warnings.push(`${name} starts on right-hand page ${start}`);
    if (next - start !== 2) warnings.push(`${name} takes ${next - start} pages instead of 2: shorten its text in data.js`);
  });
  const pad = (4 - (texts.length % 4)) % 4;

  // Pass 2: contents page numbers and padding pages.
  await page.evaluate(({ pageOf, pad }) => {
    document.querySelectorAll("[data-contents] li[data-for]").forEach((li) => {
      li.querySelector(".p").textContent = pageOf[li.dataset.for] || "";
    });
    document.querySelectorAll("[data-page-for]").forEach((el) => {
      el.textContent = pageOf[el.dataset.pageFor] || "";
    });
    const tpl = document.querySelector("[data-notes-template]");
    for (let i = 0; i < pad; i++) tpl.after(tpl.cloneNode(true));
  }, { pageOf, pad });
  const finalBuf = await printPdf(page);

  const doc = await PDFDocument.load(finalBuf);
  doc.setTitle("Roots in Water: a practical guide to simple hydroponics");
  doc.setSubject("Growing greens, herbs and microgreens in simple hydroponic systems");
  doc.setKeywords(["hydroponics", "Kratky", "deep water culture", "microgreens", "lettuce", "herbs"]);
  doc.setCreator("Roots in Water build script");
  const readBytes = await doc.save();
  const count = doc.getPageCount();
  if (count % 4) throw new Error(`${paper.read}: ${count} pages is not a multiple of 4; the padding changed the layout`);

  await writeFile(path.join(OUT, paper.read), readBytes);
  const bookletBytes = await impose(readBytes, paper);
  await writeFile(path.join(OUT, paper.booklet), bookletBytes);
  const manual = await splitForManualDuplex(bookletBytes, paper);
  await page.close();
  console.log(`${paper.label}: ${count} pages (${pad} notes page${pad === 1 ? "" : "s"} added)`);
  console.log(`  docs/pdf/${paper.read}\n  docs/pdf/${paper.booklet}`);
  for (const f of manual) console.log(`  docs/pdf/${f}`);
  console.log(`  chapters start on pages: ${ids.map((id) => `${id} ${pageOf[id]}`).join(", ")}`);
  console.log(`  plant profiles start on pages: ${plants.map(({ id }) => pageOf[id]).join(", ")}`);
  for (const w of warnings) console.warn(`  WARNING: ${w}`);
}

await mkdir(OUT, { recursive: true });
const server = createServer().listen(0);
const port = server.address().port;
const browser = await chromium.launch();
try {
  for (const key of papers) await build(browser, port, key);
} finally {
  await browser.close();
  server.close();
}
