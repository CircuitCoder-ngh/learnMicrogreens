# Roots in Water

A practical, illustrated guidebook to growing greens, herbs and microgreens in simple hydroponic systems: Kratky, deep water culture, wick and microgreen mats.

**Read it online:** https://circuitcoder-ngh.github.io/learnMicrogreens/

It is one source that becomes two things:

- **A website** in `docs/`, ready for GitHub Pages, with a sticky table of contents, a plant finder and jump bar, hover details on the charts, and calculators for nutrient doses, EC/ppm and microgreen seed.
- **Printable booklets** in `docs/pdf/`, built from the same page, so the web and print versions always match.

## What's inside

1. How hydroponics works
2. Choose a simple system (Kratky, DWC, wick, mats, with cross-section diagrams)
3. Build your first system (shopping list, step-by-step builds)
4. Start seeds and cuttings
5. Mix and manage the solution (EC, pH, nutrient availability, top-up rules, oxygen vs temperature)
6. Light and temperature (DLI lookup table, climate targets)
7. Plant profiles: a plant finder, charts comparing all 16 plants, then two facing pages for each plant
8. Microgreens on mats: 11 varieties with seed rates and timelines
9. Routine care checklists
10. Troubleshooting with an illustrated symptom guide
11. Grow log sheets, conversions and glossary

### The plant profiles

Each plant gets a two-page spread, made to be checked quickly and often:

- **Left page:** pH, EC, air temperature and light targets; a timeline in weeks; which systems suit it and which plants can share its tub; problems to watch for; varieties.
- **Right page:** the three stages, numbered and colored to match the timeline. **Start** covers sowing, depth, sprouting time and temperature, and when to move it. **Grow** covers feeding strength, spacing, net cup size and water use. **Harvest** covers when, how, how long it keeps producing, and storage. Then a line to write in your own dates.

On the website the plant finder at the top of chapter 7 links to every plant, and a bar of plant names stays at the top of the screen while you scroll through the profiles. Every plant has its own link, such as `#plant-basil`, so you can bookmark the ones you grow. **Print this plant** prints one profile on a single landscape sheet of US Letter, to keep next to your setup. In the printed booklet, the finder on the chapter's first page lists the page number for each plant.

Color means the same thing everywhere: **blue** is water and nutrient solution, **green** is the plant and its growth, **magenta** is grow light.

## Publish on GitHub Pages

1. Create a repository on GitHub and push this folder to it:
   ```sh
   git init
   git add .
   git commit -m "Roots in Water guidebook"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. On GitHub, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/docs**, and save.
3. After a minute the site is live at `https://<you>.github.io/<repo>/`.

The site is plain HTML, CSS and JavaScript with self-hosted fonts. There is no build step for the web version.

## The PDFs

| File | Use it for |
|---|---|
| `docs/pdf/roots-in-water-half-letter.pdf` | Reading on screen, or printing with your PDF reader's *Booklet* option. 5.5 × 8.5 in pages. |
| `docs/pdf/roots-in-water-booklet-letter.pdf` | **Ready to fold.** Two pages per side of US Letter, already in booklet order. |
| `docs/pdf/roots-in-water-a5.pdf` | Reading copy with A5 pages. |
| `docs/pdf/roots-in-water-booklet-a4.pdf` | **Ready to fold** on A4. |
| `docs/pdf/...-1-fronts.pdf`, `...-2-backs.pdf`, `...-2-backs-reversed.pdf` | The ready-to-fold booklets split for printers that print on one side only. See below. |

To print the ready-to-fold file: print **double-sided**, **flip on short edge**, at **actual size** (not "fit to page"). Stack the sheets in order, fold the stack in half, and staple along the fold. The booklet is 18 sheets (US Letter) or 19 sheets (A4), which a long-reach stapler handles. Without one, open a regular stapler flat over a piece of cardboard and bend the staple ends by hand, or split it into two booklets.

### Print on a one-sided printer

If your printer cannot print on both sides, use the fold-ready booklet split into three files (US Letter shown; the A4 files are the same with `a4` in the name):

| File | What it holds |
|---|---|
| `roots-in-water-booklet-letter-1-fronts.pdf` | The front of every sheet |
| `roots-in-water-booklet-letter-2-backs.pdf` | The back of every sheet, first sheet first |
| `roots-in-water-booklet-letter-2-backs-reversed.pdf` | The same backs, last sheet first |

Print at actual size, with the same settings both times. Page N of the fronts and backs files is sheet N, so you can reprint a spoiled sheet on its own.

1. **Test with one sheet.** On the top sheet in the tray, pencil a small X in a corner at the end that goes into the printer first, on the side facing you. Print page 1 of the fronts file. Put the same sheet back turned over end to end, like turning a notepad page: the X now faces away from you, at the end that goes in last. Print page 1 of the backs file. Fold it with the cover outside: the cover and page 2 should be back to back, both the right way up. If page 2 is upside down, reload with the other end going in first for the real run.
2. **Print the fronts.** Load 18 sheets (19 for A4), pencil the X on the top sheet again, and print the whole fronts file. Let inkjet ink dry for a few minutes.
3. **Print the backs.** Turn the whole pile over end to end, as in the test, without shuffling it, and load it. If the cover sheet is now on top (the sheet the printer takes first), print the backs file. If it is at the bottom, print the backs-reversed file.
4. **Fold and staple.** Stack the sheets with the cover sheet outside and pages 36 and 37 (38 and 39 for A5) in the middle, fold in half, and staple along the fold.

If the printer pulls in two sheets at once on the second pass, fan the pile and load it a few sheets at a time, printing the matching pages of the backs file (for example 1–6, then 7–12, then 13–18).

### Rebuild the PDFs after editing

Requires [Node.js](https://nodejs.org/) 18 or newer.

```sh
npm install
npx playwright install chromium   # first time only
npm run pdf                       # both sizes; or npm run pdf:letter / npm run pdf:a4
```

The script prints the page in headless Chromium, first to find where each chapter and plant profile starts, then again with the contents page and plant finder numbered and blank "Notes" pages added so the total is a multiple of 4. If the first plant profile would land on a right-hand page, it adds a lined "Plant notes" page in front so every profile is a facing spread. It then makes the fold-ready version.

It prints a **warning** if a plant profile no longer fits its two pages, which can happen after you lengthen its text in `data.js`. Shorten that plant's text until the warning goes away.

## Edit the guide

| To change | Edit |
|---|---|
| Plant targets, timings, how-to text; microgreen rates; which plants share a tub | `docs/assets/js/data.js` (every chart, table and profile reads from it; the comments at the top list every field) |
| Chapter text | `docs/index.html` |
| Colors, type, page size, print layout | `docs/assets/css/guide.css` |
| Diagrams and plant drawings | `docs/assets/js/art.js` |
| Charts and tables | `docs/assets/js/charts.js` |

Preview locally with `npm run serve`, then open http://localhost:8080. Opening `docs/index.html` directly from disk also works.

## A note on the numbers

pH, EC, temperature, light and timing ranges are practical starting points compiled from university controlled-environment agriculture guides and common grower references. Published values vary between sources. Your nutrient maker's feed chart and your own plants come first.

## Credits

Typeface: [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) by the Braille Institute, SIL Open Font License (`docs/assets/fonts/OFL.txt`).
