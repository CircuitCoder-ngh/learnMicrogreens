/*
 * Roots in Water: charts and data tables.
 *
 * Range charts and timelines are built in HTML and CSS so their text stays
 * crisp and legible at any width and in print. The two charts that need
 * curves (nutrient availability, dissolved oxygen) are SVG.
 */
(function () {
  const CH = (window.CHARTS = {});
  const C = window.ART.C;
  const esc = window.ART.esc;
  const G = window.GUIDE;

  const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
  const pct = (v, [a, b]) => ((v - a) / (b - a)) * 100;
  const cToF = (c) => Math.round(c * 1.8 + 32);
  const range = (a, b, fmt = (x) => x) => `${fmt(a)}–${fmt(b)}`;
  CH.cToF = cToF;

  // tooltip payload, read by app.js and inserted with textContent
  const tip = (title, body) => ` data-tip-title="${esc(title)}" data-tip-body="${esc(body)}"`;

  // ------------------------------------------------------------------ range charts
  /*
   * panels: [{ title, sub, domain, ticks, tickFmt, color, band, get(row) -> {lo, hi, label} | {segs:[...]}, tip(row) }]
   * rows:   [{ group, label, ...data }]
   */
  function rangeChart({ title, note, legend, panels, rows, valueCol }) {
    const n = panels.length;
    let h = `<div class="rchart" style="--panels:${n}">`;
    h += `<div class="rchart-head"><h4>${esc(title)}</h4>${note ? `<p>${esc(note)}</p>` : ""}</div>`;
    if (legend) h += `<div class="rc-legend">${legend}</div>`;
    h += `<div class="rc-panels"${valueCol ? ` style="grid-template-columns: var(--lab, 8.5rem) repeat(${n}, minmax(0,1fr)) auto"` : ""}>`;
    h += `<div></div>` + panels.map((p) => `<div class="rc-ptitle">${esc(p.title)} ${p.sub ? `<span>${esc(p.sub)}</span>` : ""}</div>`).join("");
    if (valueCol) h += `<div class="rc-ptitle" style="text-align:right">${esc(valueCol.title)}</div>`;
    let lastGroup = null;
    for (const r of rows) {
      if (r.group && r.group !== lastGroup) {
        h += `<div class="rc-group">${esc(r.groupName)}</div>`;
        lastGroup = r.group;
      }
      h += `<div class="rc-label">${esc(r.label)}</div>`;
      for (const p of panels) {
        const d = p.domain;
        let cell = `<div class="rc-track">`;
        if (p.band) cell += `<span class="band" style="left:${pct(p.band[0], d)}%;width:${pct(p.band[1], d) - pct(p.band[0], d)}%"></span>`;
        for (const t of p.ticks) cell += `<span class="gl" style="left:${pct(t, d)}%"></span>`;
        const v = p.get(r);
        if (v.segs) {
          v.segs.forEach((s, i) => {
            if (s.to <= s.from) return;
            const cls = ["rc-seg", s.cls || "", i === v.firstIdx ? "first" : "", i === v.segs.length - 1 ? "last" : "", s.open ? "open" : ""].join(" ");
            cell += `<span class="${cls}" style="--c:${s.c};left:${pct(s.from, d)}%;width:${pct(Math.min(s.to, d[1]), d) - pct(s.from, d)}%"></span>`;
          });
          if (v.marker != null) cell += `<span class="rc-mark" style="left:${pct(v.marker, d)}%"></span>`;
        } else {
          const lo = pct(v.lo, d), hi = pct(v.hi, d);
          cell += `<span class="rc-bar" style="--c:${p.color};left:${lo}%;width:${Math.max(hi - lo, 1.2)}%"></span>`;
          if (v.label) {
            cell += hi < 74
              ? `<span class="rc-val" style="left:${hi}%">${esc(v.label)}</span>`
              : `<span class="rc-val" style="right:${100 - lo}%">${esc(v.label)}</span>`;
          }
        }
        cell += `</div>`;
        const t = p.tip ? p.tip(r) : null;
        h += `<div class="rc-cell"${t ? tip(t[0], t[1]) : ""}>${cell}</div>`;
      }
      if (valueCol) h += `<div class="rc-label num" style="justify-content:flex-end;white-space:nowrap">${esc(valueCol.get(r))}</div>`;
    }
    h += `<div></div>` + panels.map((p) => `<div class="rc-axis">${p.ticks.map((t, i) => `<span class="${i === 0 ? "first" : i === p.ticks.length - 1 ? "last" : ""}" style="left:${pct(t, p.domain)}%">${esc(p.tickFmt ? p.tickFmt(t) : t)}</span>`).join("")}</div>`).join("");
    if (valueCol) h += `<div></div>`;
    h += `</div></div>`;
    return h;
  }
  CH.rangeChart = rangeChart;

  function plantRows() {
    const gname = Object.fromEntries(G.groups.map((g) => [g.id, g.name]));
    return G.plants.map((p) => ({ ...p, label: p.name, groupName: gname[p.group] }));
  }

  CH.solution = () =>
    rangeChart({
      title: "Solution targets for each plant",
      note: "Shaded: pH 5.5 to 6.5, where every nutrient is available",
      rows: plantRows(),
      panels: [
        {
          title: "pH", domain: [5.0, 7.0], ticks: [5.0, 5.5, 6.0, 6.5, 7.0], tickFmt: f1, color: C.water, band: [5.5, 6.5],
          get: (r) => ({ lo: r.ph[0], hi: r.ph[1], label: range(r.ph[0], r.ph[1], f1) }),
          tip: (r) => [r.name, `pH ${range(r.ph[0], r.ph[1], f1)}`],
        },
        {
          title: "EC", sub: "mS/cm", domain: [0, 4], ticks: [0, 1, 2, 3, 4], color: C.water,
          get: (r) => ({ lo: r.ec[0], hi: r.ec[1], label: range(r.ec[0], r.ec[1], f1) }),
          tip: (r) => [r.name, `EC ${range(r.ec[0], r.ec[1], f1)} mS/cm, about ${r.ec[0] * 500}–${r.ec[1] * 500} ppm (500 scale)`],
        },
      ],
    });

  CH.climate = () =>
    rangeChart({
      title: "Climate targets for each plant",
      note: "Air temperature for best growth, and daily light",
      rows: plantRows(),
      panels: [
        {
          title: "Air temperature", sub: "°C", domain: [5, 35], ticks: [5, 10, 15, 20, 25, 30, 35], color: C.ink,
          get: (r) => ({ lo: r.airC[0], hi: r.airC[1], label: `${range(r.airC[0], r.airC[1])} °C` }),
          tip: (r) => [r.name, `${range(r.airC[0], r.airC[1])} °C (${range(cToF(r.airC[0]), cToF(r.airC[1]))} °F)`],
        },
        {
          title: "Daily light integral", sub: "mol/m²/day", domain: [0, 35], ticks: [0, 10, 20, 30], color: C.light,
          get: (r) => ({ lo: r.dli[0], hi: r.dli[1], label: range(r.dli[0], r.dli[1]) }),
          tip: (r) => [r.name, `DLI ${range(r.dli[0], r.dli[1])}, ${range(r.hours[0], r.hours[1])} hours of light a day`],
        },
      ],
    });

  const PH_COLORS = { start: C.leaf1, grow: C.leaf2, harvest: C.leaf3 };
  function timelineSegs(p, end) {
    const [h0, h1] = p.harvest;
    const segs = [
      { from: 0, to: p.transplant, c: PH_COLORS.start },
      { from: p.transplant, to: h0, c: PH_COLORS.grow },
      { from: h0, to: h1 == null ? end : h1, c: PH_COLORS.harvest, open: h1 == null },
    ];
    return { segs, firstIdx: segs.findIndex((s) => s.to > s.from) };
  }
  const wk = (d) => Math.round(d / 7);
  function harvestText(p) {
    const [h0, h1] = p.harvest;
    return h1 == null ? `from wk ${wk(h0)}` : `wk ${wk(h0)}–${wk(h1)}`;
  }
  CH.harvestText = harvestText;
  CH.timelineSegs = timelineSegs;

  CH.timeline = () => {
    const end = 140;
    const legend =
      `<span><i style="--c:${PH_COLORS.start}"></i>Seed to transplant</span>` +
      `<span><i style="--c:${PH_COLORS.grow}"></i>Growing in the system</span>` +
      `<span><i style="--c:${PH_COLORS.harvest}"></i>Harvest window; an arrow means it keeps producing</span>`;
    const rows = plantRows().map((r) => ({
      ...r,
      label: r.id === "strawberry" ? "Strawberry (crown)" : r.id === "mint" ? "Mint (cutting)" : r.name,
    }));
    return rangeChart({
      title: "From sowing to harvest",
      note: "Weeks from sowing; typical timings at the target temperatures",
      legend,
      rows,
      valueCol: { title: "First harvest", get: harvestText },
      panels: [
        {
          title: "", domain: [0, end], ticks: [0, 14, 28, 42, 56, 70, 84, 98, 112, 126, 140], tickFmt: (t) => (t % 28 === 0 ? `${t / 7}` : ""),
          get: (r) => timelineSegs(r, end),
          tip: (r) => [r.name, `${r.transplant ? `Transplant at about ${r.transplant} days. ` : ""}First harvest at about ${r.harvest[0]} days${r.harvest[1] ? `, finished by ${r.harvest[1]}` : ", then keeps producing"}.`],
        },
      ],
    });
  };

  // ------------------------------------------------------------------ microgreens
  const MG = { black: "#46585f", light: C.light, harvest: C.leaf };
  CH.microTimeline = () => {
    const legend =
      `<span><i class="hatch"></i>Blackout, covered</span>` +
      `<span><i style="--c:${MG.light}"></i>Under light</span>` +
      `<span><i style="--c:${MG.harvest}"></i>Harvest window</span>` +
      `<span><i class="soak-key"></i>Soak seeds first</span>`;
    const rows = G.microgreens.map((m) => ({ ...m, label: m.name }));
    return rangeChart({
      title: "Microgreens: days from sowing",
      note: "At 18 to 24 °C (65 to 75 °F)",
      legend,
      rows,
      valueCol: { title: "Harvest", get: (m) => `day ${m.harvest[0]}–${m.harvest[1]}` },
      panels: [
        {
          title: "", domain: [0, 22], ticks: [0, 4, 8, 12, 16, 20], tickFmt: (t) => `${t}`,
          get: (m) => ({
            segs: [
              { from: 0, to: m.blackout, c: MG.black, cls: "hatch" },
              { from: m.blackout, to: m.harvest[0], c: MG.light },
              { from: m.harvest[0], to: m.harvest[1], c: MG.harvest },
            ],
            firstIdx: 0,
            marker: m.soak ? 0 : null,
          }),
          tip: (m) => [m.name, `${m.soak ? `Soak ${m.soak} h. ` : ""}Blackout ${m.blackout} days, harvest day ${m.harvest[0]} to ${m.harvest[1]}.`],
        },
      ],
    });
  };

  CH.microTable = () => {
    let h = `<table><caption>Microgreens on mats, per 25 × 50 cm (10 × 20 in) tray</caption><thead><tr><th>Crop</th><th class="n">Seed, g</th><th class="n">Soak, h</th><th class="n">Blackout, days</th><th class="n">Harvest, day</th><th>Notes</th></tr></thead><tbody>`;
    for (const m of G.microgreens) {
      h += `<tr><th>${esc(m.name)}</th><td class="n">${m.seed}</td><td class="n">${m.soak || "none"}</td><td class="n">${m.blackout}</td><td class="n">${m.harvest[0]}–${m.harvest[1]}</td><td>${esc(m.note)}</td></tr>`;
    }
    return h + `</tbody></table>`;
  };

  // ------------------------------------------------------------------ EC table
  CH.ecTable = () => {
    const use = {
      0.4: "Seedlings, microgreen feed", 0.8: "Lettuce, low end", 1.0: "Lettuce, arugula", 1.2: "Lettuce, basil, kale",
      1.4: "Basil, herbs", 1.6: "Kale, bok choy, spinach", 1.8: "Chard, cilantro, strawberry", 2.0: "Chard, mint, chives",
      2.4: "Tomatoes, peppers", 3.0: "Tomatoes in full fruit",
    };
    let h = `<table><caption>EC and ppm</caption><thead><tr><th class="n">EC, mS/cm</th><th class="n">ppm, 500 scale</th><th class="n">ppm, 700 scale</th><th>Typical use</th></tr></thead><tbody>`;
    for (const e of G.ecSteps) h += `<tr><td class="n"><strong>${f1(e)}</strong></td><td class="n">${Math.round(e * 500)}</td><td class="n">${Math.round(e * 700)}</td><td>${esc(use[e] || "")}</td></tr>`;
    return h + `</tbody></table>`;
  };

  // ------------------------------------------------------------------ DLI table (sequential magenta)
  function mix(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  CH.dli = () => {
    const { ppfd, hours } = G.dliTable;
    const max = 33;
    let h = `<div class="table-wrap"><table class="dli-table"><caption>DLI (mol/m²/day) for each light intensity and day length</caption><thead><tr><th>PPFD, µmol/m²/s</th>${hours.map((x) => `<th class="n">${x} h</th>`).join("")}</tr></thead><tbody>`;
    for (const p of ppfd) {
      h += `<tr><th class="n" style="text-align:left">${p}</th>`;
      for (const hr of hours) {
        const v = p * hr * 0.0036;
        const t = Math.min(v / max, 1);
        const bg = t < 0.5 ? mix("#fbf0f6", "#d27ab0", t / 0.5) : mix("#d27ab0", "#6e2458", (t - 0.5) / 0.5);
        const dark = t > 0.42;
        const zone = v >= 12 && v <= 17 ? " greens" : "";
        h += `<td class="n dli${zone}" style="background:${bg};color:${dark ? "#fff" : C.text}"${tip(`${p} µmol/m²/s for ${hr} h`, `DLI ${f1(v)} mol/m²/day`)}>${f1(v)}</td>`;
      }
      h += `</tr>`;
    }
    h += `</tbody></table></div>`;
    h += `<p class="dli-key"><span class="k greens"></span> Outlined: DLI 12 to 17, the target for leafy greens and most herbs. Microgreens need 6 to 12; tomatoes and peppers 20 to 30.</p>`;
    return h;
  };

  // ------------------------------------------------------------------ nutrient availability (SVG)
  function smoothPath(pts) {
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  CH.availability = () => {
    const rows = G.nutrientAvailability, steps = G.phSteps;
    const W = 520, L = 112, R = 508, top = 40, rh = 25, H = top + rows.length * rh + 34;
    const x = (ph) => L + ((ph - 4) / 4) * (R - L);
    let s = "";
    // bands
    s += `<rect x="${x(5.5)}" y="${top - 8}" width="${x(6.5) - x(5.5)}" height="${rows.length * rh + 8}" fill="${C.waterTint}"/>`;
    s += `<rect x="${x(5.8)}" y="${top - 8}" width="${x(6.2) - x(5.8)}" height="${rows.length * rh + 8}" fill="${C.waterTint2}"/>`;
    s += `<text x="${x(6.0)}" y="${top - 26}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${C.ink}">Target 5.8–6.2</text>`;
    s += `<text x="${x(6.0)}" y="${top - 13}" text-anchor="middle" font-size="11.5" fill="${C.muted}">all available 5.5–6.5</text>`;
    for (const t of [4, 5, 6, 7, 8]) s += `<path d="M${x(t)},${top - 8} V${top + rows.length * rh}" stroke="${C.rule}" stroke-width="1"/>`;
    rows.forEach((r, i) => {
      const cy = top + i * rh + rh / 2;
      const upper = r.v.map((v, k) => [x(steps[k]), cy - v * 7.5]);
      const lower = r.v.map((v, k) => [x(steps[k]), cy + v * 7.5]).reverse();
      const d = smoothPath(upper) + " L" + smoothPath(lower).slice(1) + " Z";
      s += `<path d="${d}" fill="${C.water}"${tip(r.n, describe(r))}/>`;
      s += `<text x="${L - 10}" y="${cy + 4.5}" text-anchor="end" font-size="12.5" fill="${C.text}"><tspan font-weight="700" fill="${C.ink}">${r.s}</tspan> ${esc(r.n)}</text>`;
    });
    const ay = top + rows.length * rh + 6;
    s += `<path d="M${L},${ay} H${R}" stroke="#b8c6ca"/>`;
    for (const t of [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8]) {
      s += `<path d="M${x(t)},${ay} v4" stroke="#b8c6ca"/>`;
      if (t % 1 === 0) s += `<text x="${x(t)}" y="${ay + 18}" text-anchor="middle" font-size="12" fill="${C.muted}">${f1(t)}</text>`;
    }
    s += `<text x="${L - 26}" y="${ay + 18}" text-anchor="end" font-size="12" font-weight="700" fill="${C.muted}">pH</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic of nutrient availability by pH from 4 to 8. Most nutrients are fully available between pH 5.5 and 6.5. Iron, manganese, zinc and copper fall off above pH 6.5; molybdenum falls off below pH 6." xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };
  function describe(r) {
    const best = G.phSteps.filter((_, k) => r.v[k] >= 0.95);
    return best.length ? `Most available around pH ${f1(best[0])} to ${f1(best[best.length - 1])}` : "";
  }

  // ------------------------------------------------------------------ pH ruler (diverging, gray midpoint)
  CH.phRuler = () => {
    // An action guide, so zones are equal width (ordinal), not to scale.
    const W = 520, H = 136, L = 6, R = 514, zw = (R - L) / 5;
    const zones = [
      { c: "#d9603b", t: ["Below 5.5", "Add pH Up, a", "little at a time"], tc: "#fff" },
      { c: "#f2b9a2", t: ["5.5 to 5.8", "Fine; it will", "drift up"] },
      { c: "#e9eef0", t: ["5.8 to 6.2", "Target:", "leave it alone"] },
      { c: "#b6c3ea", t: ["6.2 to 6.5", "Fine; bring it", "down next check"] },
      { c: "#3f56b0", t: ["Above 6.5", "Add pH Down, a", "few drops at a time"], tc: "#fff" },
    ];
    let s = "";
    zones.forEach((z, i) => {
      const x0 = L + i * zw, cx = x0 + zw / 2;
      s += `<rect x="${x0 + 1}" y="30" width="${zw - 2}" height="28" rx="${i === 0 || i === 4 ? 5 : 0}" fill="${z.c}"/>`;
      s += `<text x="${cx}" y="80" text-anchor="middle" font-size="12.5" fill="${C.text}"><tspan x="${cx}" font-weight="700" fill="${C.ink}">${esc(z.t[0])}</tspan><tspan x="${cx}" dy="16">${esc(z.t[1])}</tspan><tspan x="${cx}" dy="15">${esc(z.t[2])}</tspan></text>`;
    });
    ["5.5", "5.8", "6.2", "6.5"].forEach((v, i) => {
      const x = L + (i + 1) * zw;
      s += `<path d="M${x},26 V62" stroke="${C.ink}" stroke-width="1.2"/><text x="${x}" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="${C.ink}">${v}</text>`;
    });
    const cx = L + 2.5 * zw;
    s += `<path d="M${cx - 8},44 l5,5 l11,-12" stroke="${C.leaf3}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<text x="${L}" y="20" font-size="12" fill="${C.muted}">More acid</text><text x="${R}" y="20" text-anchor="end" font-size="12" fill="${C.muted}">More alkaline</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="pH action guide: below 5.5 add pH Up; 5.5 to 5.8 is fine; 5.8 to 6.2 is the target; 6.2 to 6.5 is fine; above 6.5 add pH Down." xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };

  // ------------------------------------------------------------------ dissolved oxygen (line)
  CH.oxygen = () => {
    const data = G.oxygen;
    const W = 520, H = 252, L = 46, R = 500, T = 26, B = 198;
    const x = (t) => L + ((t - 5) / 30) * (R - L);
    const y = (v) => B - ((v - 6) / 8) * (B - T);
    let s = "";
    s += `<rect x="${x(18)}" y="${T}" width="${x(22) - x(18)}" height="${B - T}" fill="${C.waterTint}"/>`;
    s += `<text x="${x(20)}" y="${T + 14}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.ink}">Target</text><text x="${x(20)}" y="${T + 28}" text-anchor="middle" font-size="11.5" fill="${C.muted}">18–22 °C</text>`;
    for (const v of [6, 8, 10, 12]) {
      s += `<path d="M${L},${y(v)} H${R}" stroke="${v === 6 ? "#b8c6ca" : C.rule}" stroke-width="1"/>`;
      s += `<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="${C.muted}">${v}</text>`;
    }
    s += `<text x="${L - 8}" y="${T - 10}" text-anchor="end" font-size="11.5" fill="${C.muted}">mg/L</text>`;
    for (const t of [5, 10, 15, 20, 25, 30, 35]) {
      s += `<text x="${x(t)}" y="${B + 18}" text-anchor="middle" font-size="12" fill="${C.muted}">${t} °C</text>`;
      s += `<text x="${x(t)}" y="${B + 33}" text-anchor="middle" font-size="11" fill="${C.muted}">${cToF(t)} °F</text>`;
    }
    const pts = data.map(([t, v]) => [x(t), y(v)]);
    s += `<path d="${smoothPath(pts)}" fill="none" stroke="${C.water}" stroke-width="2.5" stroke-linecap="round"/>`;
    data.forEach(([t, v], i) => {
      s += `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="4.5" fill="${C.water}" stroke="#fff" stroke-width="2"/>`;
      s += `<rect x="${pts[i][0] - 18}" y="${T}" width="36" height="${B - T}" fill="transparent"${tip(`${t} °C (${cToF(t)} °F)`, `${f1(v)} mg/L of dissolved oxygen`)}/>`;
    });
    // selective direct labels: cold end, target, warm end
    for (const [t, v, dx, dy, anchor] of [[5, 12.8, 10, -10, "start"], [20, 9.1, 10, -10, "start"], [35, 7.0, -2, 22, "end"]]) {
      s += `<text x="${x(t) + dx}" y="${y(v) + dy}" text-anchor="${anchor}" font-size="12.5" font-weight="700" fill="${C.ink}">${f1(v)} mg/L</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dissolved oxygen falls as water warms: 12.8 mg/L at 5 °C, 9.1 at 20 °C, 7.0 at 35 °C." xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  };

  // ------------------------------------------------------------------ symptom guide
  CH.SYMPTOMS = [
    { k: "nitrogen", t: "Old leaves pale, then yellow", c: "Nitrogen shortage. The solution is too weak or too old.", f: "Check EC; raise it to target, or change the solution." },
    { k: "magnesium", t: "Old leaves yellow between green veins", c: "Magnesium shortage, common with soft or filtered water.", f: "Check pH; add Cal-Mag at the label rate." },
    { k: "iron", t: "New leaves yellow, veins stay green", c: "Iron locked out, almost always because pH is above 6.5.", f: "Bring pH back to 5.8–6.2." },
    { k: "tipburn", t: "Brown edges on young inner leaves", c: "Tipburn: calcium cannot reach fast-growing leaves in heat or still air.", f: "Add a small fan, cool the room, keep EC in range, harvest sooner." },
    { k: "burn", t: "Brown, crisp tips on older leaves", c: "Nutrient burn: EC too high.", f: "Top up with plain water to bring EC down." },
    { k: "phosphorus", t: "Dark leaves, purple undersides, slow growth", c: "Phosphorus shortage, or roots too cold to take it up.", f: "Check EC; keep water above 16 °C (61 °F). Some varieties are purple by nature." },
    { k: "rot", t: "Brown, slimy, smelly roots", c: "Root rot from warm, poorly aerated water.", f: "Cool the water, add air, remove dead roots, clean the system and mix fresh solution." },
    { k: "healthy", t: "For comparison: healthy roots", c: "White to cream, crisp and branching, with fine hairs; they smell fresh.", f: "" },
    { k: "stretch", t: "Tall, pale, floppy seedlings", c: "Not enough light, or light too far away.", f: "Lower the light or add hours. Give light the day they sprout." },
    { k: "bleach", t: "Pale, bleached top leaves", c: "Too much light, or the light is too close.", f: "Raise the light or shorten the day." },
    { k: "bolt", t: "Flower stalk, bitter leaves", c: "Bolting, from heat or long days.", f: "Harvest now. Next time grow cooler, shorter days, slow-bolt varieties." },
    { k: "algae", t: "Green slime on cubes or in the tote", c: "Algae, from light reaching wet surfaces.", f: "Cover cube tops, block light leaks, clean between crops." },
  ];
  CH.symptoms = () =>
    CH.SYMPTOMS.map((s) => `<div class="symptom">${window.ART.symptom(s.k)}<div><h4>${esc(s.t)}</h4><p>${esc(s.c)}</p>${s.f ? `<p class="fix"><strong>Fix:</strong> ${esc(s.f)}</p>` : ""}</div></div>`).join("");
})();
