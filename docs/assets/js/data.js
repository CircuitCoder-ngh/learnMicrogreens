/*
 * Roots in Water: guide data.
 *
 * Every chart, plant profile and table in the guide is drawn from this file,
 * so the web page and the printed booklet always agree. Edit a number here
 * and both update (re-run `npm run pdf` for the PDFs).
 *
 * Units
 *   ph          [min, max]
 *   ec          [min, max] mS/cm (same as dS/m). ppm = EC x 500 (US "TDS" meters) or x 700 (EU meters)
 *   airC        [min, max] ideal air temperature, deg C
 *   dli         [min, max] daily light integral, mol/m2/day
 *   hours       [min, max] hours of light per day
 *   germ        [min, max] days to germinate (for cuttings: days to root)
 *   germC       [min, max] best temperature for sprouting, deg C
 *   transplant  typical days from sowing to moving into the system
 *   harvest     [first, last] days from sowing; last = null means it keeps producing
 *
 * Ranges are practical starting points compiled from university controlled-
 * environment growing guides and common grower charts. Published values vary;
 * staying near the middle of a range is the safe choice.
 */
window.GUIDE = window.GUIDE || {};

GUIDE.groups = [
  { id: "greens", name: "Leafy greens" },
  { id: "herbs", name: "Herbs" },
  { id: "fruiting", name: "Fruiting plants" },
];

/* Plants. Each one becomes a two-page profile (one landscape sheet with
 * "Print this plant"). Besides the numbers above, each plant has:
 *   level       1 easy, 2 some care, 3 challenge
 *   from        "cutting" or "crown" when it is not started from seed
 *   summary     one line under the name
 *   start       sow, depth, cue (when to move it into the system), tips
 *   grow        feed, spacing, cup (net cup size), water (water use), tips
 *   pick        when, how, lasts, store
 *   watch       [problem, what to do] pairs
 *   systems     kratky, dwc, wick: 2 great, 1 workable, 0 poor
 * Keep the text short: the PDF build warns if a profile no longer fits its
 * two pages.
 */
