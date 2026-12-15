/*
 * Roots in Water: page assembly.
 * Draws every illustration and chart into its placeholder, builds the plant
 * profiles, navigation, tooltips and calculators, then marks the page ready
 * (the PDF build waits for that).
 */
(function () {
  const G = window.GUIDE, ART = window.ART, CH = window.CHARTS;
  const esc = ART.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

  // ------------------------------------------------------------------ illustrations and charts
  const ARTS = {
    cover: () => ART.cover(), hero: ART.hero, back: ART.back, needs: ART.needs, kratky: ART.kratky,
    "kratky-time": ART.kratkyTime, dwc: ART.dwc, wick: ART.wick, mat: ART.mat, lid: ART.lid,
    "seed-steps": ART.seedSteps, topup: ART.topup,
  };
  const REPLACE = {
    availability: CH.availability, "ph-ruler": CH.phRuler, oxygen: CH.oxygen, dli: CH.dli,
    climate: CH.climate, solution: CH.solution, timeline: CH.timeline, "micro-timeline": CH.microTimeline,
  };
  const FILL = { "ec-table": CH.ecTable, "micro-table": CH.microTable, symptoms: CH.symptoms };

  function render() {
    $$("[data-art]").forEach((el) => {
      const fn = ARTS[el.dataset.art];
      if (fn) el.outerHTML = fn();
    });
    $$("[data-chart]").forEach((el) => {
      const k = el.dataset.chart;
      if (REPLACE[k]) el.outerHTML = REPLACE[k]();
      else if (FILL[k]) el.innerHTML = FILL[k]();
    });
    $$("[data-log-rows]").forEach((tb) => {
      const cols = tb.closest("table").querySelectorAll("thead th").length;
      tb.innerHTML = Array.from({ length: +tb.dataset.logRows }, () => `<tr>${"<td></td>".repeat(cols)}</tr>`).join("");
    });
    buildProfiles();
  }

  // ------------------------------------------------------------------ plant profiles
  // Each profile is a two-page spread in print: the left page (.p-glance) has
  // the numbers, timeline and problems; the right page (.p-how) walks through
  // start, grow and harvest. On screen the two sit side by side when there is room.
  const LEVEL = ["", "Easy", "Some care", "Challenge"];
  const SUIT = ["poor", "workable", "great"];
  const SYS = [["kratky", "Kratky"], ["dwc", "Deep water"], ["wick", "Wick"]];
  const STAGE_C = [ART.C.leaf1, ART.C.leaf2, ART.C.leaf3];
  const byId = (id) => G.plants.find((p) => p.id === id);
  const rng = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
  const wk = (d) => Math.round(d / 7);
  const lower = (n) => (n.startsWith("Swiss") ? n : n.charAt(0).toLowerCase() + n.slice(1));

  function rating(n) {
    return `<span class="rating" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  }
  function mini(lo, hi, [a, b], color, ends) {
    const l = ((lo - a) / (b - a)) * 100, w = ((hi - lo) / (b - a)) * 100;
    return `<div class="mini" style="--c:${color}" aria-hidden="true"><i style="left:${l}%;width:${w}%"></i></div><div class="mini-scale" aria-hidden="true"><span>${ends[0]}</span><span>${ends[1]}</span></div>`;
  }
  function suitIcon(v) {
    const c = ART.C.ink;
    if (v === 2) return `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="${c}"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    if (v === 1) return `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#fff" stroke="${c}" stroke-width="1.6"/><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4z" fill="${c}"/></svg>`;
    return `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#fff" stroke="${c}" stroke-width="1.6"/></svg>`;
  }

  // When each stage happens, in the words the stage headings use.
  function stageTimes(p) {
    const [h0, h1] = p.harvest;
    return [
      p.transplant ? `Days 0–${p.transplant}` : "Day 0",
      `Weeks ${wk(p.transplant)}–${wk(h0)}`,
      h1 == null ? `From week ${wk(h0)}` : `Weeks ${wk(h0)}–${wk(h1)}`,
    ];
  }
  function from(p) {
    return p.from === "crown" ? "planting the crown" : p.from === "cutting" ? "taking the cutting" : "sowing";
  }
  function tubOf(p) {
    return G.tubs.find((t) => t.plants.includes(p.id));
  }
  function tubLine(p) {
    const t = tubOf(p);
    if (!t) return "";
    const head = `${t.name}: EC ${rng(f1(t.ec[0]), f1(t.ec[1]))}, pH ${rng(f1(t.ph[0]), f1(t.ph[1]))}.`;
    if (G.alone.includes(p.id)) return `${head} Give it a container of its own: its roots take over.`;
    const mates = t.plants.filter((id) => id !== p.id && !G.alone.includes(id)).map((id) => lower(byId(id).name));
    return `${head} Shares with ${mates.slice(0, -1).join(", ")} and ${mates[mates.length - 1]}.`;
  }

  function timeline(p) {
    const end = 140;
    const T = CH.timelineSegs(p, end);
    const times = stageTimes(p);
    let tl = `<div class="rc-track" aria-hidden="true">`;
    for (const t of [0, 28, 56, 84, 112, 140]) tl += `<span class="gl" style="left:${(t / end) * 100}%"></span>`;
    T.segs.forEach((s, i) => {
      if (s.to <= s.from) return;
      tl += `<span class="rc-seg ${i === T.firstIdx ? "first" : ""} ${i === T.segs.length - 1 ? "last" : ""} ${s.open ? "open" : ""}" style="--c:${s.c};left:${(s.from / end) * 100}%;width:${((Math.min(s.to, end) - s.from) / end) * 100}%"></span>`;
    });
    tl += `</div><div class="rc-axis" aria-hidden="true">${[0, 4, 8, 12, 16, 20].map((w, i) => `<span class="${i === 0 ? "first" : i === 5 ? "last" : ""}" style="left:${((w * 7) / end) * 100}%">${w}</span>`).join("")}</div>`;
    const key = ["Start", "Grow", "Harvest"]
      .map((n, i) => (i === 0 && !p.transplant ? "" : `<li><i style="--c:${STAGE_C[i]}"></i><b>${n}</b> ${times[i]}</li>`))
      .join("");
    return `<section class="p-time">
      <h4>Weeks from ${from(p)}</h4>
      ${tl}
      <ul class="p-key">${key}</ul>
    </section>`;
  }

  function stage(i, name, when, facts, tips) {
    const dl = facts.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    const ul = tips && tips.length ? `<ul class="tips">${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
    const dark = i > 0;
    return `<li class="stage">
      <h4><span class="sn${dark ? " dark" : ""}" style="--c:${STAGE_C[i]}">${i + 1}</span><span class="st">${name}</span><span class="when">${when}</span></h4>
      <dl class="facts">${dl}</dl>${ul}
    </li>`;
  }

  function profile(p) {
    const group = G.groups.find((g) => g.id === p.group).name;
    const ppm5 = `${Math.round(p.ec[0] * 500)}–${Math.round(p.ec[1] * 500)}`;
    const ppm7 = `${Math.round(p.ec[0] * 700)}–${Math.round(p.ec[1] * 700)}`;
    const times = stageTimes(p);
    const F = (c) => CH.cToF(c);
    const sproutT = `at ${rng(p.germC[0], p.germC[1])} °C (${rng(F(p.germC[0]), F(p.germC[1]))} °F)`;
    const S = p.start, Gr = p.grow, H = p.pick;
    const startFacts =
      p.from === "crown"
        ? [["Plant", S.sow], ["Set it", S.depth], ["Then", S.cue]]
        : p.from === "cutting"
          ? [["Take", S.sow], ["Root it", S.depth], ["Roots in", `${rng(p.germ[0], p.germ[1])} days ${sproutT}`], ["Move when", `${S.cue}, about day ${p.transplant}`]]
          : [["Sow", S.sow], ["Depth", S.depth], ["Sprouts in", `${rng(p.germ[0], p.germ[1])} days ${sproutT}`], ["Move when", `${S.cue}, about day ${p.transplant}`]];

    return `<article class="profile" id="plant-${p.id}" data-group="${p.group}" data-level="${p.level}" data-mark="${esc(p.latin)}" aria-labelledby="plant-${p.id}-name">
      <header class="p-head">
        ${ART.sprite(p.sprite, "")}
        <div class="p-id">
          <h3 id="plant-${p.id}-name">${esc(p.name)}</h3>
          <p class="latin">${esc(p.latin)}</p>
        </div>
        <div class="p-tags">
          <p class="level">${rating(p.level)}${LEVEL[p.level]}</p>
          <p class="grp">${esc(group)}</p>
          <button type="button" class="p-print screen-only" data-print-plant="${p.id}">Print this plant</button>
        </div>
      </header>
      <div class="p-glance">
        <p class="p-sum">${esc(p.summary)}</p>
        <section class="p-targets">
          <h4>Targets</h4>
          <dl class="specs">
            <div><dt>pH</dt><dd><span class="v">${f1(p.ph[0])}–${f1(p.ph[1])}</span></dd><dd class="m">${mini(p.ph[0], p.ph[1], [5, 7], ART.C.water, ["5.0", "7.0"])}</dd></div>
            <div><dt>EC</dt><dd><span class="v">${f1(p.ec[0])}–${f1(p.ec[1])}</span> mS/cm<small>${ppm5} ppm (500 scale)</small><small>${ppm7} ppm (700 scale)</small></dd><dd class="m">${mini(p.ec[0], p.ec[1], [0, 4], ART.C.water, ["0", "4"])}</dd></div>
            <div><dt>Air</dt><dd><span class="v">${p.airC[0]}–${p.airC[1]} °C</span> <span class="alt">${F(p.airC[0])}–${F(p.airC[1])} °F</span></dd><dd class="m">${mini(p.airC[0], p.airC[1], [5, 35], ART.C.ink, ["5 °C", "35 °C"])}</dd></div>
            <div><dt>Light</dt><dd><span class="v">${p.hours[0]}–${p.hours[1]} hours</span> a day<small>DLI ${p.dli[0]}–${p.dli[1]} mol/m²/day</small></dd><dd class="m">${mini(p.dli[0], p.dli[1], [0, 35], ART.C.light, ["DLI 0", "35"])}</dd></div>
          </dl>
        </section>
        ${timeline(p)}
        <section class="p-sys">
          <dl class="specs">
            <div><dt>Systems</dt><dd class="suit">${SYS.map(([k, n]) => `<span>${suitIcon(p.systems[k])}${n}: ${SUIT[p.systems[k]]}</span>`).join("")}</dd></div>
            <div><dt>Tub</dt><dd>${esc(tubLine(p))}</dd></div>
          </dl>
        </section>
        <section class="p-watch">
          <h4>Watch for</h4>
          <dl>${p.watch.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </section>
        <p class="p-var"><b>Varieties</b> ${esc(p.varieties)}</p>
      </div>
      <div class="p-how">
        <p class="p-run print-only" aria-hidden="true">${ART.sprite(p.sprite, "")}<b>${esc(p.name)}</b><span>How to grow</span></p>
        <ol class="stages">
          ${stage(0, "Start", times[0], startFacts, S.tips)}
          ${stage(1, "Grow", times[1], [["Feed", Gr.feed], ["Spacing", Gr.spacing], ["Net cup", Gr.cup], ["Water use", Gr.water]], Gr.tips)}
          ${stage(2, "Harvest", times[2], [["When", H.when], ["How", H.how], ["Lasts", H.lasts], ["Store", H.store]])}
        </ol>
        <p class="p-dates print-only"><b>My dates</b><span>Started</span><span>Moved</span><span>First harvest</span></p>
      </div>
    </article>`;
  }

  // The plant finder: every plant by group, with a page number in print.
  function finder() {
    return G.groups.map((g) => {
      const items = G.plants.filter((p) => p.group === g.id).map((p) =>
        `<li><a href="#plant-${p.id}">${ART.sprite(p.sprite, "")}<span class="f-name">${esc(p.name)}</span><span class="f-level">${rating(p.level)}${LEVEL[p.level]}</span><span class="f-pg print-only" data-page-for="plant-${p.id}"></span></a></li>`
      ).join("");
      return `<div class="f-group"><h4>${esc(g.name)}</h4><ul>${items}</ul></div>`;
    }).join("");
  }
  function tubTable() {
    const rows = G.tubs.map((t) => {
      const names = t.plants.map((id) => byId(id).name + (G.alone.includes(id) ? " (on its own)" : ""));
      return `<tr><th>${esc(t.name)}</th><td>${esc(names.join(", "))}</td><td class="n">${rng(f1(t.ec[0]), f1(t.ec[1]))}</td><td class="n">${rng(f1(t.ph[0]), f1(t.ph[1]))}</td></tr>`;
    }).join("");
    return `<table><thead><tr><th>Group</th><th>Plants</th><th class="n">EC</th><th class="n">pH</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function buildProfiles() {
    const host = $("[data-profiles]");
    if (host) host.innerHTML = G.plants.map(profile).join("");
    const f = $("[data-finder]");
    if (f) f.innerHTML = finder();
    const t = $("[data-tubs]");
    if (t) t.innerHTML = tubTable();
    const bar = $("[data-plant-bar]");
    if (bar) bar.innerHTML = `<div class="plant-bar-scroll">${G.plants.map((p) => `<a href="#plant-${p.id}">${esc(p.name)}</a>`).join("")}</div>`;
  }

  // Highlight the plant on screen in the jump bar, and print one plant on its own.
  function plantNav() {
    const bar = $("[data-plant-bar] .plant-bar-scroll");
    if (bar && "IntersectionObserver" in window) {
      const links = $$("a", bar);
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const a = links.find((l) => l.getAttribute("href") === `#${e.target.id}`);
          links.forEach((l) => (l === a ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")));
          if (a) bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
        }
      }, { rootMargin: "-30% 0px -65% 0px" });
      $$(".profile").forEach((p) => io.observe(p));
    }
    $$("[data-print-plant]").forEach((b) => b.addEventListener("click", () => {
      const el = document.getElementById(`plant-${b.dataset.printPlant}`);
      const root = document.documentElement;
      root.dataset.printPlant = b.dataset.printPlant;
      el.classList.add("print-me");
      const done = () => {
        delete root.dataset.printPlant;
        el.classList.remove("print-me");
        window.removeEventListener("afterprint", done);
      };
      window.addEventListener("afterprint", done);
      window.print();
    }));
  }

  // ------------------------------------------------------------------ navigation
  function buildNav() {
    const chapters = $$(".chapter[data-title]");
    const items = chapters.map((c, i) => `<li><a href="#${c.id}"><span class="n">${i + 1}</span><span>${esc(c.dataset.title)}</span></a></li>`).join("");
    $$("[data-nav]").forEach((ol) => (ol.innerHTML = items));
    if (!("IntersectionObserver" in window)) return;
    const links = $$(".side a[href^='#']");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === `#${e.target.id}` ? "true" : "false"));
      }
    }, { rootMargin: "-35% 0px -60% 0px" });
    chapters.forEach((c) => io.observe(c));
    $$(".mobile-toc a").forEach((a) => a.addEventListener("click", () => ($(".mobile-toc").open = false)));
  }

  // ------------------------------------------------------------------ tooltips (enhance only; every value is also printed)
  function tooltips() {
    const tip = $(".tip");
    if (!tip) return;
    let cur = null;
    const show = (el, x, y) => {
      tip.textContent = "";
      const b = document.createElement("b");
      b.textContent = el.getAttribute("data-tip-title");
      const s = document.createElement("span");
      s.textContent = el.getAttribute("data-tip-body");
      tip.append(b, s);
      tip.classList.add("on");
      move(x, y);
    };
    const move = (x, y) => {
      const r = tip.getBoundingClientRect();
      let left = x + 14, top = y + 16;
      if (left + r.width > innerWidth - 8) left = x - r.width - 14;
      if (top + r.height > innerHeight - 8) top = y - r.height - 12;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest && e.target.closest("[data-tip-title]");
      if (el && el !== cur) { cur = el; show(el, e.clientX, e.clientY); }
      else if (!el && cur) { cur = null; tip.classList.remove("on"); }
    });
    document.addEventListener("pointermove", (e) => { if (cur) move(e.clientX, e.clientY); });
    document.addEventListener("scroll", () => { if (cur) { cur = null; tip.classList.remove("on"); } }, { passive: true });
  }

  // ------------------------------------------------------------------ calculators
  function calculators() {
    const num = (id) => parseFloat($(id).value) || 0;
    const set = (id, html) => ($(id).innerHTML = html);

    const mix = () => {
      if (!$("#mix-out")) return;
      const vol = num("#mix-vol") * ($("#mix-unit").value === "gal" ? 3.785 : 1);
      const dose = num("#mix-dose");
      const per = $("#mix-dunit").value;
      const perL = per === "L" ? dose : per === "gal" ? dose / 3.785 : (dose * 4.93) / 3.785;
      const ml = vol * perL * parseFloat($("#mix-str").value);
      set("#mix-out", `Add <b>${ml >= 100 ? Math.round(ml) : f1(ml)} mL</b> of each part (about ${f1(ml / 4.93)} teaspoons) to ${f1(vol)} L of water: Part A first, stir, then Part B.`);
    };
    ["#mix-vol", "#mix-unit", "#mix-dose", "#mix-dunit", "#mix-str"].forEach((s) => $(s) && $(s).addEventListener("input", mix));
    mix();

    const ec = () => {
      if (!$("#ec-out")) return;
      const v = num("#ec-in"), from = $("#ec-from").value;
      const e = from === "ec" ? v : v / +from;
      const fits = G.plants.filter((p) => e >= p.ec[0] && e <= p.ec[1]).map((p) => p.name);
      set("#ec-out", `<b>EC ${f1(e)}</b> mS/cm = ${Math.round(e * 500)} ppm (500 scale) = ${Math.round(e * 700)} ppm (700 scale).<br>${fits.length ? `In range for: ${esc(fits.join(", "))}.` : "Outside the range of every plant in this guide."}`);
    };
    ["#ec-in", "#ec-from"].forEach((s) => $(s) && $(s).addEventListener("input", ec));
    ec();

    const sel = $("#seed-crop");
    if (sel) {
      sel.innerHTML = G.microgreens.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join("");
      const seed = () => {
        const m = G.microgreens[+sel.value];
        let area = num("#seed-w") * num("#seed-l");
        if ($("#seed-u").value === "cm") area /= 6.4516;
        const g = (m.seed * area) / 200;
        set("#seed-out", `Use about <b>${g >= 20 ? Math.round(g) : f1(g)} g</b> of ${esc(m.name.toLowerCase())} seed${m.soak ? `, soaked for ${m.soak} hours first` : ""}.`);
      };
      ["#seed-crop", "#seed-w", "#seed-l", "#seed-u"].forEach((s) => $(s).addEventListener("input", seed));
      seed();
    }
  }

  // ------------------------------------------------------------------ typography
  // Join a number to its unit with a no-break space so "27 °C" never splits,
  // and keep number ranges such as "0.8–1.4" on one line.
  function glueUnits(root) {
    const re = /(\d) (°[CF]|cm|mm|in|L|mL|g|kg|lb|h|qt|gal|mS\/cm|ppm|days?|weeks?|hours?|minutes?)(?=[\s.,;:)]|$)/g;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      if (n.parentElement && n.parentElement.closest("svg, script, style")) continue;
      const t = n.nodeValue.replace(re, "$1\u00a0$2").replace(/(\d)–(\d)/g, "$1\u2060–\u2060$2");
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }

  // ------------------------------------------------------------------ go
  function init() {
    render();
    glueUnits(document.body);
    buildNav();
    tooltips();
    plantNav();
    calculators();
    const done = () => {
      document.documentElement.dataset.ready = "1";
      // The profiles are drawn after the browser's own jump to #plant-..., so jump again.
      const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(done);
    else done();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