GUIDE.plants = [
  // ---------------------------------------------------------------- greens
  {
    id: "lettuce", name: "Lettuce", latin: "Lactuca sativa", group: "greens", level: 1, sprite: "lettuce",
    summary: "The best first crop: fast, forgiving, and happy in a jar or a tote.",
    ph: [5.6, 6.2], ec: [0.8, 1.4], airC: [16, 22], dli: [12, 17], hours: [14, 16],
    germ: [2, 5], germC: [15, 22], transplant: 14, harvest: [38, 60],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "2 or 3 seeds per cube; thin to 1",
      depth: "On the surface: the seeds need light to sprout",
      cue: "2 or 3 true leaves, roots showing under the cube",
      tips: ["Lettuce seed refuses to sprout above 27 °C (80 °F). Start it somewhere cool.", "Pelleted seed is much easier to place one at a time."],
    },
    grow: {
      feed: "EC 0.6 for seedlings, then 0.8–1.4",
      spacing: "15–20 cm (6–8 in); 6 per 25 L tote",
      cup: "5 cm (2 in)",
      water: "About 4 L (1 gal) per head over its whole life",
      tips: ["In Kratky, one fill usually lasts the whole crop. Do not top up unless it falls below a third.", "A small fan prevents tipburn and makes sturdier leaves."],
    },
    pick: {
      when: "Leaf types from week 5; heads at week 6 to 8, when firm",
      how: "Pick outer leaves, or cut the whole head just above the cube",
      lasts: "One head, or 3 to 4 weeks of picking outer leaves",
      store: "Unwashed in a bag in the fridge, about a week. Leave the roots on and it lasts longer.",
    },
    watch: [
      ["Tipburn", "Brown, dry edges on inner leaves. Add airflow, keep it cooler, and harvest before heads get dense."],
      ["Bolting", "A central stalk and bitter leaves, fast above 24 °C (75 °F). Harvest right away."],
      ["Stretched seedlings", "Too little light. Give light the day they sprout."],
    ],
    varieties: "Butterhead 'Rex', 'Buttercrunch'; leaf 'Salad Bowl', 'Black Seeded Simpson'; mini romaine 'Little Gem'",
  },
  {
    id: "spinach", name: "Spinach", latin: "Spinacia oleracea", group: "greens", level: 2, sprite: "spinach",
    summary: "Sweet leaves for a little extra care: it wants cool water and short days.",
    ph: [6.0, 6.8], ec: [1.6, 2.2], airC: [15, 20], dli: [12, 17], hours: [10, 12],
    germ: [6, 10], germC: [10, 20], transplant: 18, harvest: [42, 65],
    systems: { kratky: 1, dwc: 2, wick: 1 },
    start: {
      sow: "3 seeds per cube; thin to 1",
      depth: "1 cm (½ in), lightly covered",
      cue: "3 or 4 true leaves",
      tips: ["Germination is patchy: sow half again as many cubes as you need.", "Keep the seed tray cool. Spinach barely sprouts above 24 °C (75 °F)."],
    },
    grow: {
      feed: "EC 0.8 for seedlings, then 1.6–2.2",
      spacing: "15 cm (6 in); 6 to 8 per tote",
      cup: "5 cm (2 in)",
      water: "About 3 L per plant",
      tips: ["Keep the water below 22 °C (72 °F). Spinach is the first plant to get root rot.", "Give 10 to 12 hours of light. Long days make it bolt."],
    },
    pick: {
      when: "Week 6 to 9, once it has 6 to 8 true leaves",
      how: "Pick the largest outer leaves; leave the center to grow",
      lasts: "3 to 4 weeks of picking, until it bolts",
      store: "In a bag in the fridge, 5 to 7 days",
    },
    watch: [
      ["Bolting", "Long days or warmth. Shorten the light to 10 to 12 hours and keep it below 20 °C (68 °F)."],
      ["Root rot", "Brown, slimy roots in warm water. Cool the reservoir and add an air stone."],
      ["Few sprouts", "Old seed or a warm room. Use fresh seed and sprout it cool."],
    ],
    varieties: "Smooth-leaf 'Space', 'Corvair'; heat-tolerant 'Seaside'",
  },
  {
    id: "kale", name: "Kale", latin: "Brassica oleracea", group: "greens", level: 1, sprite: "kale",
    summary: "A long-lived plant that gives a handful of leaves every week for months.",
    ph: [5.8, 6.5], ec: [1.2, 1.8], airC: [15, 24], dli: [12, 17], hours: [14, 16],
    germ: [3, 6], germC: [18, 24], transplant: 18, harvest: [45, null],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "2 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "2 or 3 true leaves",
      tips: ["Fast and reliable to sprout: a good seed for beginners.", "Transplant before seedlings stretch."],
    },
    grow: {
      feed: "EC 0.8 for seedlings, then 1.2–1.8",
      spacing: "25–30 cm (10–12 in); 3 per tote",
      cup: "7.5 cm (3 in)",
      water: "About 6 L per plant; top up as needed",
      tips: ["Kale is thirsty. In Kratky, top up to halfway when the water falls below a third.", "Support tall plants with a stake pushed through the lid."],
    },
    pick: {
      when: "Baby leaves from week 4; full leaves from week 7",
      how: "Snap off the lowest 2 or 3 leaves at the stem; leave at least 5 at the top",
      lasts: "Months, as long as the top keeps growing",
      store: "In a bag in the fridge, about a week",
    },
    watch: [
      ["Aphids", "Gray-green clusters under leaves. Rinse off and wipe with insecticidal soap."],
      ["Yellow lower leaves", "A few is normal aging; pick them. Many at once means EC is too low."],
      ["Caterpillars", "Holes and green droppings. Pick them off and screen out moths."],
    ],
    varieties: "'Red Russian', 'Dwarf Blue Curled', Lacinato ('Dinosaur')",
  },
  {
    id: "chard", name: "Swiss chard", latin: "Beta vulgaris", group: "greens", level: 1, sprite: "chard",
    summary: "Colorful, heat-tolerant and very productive: pick stalks for months.",
    ph: [6.0, 6.5], ec: [1.8, 2.3], airC: [15, 24], dli: [12, 17], hours: [14, 16],
    germ: [5, 10], germC: [18, 24], transplant: 18, harvest: [50, null],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "1 seed cluster per cube; it sprouts 2 to 4 seedlings",
      depth: "1 cm (½ in)",
      cue: "2 or 3 true leaves",
      tips: ["Soak the knobbly seed clusters in water for a few hours first.", "Snip the extra seedlings at the base; do not pull them."],
    },
    grow: {
      feed: "EC 1.0 for seedlings, then 1.8–2.3",
      spacing: "25 cm (10 in); 3 or 4 per tote",
      cup: "7.5 cm (3 in)",
      water: "About 6 L per plant; top up as needed",
      tips: ["Handles warmer rooms than lettuce or spinach.", "Remove damaged outer stalks so new ones get light."],
    },
    pick: {
      when: "From week 7, when stalks are 20–25 cm (8–10 in)",
      how: "Twist or cut outer stalks at the base",
      lasts: "Months, as long as the center keeps growing",
      store: "In a bag in the fridge, 3 to 5 days",
    },
    watch: [
      ["Leaf miners", "Pale, winding tunnels in leaves. Pick off affected leaves."],
      ["Tough stalks", "Left too long. Pick often, while stalks are young."],
    ],
    varieties: "'Bright Lights', 'Fordhook Giant', 'Ruby Red'",
  },
  {
    id: "bokchoy", name: "Bok choy", latin: "Brassica rapa var. chinensis", group: "greens", level: 1, sprite: "bokchoy",
    summary: "One of the fastest full-size crops: crisp stems and mild leaves in about six weeks.",
    ph: [6.0, 6.8], ec: [1.5, 2.0], airC: [15, 22], dli: [12, 17], hours: [12, 14],
    germ: [2, 4], germC: [18, 24], transplant: 14, harvest: [35, 55],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "2 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "2 true leaves, before seedlings stretch",
      tips: ["Sprouts in 2 to 4 days.", "Sow a new tray every 2 to 3 weeks for a steady supply."],
    },
    grow: {
      feed: "EC 0.8 for seedlings, then 1.5–2.0",
      spacing: "15–20 cm (6–8 in); 6 per tote",
      cup: "5 cm (2 in)",
      water: "About 3 to 4 L per plant",
      tips: ["Keep light at 12 to 14 hours to delay bolting.", "Shares a lettuce tub well at EC 1.4 to 1.6."],
    },
    pick: {
      when: "Baby heads at week 5; full size at week 7 to 8",
      how: "Cut the whole head at the base",
      lasts: "Single harvest, or take outer leaves for 2 weeks first",
      store: "In a bag in the fridge, about a week",
    },
    watch: [
      ["Bolting", "A flower stalk shoots up. Harvest now; next time grow it cooler with shorter days."],
      ["Tipburn", "Brown inner leaf edges. Add airflow and keep EC in range."],
      ["Flea beetles", "Tiny round holes. Rinse leaves and use sticky traps."],
    ],
    varieties: "Baby 'Toy Choi', 'Shanghai Green', 'Joi Choi'",
  },
  {
    id: "arugula", name: "Arugula", latin: "Eruca vesicaria", group: "greens", level: 1, sprite: "arugula",
    summary: "Peppery leaves within a month. Sow a little every two weeks.",
    ph: [6.0, 6.8], ec: [0.8, 1.4], airC: [10, 22], dli: [10, 15], hours: [12, 14],
    germ: [2, 4], germC: [10, 24], transplant: 10, harvest: [28, 50],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    start: {
      sow: "4 to 6 seeds per cube, grown as a clump",
      depth: "Just covered, about 3 mm",
      cue: "As soon as roots show under the cube",
      tips: ["Sprouts in 2 to 4 days, even in a cool room.", "A clump gives more leaves per cup than a single plant."],
    },
    grow: {
      feed: "EC 0.6 for seedlings, then 0.8–1.4",
      spacing: "10–15 cm (4–6 in); 8 per tote",
      cup: "5 cm (2 in)",
      water: "About 2 L per cup",
      tips: ["Keep it below 22 °C (72 °F) for milder leaves.", "Good in a jar: it finishes before the water runs out."],
    },
    pick: {
      when: "From week 4, when leaves are 8–10 cm (3–4 in)",
      how: "Cut leaves 3 cm (1 in) above the cube",
      lasts: "Regrows once or twice, then bolts",
      store: "Dry, in a box lined with paper towel, 3 to 5 days in the fridge",
    },
    watch: [
      ["Hot, tough leaves", "Heat or age. Harvest young and keep the room cool."],
      ["Flea beetles", "Tiny round holes. Rinse leaves and use sticky traps."],
    ],
    varieties: "'Astro', 'Rocket', wild arugula 'Sylvetta' (slower, more peppery)",
  },
  {
    id: "watercress", name: "Watercress", latin: "Nasturtium officinale", group: "greens", level: 1, sprite: "watercress",
    summary: "A true water plant: it thrives with wet feet and regrows every time you cut it.",
    ph: [6.2, 6.8], ec: [0.6, 1.6], airC: [10, 22], dli: [10, 15], hours: [12, 16],
    germ: [5, 10], germC: [15, 22], transplant: 18, harvest: [40, null],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    start: {
      sow: "A pinch of seed per cube",
      depth: "On the surface; keep it wet",
      cue: "5 cm (2 in) tall",
      tips: ["Shortcut: stems of store-bought watercress root in a glass of water within a week.", "Mist the cubes twice a day until sprouts appear."],
    },
    grow: {
      feed: "EC 0.6 for seedlings, then 0.6–1.6",
      spacing: "15 cm (6 in); 6 per tote",
      cup: "5 cm (2 in)",
      water: "About 3 L per cup",
      tips: ["Loves deep water culture with a strong air stone.", "Keep it cool: it turns stringy above 22 °C (72 °F)."],
    },
    pick: {
      when: "From week 6, at 15 cm (6 in) tall",
      how: "Snip the top 10 cm (4 in) of each stem",
      lasts: "Months, with regular cutting",
      store: "Stems in a glass of water in the fridge, 3 to 5 days",
    },
    watch: [
      ["Stringy, flowering stems", "Heat or long days. Cut it back hard and cool the room."],
      ["Aphids", "Clusters on the shoot tips. Rinse them off."],
    ],
    varieties: "Any seed variety, or rooted stems from a supermarket bunch",
  },
  // ---------------------------------------------------------------- herbs
  {
    id: "basil", name: "Basil", latin: "Ocimum basilicum", group: "herbs", level: 1, sprite: "basil",
    summary: "The favorite hydroponic herb: one plant gives handfuls for months if you keep pinching.",
    ph: [5.5, 6.5], ec: [1.0, 1.6], airC: [21, 28], dli: [12, 18], hours: [14, 18],
    germ: [4, 7], germC: [21, 27], transplant: 18, harvest: [42, null],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    start: {
      sow: "2 or 3 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "2 pairs of true leaves",
      tips: ["Cold stops basil. Use a heat mat, or the warm top of the fridge.", "Shortcut: 10 cm (4 in) cuttings from a supermarket plant root in water in a week."],
    },
    grow: {
      feed: "EC 0.8 for seedlings, then 1.0–1.6",
      spacing: "20 cm (8 in); 4 to 6 per tote",
      cup: "5 cm (2 in)",
      water: "About 4 L per plant per month once bushy",
      tips: ["Pinch out the tip once it has 3 pairs of leaves. It branches and gets bushy.", "Keep it above 18 °C (65 °F), day and night."],
    },
    pick: {
      when: "From week 6, once it has 3 or 4 pairs of leaves",
      how: "Cut stems just above a leaf pair; take up to a third at a time",
      lasts: "3 to 6 months with regular pinching",
      store: "Not in the fridge. Stand the stems in water on the counter, 3 to 5 days.",
    },
    watch: [
      ["Flowering", "Pinch off flower buds as soon as they appear, or the leaves turn bitter."],
      ["Black, wilted leaves", "Cold damage below 12 °C (54 °F). Keep it away from cold windows."],
      ["Downy mildew", "Yellow patches with gray fuzz underneath. Add airflow and remove affected leaves."],
    ],
    varieties: "Genovese, 'Thai Siam Queen', lemon basil, 'Dark Opal'",
  },
  {
    id: "mint", name: "Mint", latin: "Mentha spp.", group: "herbs", level: 1, sprite: "mint",
    summary: "Nearly unkillable. Give it a container of its own and it supplies you all year.",
    ph: [5.5, 6.5], ec: [1.6, 2.4], airC: [15, 25], dli: [10, 16], hours: [14, 16],
    germ: [7, 14], germC: [18, 24], transplant: 10, harvest: [35, null],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    from: "cutting",
    start: {
      sow: "A 10 cm (4 in) stem cutting, lower leaves stripped",
      depth: "Stand the stem in a glass of plain water",
      cue: "Roots 3–5 cm (1–2 in) long",
      tips: ["Seed-grown mint is slow and often loses its flavor. Start from a plant or a friend's cutting.", "Cut just below a leaf pair: roots grow from that joint."],
    },
    grow: {
      feed: "EC 1.6–2.4 once rooted",
      spacing: "One plant per jar or tote",
      cup: "5–7.5 cm (2–3 in)",
      water: "About 4 L per plant per month",
      tips: ["Its roots fill a tote fast. Trim them by a third if they choke the container.", "Cut it back hard every few weeks to keep it leafy."],
    },
    pick: {
      when: "From 3 to 4 weeks after rooting",
      how: "Cut stems back by a third, just above a leaf pair",
      lasts: "All year",
      store: "Stems in water on the counter, or in damp paper in the fridge, about a week",
    },
    watch: [
      ["Rust", "Orange spots under the leaves. Remove affected stems and add airflow."],
      ["Leggy stems", "Too little light. Lower the light and cut it back hard."],
      ["Roots clogging the system", "Trim the roots and change the solution."],
    ],
    varieties: "Spearmint, peppermint, mojito mint",
  },
  {
    id: "parsley", name: "Parsley", latin: "Petroselinum crispum", group: "herbs", level: 2, sprite: "parsley",
    summary: "Slow to start, then steady for six months or more. Worth the wait.",
    ph: [5.5, 6.5], ec: [0.8, 1.8], airC: [15, 24], dli: [10, 15], hours: [14, 16],
    germ: [14, 28], germC: [20, 24], transplant: 35, harvest: [70, null],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    start: {
      sow: "3 or 4 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "2 or 3 true leaves",
      tips: ["Soak seeds overnight in warm water to speed sprouting.", "Keep the cubes evenly moist; drying out stalls germination."],
    },
    grow: {
      feed: "EC 0.6 for seedlings, then 0.8–1.8",
      spacing: "15–20 cm (6–8 in); 6 per tote",
      cup: "5 cm (2 in)",
      water: "About 3 L per plant per month",
      tips: ["Growth is slow for 2 months, then speeds up.", "Remove yellowing outer stems to keep it tidy."],
    },
    pick: {
      when: "From week 10, once it has 10 or more stems",
      how: "Cut outer stems at the base; always leave the inner ones",
      lasts: "6 months or more",
      store: "Stems in water in the fridge, loosely bagged, 1 to 2 weeks",
    },
    watch: [
      ["No sprouts after 2 weeks", "Normal. Parsley can take 4 weeks: keep the cubes moist."],
      ["Yellow outer stems", "A few is normal aging. Many at once means EC is low."],
      ["Aphids", "Rinse them off and check new growth weekly."],
    ],
    varieties: "Flat-leaf (Italian) 'Giant of Italy'; curly 'Moss Curled'",
  },
  {
    id: "cilantro", name: "Cilantro", latin: "Coriandrum sativum", group: "herbs", level: 2, sprite: "cilantro",
    summary: "Fast but short-lived. Sow a little every three weeks for a steady supply.",
    ph: [6.2, 6.8], ec: [1.2, 1.8], airC: [15, 22], dli: [10, 15], hours: [12, 14],
    germ: [7, 10], germC: [15, 21], transplant: 18, harvest: [42, 65],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "Split husks; 3 or 4 seeds per cube",
      depth: "5 mm (¼ in)",
      cue: "2 true leaves; move it young, it dislikes root disturbance",
      tips: ["Gently crush the round husks to split them: each holds two seeds.", "Soak them for 8 hours before sowing."],
    },
    grow: {
      feed: "EC 0.8 for seedlings, then 1.2–1.8",
      spacing: "10–15 cm (4–6 in); 8 per tote",
      cup: "5 cm (2 in)",
      water: "About 2 L per cup",
      tips: ["Keep light to 12 to 14 hours and the room below 22 °C (72 °F).", "Choose a slow-bolt variety."],
    },
    pick: {
      when: "From week 6, at 15 cm (6 in) tall",
      how: "Cut outer stems at the base; take up to a third at a time",
      lasts: "3 to 4 weeks before it bolts",
      store: "Stems in water in the fridge, loosely bagged, about a week",
    },
    watch: [
      ["Bolting", "Feathery leaves and a flower stalk. Use the flowers and green seeds (coriander), and sow again."],
      ["Seedlings collapse", "Damping off at the base. Water less and add airflow."],
    ],
    varieties: "Slow-bolt 'Calypso', 'Santo', 'Leisure'",
  },
  {
    id: "chives", name: "Chives", latin: "Allium schoenoprasum", group: "herbs", level: 1, sprite: "chives",
    summary: "Tough, tidy and endlessly regrowing. Cut a handful whenever you need it.",
    ph: [6.0, 6.5], ec: [1.8, 2.4], airC: [15, 24], dli: [10, 16], hours: [14, 16],
    germ: [7, 14], germC: [18, 24], transplant: 25, harvest: [60, null],
    systems: { kratky: 2, dwc: 2, wick: 2 },
    start: {
      sow: "8 to 10 seeds per cube, grown as a clump",
      depth: "5 mm (¼ in)",
      cue: "8–10 cm (3–4 in) tall",
      tips: ["Or divide a clump from a garden pot and rinse the soil off the roots.", "Seed loses vigor after a year: buy fresh."],
    },
    grow: {
      feed: "EC 1.0 for seedlings, then 1.8–2.4",
      spacing: "10–15 cm (4–6 in); 8 per tote",
      cup: "5 cm (2 in)",
      water: "About 2 L per cup per month",
      tips: ["Slow for the first month, then very productive.", "Shares a tub well with tomatoes and peppers."],
    },
    pick: {
      when: "From week 9, at 15 cm (6 in) tall",
      how: "Cut the whole clump 5 cm (2 in) above the cube",
      lasts: "Regrows in 3 to 4 weeks, for a year or more",
      store: "In damp paper in the fridge, about a week",
    },
    watch: [
      ["Yellow tips", "Solution too weak or too old. Check the EC."],
      ["Flower stalks", "Tough to eat: snip them off. The flowers are edible."],
    ],
    varieties: "Common chives; garlic chives",
  },
  {
    id: "dill", name: "Dill", latin: "Anethum graveolens", group: "herbs", level: 2, sprite: "dill",
    summary: "Feathery, fragrant and tall. Pick a compact variety and keep the light close.",
    ph: [5.5, 6.5], ec: [1.0, 1.6], airC: [15, 24], dli: [12, 17], hours: [14, 16],
    germ: [7, 14], germC: [15, 21], transplant: 18, harvest: [45, 85],
    systems: { kratky: 2, dwc: 2, wick: 1 },
    start: {
      sow: "3 or 4 seeds per cube; thin to 1 or 2",
      depth: "5 mm (¼ in)",
      cue: "2 true leaves; move it young, it dislikes root disturbance",
      tips: ["Use fresh seed: dill seed loses vigor in 2 to 3 years.", "Do not let the cubes dry out while seeds sprout."],
    },
    grow: {
      feed: "EC 0.6 for seedlings, then 1.0–1.6",
      spacing: "15–20 cm (6–8 in); 4 to 6 per tote",
      cup: "5 cm (2 in)",
      water: "About 3 L per plant",
      tips: ["Tie tall plants to a string hung from the light frame.", "Strong, close light keeps stems short and sturdy."],
    },
    pick: {
      when: "From week 7, at 20–30 cm (8–12 in)",
      how: "Snip feathery leaves from the top; take up to a third at a time",
      lasts: "4 to 6 weeks, until it flowers",
      store: "Stems in water in the fridge, about a week",
    },
    watch: [
      ["Falling over", "Weak light or a tall variety. Lower the light and stake it."],
      ["Aphids", "Dill attracts them. Rinse often and check under the fronds."],
    ],
    varieties: "Compact 'Fernleaf', 'Bouquet'",
  },
  // ---------------------------------------------------------------- fruiting
  {
    id: "strawberry", name: "Strawberry", latin: "Fragaria x ananassa", group: "fruiting", level: 3, sprite: "strawberry",
    summary: "A real project: day-neutral plants fruit under lights, with a little hand pollination.",
    ph: [5.5, 6.2], ec: [1.2, 2.0], airC: [15, 24], dli: [15, 22], hours: [12, 16],
    germ: [7, 14], germC: [15, 22], transplant: 0, harvest: [65, null],
    systems: { kratky: 1, dwc: 2, wick: 1 },
    from: "crown",
    start: {
      sow: "Bare-root crowns, not seed",
      depth: "Crown just above the cup rim, kept dry",
      cue: "Trim roots to 10 cm (4 in) and plant straight into the system",
      tips: ["Soak crowns in water for an hour before planting.", "Clay pebbles packed around the crown hold it upright and dry."],
    },
    grow: {
      feed: "EC 1.0–1.4 while leafy, 1.6–2.0 once flowering",
      spacing: "20–25 cm (8–10 in); 4 per tote",
      cup: "7.5 cm (3 in)",
      water: "About 4 L per plant per month once fruiting",
      tips: ["Use deep water culture with an air stone: strawberries dislike still water.", "Pick off flowers for the first 4 weeks to build a stronger plant."],
    },
    pick: {
      when: "About 30 days after a flower opens, when berries are fully red",
      how: "Pinch the stem just above the berry, keeping the green cap on",
      lasts: "Months, in flushes every 4 to 6 weeks",
      store: "Unwashed in the fridge, 2 to 3 days",
    },
    watch: [
      ["Misshapen berries", "Poor pollination. Brush each open flower with a soft paintbrush every day."],
      ["Crown rot", "The crown stays wet. Raise it above the water and the medium."],
      ["Runners", "Snip them off, unless you want new plants."],
    ],
    varieties: "Day-neutral types that fruit under lights: 'Albion', 'Seascape', 'San Andreas'",
  },
  {
    id: "tomato", name: "Cherry tomato", latin: "Solanum lycopersicum", group: "fruiting", level: 3, sprite: "tomato",
    summary: "The big project: strong light, a big bucket and some support give you trusses of sweet fruit.",
    ph: [5.5, 6.5], ec: [2.0, 3.5], airC: [18, 27], dli: [20, 30], hours: [14, 16],
    germ: [5, 10], germC: [21, 27], transplant: 35, harvest: [95, null],
    systems: { kratky: 1, dwc: 2, wick: 1 },
    start: {
      sow: "2 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "4 to 5 weeks, when roots fill the cube",
      tips: ["A heat mat speeds sprouting.", "Keep seedlings close under the light so they stay short and stocky."],
    },
    grow: {
      feed: "EC 1.2 for seedlings, 2.0–2.5 growing, up to 3.5 in fruit",
      spacing: "One plant per 19 L (5 gal) bucket",
      cup: "7.5–10 cm (3–4 in)",
      water: "1 to 2 L per day at full size",
      tips: ["Use deep water culture with an air pump. Kratky only works in a very large container with top-ups.", "Tie the main stem to a stake or string. On tall (vining) types, pinch out side shoots."],
    },
    pick: {
      when: "From week 14, when fruit is fully colored",
      how: "Twist each fruit off at the joint on its stalk",
      lasts: "Months, while the plant stays healthy",
      store: "On the counter, not in the fridge, 3 to 5 days",
    },
    watch: [
      ["No fruit", "No pollinators indoors. Tap or shake flowering stems every day."],
      ["Blossom-end rot", "Black fruit bottoms from uneven calcium. Keep the EC and water level steady."],
      ["Curling leaves", "Heat or light too close. Raise the light and add airflow."],
    ],
    varieties: "Dwarf types for indoors: 'Tiny Tim', 'Red Robin', 'Micro Tom', 'Tumbling Tom'",
  },
  {
    id: "pepper", name: "Chili pepper", latin: "Capsicum annuum", group: "fruiting", level: 3, sprite: "pepper",
    summary: "Slow to start, then generous for a year or more. Compact types suit indoor setups.",
    ph: [5.8, 6.5], ec: [1.5, 2.5], airC: [21, 29], dli: [20, 30], hours: [14, 16],
    germ: [7, 14], germC: [27, 30], transplant: 42, harvest: [110, null],
    systems: { kratky: 1, dwc: 2, wick: 1 },
    start: {
      sow: "2 or 3 seeds per cube; thin to 1",
      depth: "5 mm (¼ in)",
      cue: "3 or 4 true leaves",
      tips: ["Needs real warmth to sprout: a heat mat makes a big difference.", "Very hot varieties can take 3 weeks to sprout."],
    },
    grow: {
      feed: "EC 1.0 for seedlings, then 1.5–2.5",
      spacing: "One per 19 L (5 gal) bucket, or 2 per tote",
      cup: "7.5 cm (3 in)",
      water: "About 1 L per day at full size",
      tips: ["Pinch off the first flowers so the plant grows bigger before it fruits.", "Stake the main stem once fruit sets."],
    },
    pick: {
      when: "From week 16, green or fully colored",
      how: "Cut with scissors, leaving a short stalk",
      lasts: "A year or more; prune it back to keep it going",
      store: "In the fridge 1 to 2 weeks, or dry or freeze them",
    },
    watch: [
      ["Flowers drop", "Cold nights, heat or EC swings. Keep conditions steady and brush flowers to pollinate."],
      ["Aphids", "Clusters on new growth. Rinse off and use insecticidal soap."],
    ],
    varieties: "Compact 'Basket of Fire', 'Thai Hot', 'Numex Twilight', 'Hungarian Wax'",
  },
];

/* Plants that can share one reservoir. Every plant in a group is happy at the
 * group's EC and pH. Mint is listed for its feeding level, but always gets a
 * container of its own: its roots take over. */
GUIDE.tubs = [
  { id: "light", name: "Light feeders", ec: [1.0, 1.4], ph: [6.0, 6.2], plants: ["lettuce", "arugula", "watercress", "basil", "parsley", "dill"] },
  { id: "medium", name: "Medium feeders", ec: [1.5, 1.8], ph: [6.2, 6.2], plants: ["kale", "bokchoy", "spinach", "cilantro", "strawberry"] },
  { id: "heavy", name: "Heavy feeders", ec: [2.0, 2.4], ph: [6.0, 6.0], plants: ["chard", "chives", "tomato", "pepper", "mint"] },
];
GUIDE.alone = ["mint"];

/* Microgreens grown on a hydroponic mat (hemp, jute or similar) in a 10 x 20 in (25 x 50 cm) tray.
 * seed: grams of dry seed per 10 x 20 tray. soak: hours (0 = do not soak).
 * blackout: days covered. harvest: [first, last] days from sowing. */
GUIDE.microgreens = [
  { name: "Radish",      seed: 28,  soak: 0,  blackout: 3, harvest: [8, 12],  mats: 2, note: "Fast and spicy. The easiest first tray." },
  { name: "Broccoli",    seed: 22,  soak: 0,  blackout: 3, harvest: [9, 12],  mats: 2, note: "Mild. Most popular for nutrition." },
  { name: "Kale",        seed: 22,  soak: 0,  blackout: 3, harvest: [9, 12],  mats: 2, note: "Mild and sweet." },
  { name: "Red cabbage", seed: 22,  soak: 0,  blackout: 3, harvest: [9, 13],  mats: 2, note: "Purple stems, mild flavor." },
  { name: "Mustard",     seed: 18,  soak: 0,  blackout: 3, harvest: [8, 12],  mats: 2, note: "Hot. Seeds go jelly-like when wet; mist, do not soak." },
  { name: "Arugula",     seed: 14,  soak: 0,  blackout: 3, harvest: [8, 12],  mats: 2, note: "Peppery. Jelly-coated seeds; mist, do not soak." },
  { name: "Amaranth",    seed: 12,  soak: 0,  blackout: 3, harvest: [10, 14], mats: 1, note: "Magenta. Delicate; likes warmth and gentle watering." },
  { name: "Pea shoots",  seed: 225, soak: 10, blackout: 4, harvest: [10, 14], mats: 1, note: "Sweet. Heavy seed: press it down firmly; grows best on a thick mat." },
  { name: "Sunflower",   seed: 140, soak: 10, blackout: 4, harvest: [9, 12],  mats: 1, note: "Nutty and crunchy. Weigh down during blackout; knock off seed hulls." },
  { name: "Basil",       seed: 10,  soak: 0,  blackout: 4, harvest: [16, 21], mats: 1, note: "Slow but fragrant. Jelly-coated seeds." },
  { name: "Cilantro",    seed: 35,  soak: 6,  blackout: 5, harvest: [16, 21], mats: 1, note: "Use split seed. Slow and uneven." },
];

/* Relative availability (0 to 1) of each nutrient across pH 4.0 to 8.0 in steps
 * of 0.5, simplified from standard soilless-media availability charts. It is a
 * schematic, not measured data: the figure caption says so. */
GUIDE.phSteps = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0];
GUIDE.nutrientAvailability = [
  { n: "Nitrogen",   s: "N",  v: [0.30, 0.50, 0.80, 1.00, 1.00, 1.00, 0.90, 0.70, 0.50] },
  { n: "Phosphorus", s: "P",  v: [0.30, 0.40, 0.65, 0.95, 1.00, 0.90, 0.60, 0.45, 0.35] },
  { n: "Potassium",  s: "K",  v: [0.40, 0.50, 0.70, 0.90, 1.00, 1.00, 1.00, 0.95, 0.90] },
  { n: "Calcium",    s: "Ca", v: [0.30, 0.40, 0.60, 0.85, 1.00, 1.00, 0.95, 0.80, 0.65] },
  { n: "Magnesium",  s: "Mg", v: [0.30, 0.40, 0.60, 0.85, 1.00, 1.00, 0.95, 0.85, 0.75] },
  { n: "Sulfur",     s: "S",  v: [0.50, 0.60, 0.80, 1.00, 1.00, 1.00, 1.00, 0.90, 0.80] },
  { n: "Iron",       s: "Fe", v: [1.00, 1.00, 1.00, 0.95, 0.80, 0.55, 0.35, 0.20, 0.15] },
  { n: "Manganese",  s: "Mn", v: [1.00, 1.00, 1.00, 0.95, 0.80, 0.55, 0.35, 0.25, 0.20] },
  { n: "Zinc",       s: "Zn", v: [1.00, 1.00, 1.00, 0.90, 0.80, 0.60, 0.40, 0.30, 0.25] },
  { n: "Copper",     s: "Cu", v: [1.00, 1.00, 1.00, 0.90, 0.80, 0.60, 0.40, 0.30, 0.25] },
  { n: "Boron",      s: "B",  v: [0.55, 0.65, 0.80, 1.00, 1.00, 0.90, 0.70, 0.50, 0.40] },
  { n: "Molybdenum", s: "Mo", v: [0.15, 0.20, 0.30, 0.50, 0.70, 0.90, 1.00, 1.00, 1.00] },
];

/* Dissolved oxygen in fresh water at 100% saturation, sea level (mg/L).
 * Standard solubility table values. */
GUIDE.oxygen = [
  [5, 12.8], [10, 11.3], [15, 10.1], [20, 9.1], [25, 8.3], [30, 7.6], [35, 7.0],
];

/* EC to ppm conversion steps for the reference table. */
GUIDE.ecSteps = [0.4, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.4, 3.0];

/* PPFD and hours for the DLI table. */
GUIDE.dliTable = { ppfd: [100, 150, 200, 250, 300, 400, 500], hours: [12, 14, 16, 18] };
