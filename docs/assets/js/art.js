/*
 * Roots in Water: illustrations.
 *
 * Every diagram is drawn as SVG from a few parametric parts (leaves, roots,
 * net cups, totes) so the whole book shares one drawing style. Each function
 * returns an SVG string; app.js swaps it into the page.
 */
(function () {
  const ART = (window.ART = {});

  const C = {
    ink: "#16404c", text: "#26353b", muted: "#5d6b70", rule: "#d5e2e6", paper: "#ffffff",
    water: "#2a78a8", waterDeep: "#1f5f86", waterTint: "#e3f0f6", waterTint2: "#cfe5ef",
    leaf: "#2f8a3a", leaf1: "#86c27f", leaf2: "#4f9e4c", leaf3: "#23692a",
    light: "#b03a86", lightDeep: "#8a3170", lightTint: "#f8e9f2",
    root: "#fffaf0", rootEdge: "#c4b48c", rootRot: "#8a6a3e", rootRotEdge: "#5e4526",
    tote: "#3a4c53", lid: "#2b3a40", cup: "#2b3a40",
    cube: "#dcd3b2", cubeEdge: "#b3a679", coir: "#9a7652", stem: "#5f9a4f",
    yellow: "#e2cf5a", brown: "#9b6a3a", purple: "#6d3f73",
  };
  ART.C = C;

  // ------------------------------------------------------------------ helpers
  const f = (n) => (Math.round(n * 10) / 10).toString();
  let uid = 0;
  const id = (p) => `${p}${++uid}`;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function svg(w, h, body, label, cls = "") {
    const a = label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`;
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${a} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  ART.esc = esc;

  // Catmull-Rom spline through points, as a cubic Bezier path
  function smooth(pts) {
    if (pts.length < 2) return "";
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
    }
    return d;
  }

  function text(x, y, str, o = {}) {
    const lines = Array.isArray(str) ? str : [str];
    const size = o.size || 13.5, lh = o.lh || size * 1.22;
    const attrs = [
      `x="${f(x)}"`, `y="${f(y)}"`, `font-size="${size}"`,
      `fill="${o.fill || C.text}"`,
      o.anchor ? `text-anchor="${o.anchor}"` : "",
      o.weight ? `font-weight="${o.weight}"` : "",
      o.halo ? `stroke="${o.halo}" stroke-width="${o.haloW || 4}" paint-order="stroke" stroke-linejoin="round"` : "",
    ].join(" ");
    return `<text ${attrs}>${lines
      .map((l, i) => `<tspan x="${f(x)}" dy="${i ? lh : 0}"${i === 0 && o.boldFirst ? ' font-weight="700" fill="' + (o.boldFill || C.ink) + '"' : ""}>${esc(l)}</tspan>`)
      .join("")}</text>`;
  }

  // a label with a thin leader line from (px,py) on the drawing to the text
  function callout(px, py, tx, ty, lines, o = {}) {
    const anchor = o.anchor || (tx < px ? "end" : "start");
    const gap = anchor === "end" ? 5 : anchor === "start" ? -5 : 0;
    const ly = o.ly != null ? o.ly : ty - 4.5;
    return `<g class="callout">
      <path d="M${f(px)},${f(py)} L${f(o.elbow ? o.elbow : tx + gap)},${f(ly)}${o.elbow ? ` L${f(tx + gap)},${f(ly)}` : ""}" stroke="${C.muted}" stroke-width="1" fill="none"/>
      <circle cx="${f(px)}" cy="${f(py)}" r="2.4" fill="${C.muted}" stroke="${C.paper}" stroke-width="1"/>
      ${text(tx, ty, lines, { anchor, boldFirst: o.boldFirst !== false, size: o.size })}
    </g>`;
  }

  // ------------------------------------------------------------------ leaves
  // Outline of a leaf with its base at (0,0) and tip at (0,-len).
  function leafPath(len, wid, o = {}) {
    const N = o.n || 36, pet = o.petiole || 0, bend = o.bend || 0, a = o.a || 0.75;
    const pw = o.pw != null ? o.pw : 0.7;
    const R = [], L = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      let hr, hl;
      if (t < pet) { hr = hl = pw; }
      else {
        const u = (t - pet) / (1 - pet);
        let hw = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, a)), o.full || 1);
        if (o.lobes) hw *= 1 - (o.ld || 0.4) * (0.5 + 0.5 * Math.cos(2 * Math.PI * o.lobes * u)) * (1 - u * 0.6);
        if (o.ruffle) hw *= 1 + o.ruffle * Math.sin(2 * Math.PI * (o.rf || 7) * u);
        hr = hl = hw;
        if (o.teeth) {
          hr *= 1 - (o.td || 0.15) * ((u * o.teeth) % 1);
          hl *= 1 - (o.td || 0.15) * ((u * o.teeth + 0.5) % 1);
        }
        hr = Math.max(hr, i === N ? 0 : 0.3); hl = Math.max(hl, i === N ? 0 : 0.3);
      }
      const cx = bend * len * t * t, y = -len * t;
      R.push([cx + hr, y]); L.push([cx - hl, y]);
    }
    return "M" + [...R, ...L.reverse()].map((p) => f(p[0]) + "," + f(p[1])).join("L") + "Z";
  }

  function leaf(x, y, ang, len, wid, fill, o = {}) {
    const bend = o.bend || 0, pet = o.petiole || 0;
    let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(ang)})">`;
    s += `<path d="${leafPath(len, wid, o)}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 0.8}"` : ""}/>`;
    if (o.vein !== false) {
      const t0 = o.veinFromBase ? 0 : pet;
      const x0 = bend * len * t0 * t0, y0 = -len * t0;
      s += `<path d="M${f(x0)},${f(y0)} Q${f(bend * len * 0.5 * (t0 + 0.9) * 0.5)},${f(-len * (t0 + 0.9) / 2)} ${f(bend * len * 0.81)},${f(-len * 0.9)}" stroke="${o.vein || "rgba(255,255,255,.45)"}" stroke-width="${o.vw || 1}" fill="none" stroke-linecap="round"/>`;
    }
    if (o.extra) s += o.extra;
    return s + "</g>";
  }

  // point and tangent angle (deg, 0 = up) on a quadratic Bezier
  function qpt(p0, p1, p2, t) {
    const x = (1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0];
    const y = (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1];
    const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    return [x, y, (Math.atan2(dx, -dy) * 180) / Math.PI];
  }

  // ------------------------------------------------------------------ plants
  // Each draws a plant with its base at (0,0), growing up (negative y).
  const P = {};

  P.lettuce = () => {
    const L = [
      [-74, 40, 24, "#6aa957"], [74, 40, 24, "#6aa957"], [-50, 46, 26, "#78b663"], [50, 46, 26, "#78b663"],
      [-25, 50, 26, "#88c370"], [25, 50, 26, "#88c370"], [0, 50, 25, "#96cc7c"], [-12, 36, 19, "#add996"], [12, 36, 19, "#add996"], [0, 27, 14, "#c4e4a6"],
    ];
    return L.map(([a, l, w, c]) => leaf(0, 0, a, l, w, c, { a: 1.35, full: 0.7, ruffle: 0.08, rf: 9, vein: "rgba(255,255,255,.55)", vw: 1.2 })).join("");
  };
  P.spinach = () =>
    [[-66, 40, 14], [66, 40, 14], [-42, 46, 15], [42, 46, 15], [-16, 49, 15], [16, 49, 15], [0, 36, 11]]
      .map(([a, l, w], i) => leaf(0, 0, a, l, w, i % 2 ? "#3c8638" : "#4a9645", { petiole: 0.32, pw: 1, a: 0.8, bend: a > 0 ? 0.08 : -0.08, vein: "rgba(255,255,255,.35)" }))
      .join("");
  P.kale = () =>
    [[-52, 52], [52, 52], [-30, 58], [30, 58], [-9, 62], [11, 60]]
      .map(([a, l], i) => leaf(0, 0, a, l, 14, i % 2 ? "#4b8466" : "#5a9675", { petiole: 0.2, pw: 1.2, a: 0.85, teeth: 11, td: 0.38, ruffle: 0.1, rf: 11, bend: a > 0 ? 0.06 : -0.06, vein: "#d5e6d6", vw: 1.5 }))
      .join("");
  P.chard = () => {
    const S = [[-36, 54, "#c8324a"], [36, 54, "#e0a526"], [-17, 60, "#d0517e"], [18, 60, "#c8324a"], [0, 64, "#f0c419"]];
    return S.map(([a, l, c]) => leaf(0, 0, a, l, 15, "#2f7a3a", { petiole: 0.42, pw: 1.8, a: 0.8, ruffle: 0.06, rf: 8, vein: c, vw: 1.6, veinFromBase: true, extra: `<path d="M0,0 L0,${f(-l * 0.42)}" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>` })).join("");
  };
  P.bokchoy = () => {
    let s = "";
    for (const a of [-27, 27, -13, 13, 0]) {
      const r = (a * Math.PI) / 180, sl = 28;
      const ex = Math.sin(r) * sl, ey = -Math.cos(r) * sl;
      const nx = Math.cos(r), ny = Math.sin(r);
      s += `<path d="M${f(-2.2 * nx)},${f(-2.2 * ny)} L${f(ex - 5 * nx)},${f(ey - 5 * ny)} L${f(ex + 5 * nx)},${f(ey + 5 * ny)} L${f(2.2 * nx)},${f(2.2 * ny)}Z" fill="#eef3e2" stroke="#b9c8a4" stroke-width="0.9"/>`;
      s += leaf(ex, ey, a, 32, 14, "#3d8a43", { a: 1.5, full: 0.8, vein: "#e3edd2", vw: 2.4 });
    }
    return s;
  };
  P.arugula = () =>
    [-64, 64, -42, 42, -20, 20, 0]
      .map((a, i) => leaf(0, 0, a, 40 + (i % 3) * 3, 11, i % 2 ? "#4f9a45" : "#5ba650", { petiole: 0.12, pw: 0.9, lobes: 4, ld: 0.6, a: 0.95, bend: a > 0 ? 0.1 : -0.1, vein: "rgba(255,255,255,.4)" }))
      .join("");
  P.watercress = () => {
    let s = "";
    const stems = [[[0, 0], [-30, -6], [-38, -34]], [[0, 0], [-8, -30], [-14, -54]], [[0, 0], [10, -28], [16, -52]], [[0, 0], [30, -8], [40, -30]]];
    stems.forEach((st, k) => {
      s += `<path d="M0,0 Q${st[1][0]},${st[1][1]} ${st[2][0]},${st[2][1]}" stroke="#5f8f3e" stroke-width="1.6" fill="none"/>`;
      [0.35, 0.5, 0.65, 0.8, 0.92, 1].forEach((t, i) => {
        const [x, y, ang] = qpt(st[0], st[1], st[2], t);
        const side = i % 2 ? 1 : -1;
        const sz = t === 1 ? 11 : 8.5;
        s += leaf(x, y, ang + (t === 1 ? 0 : side * 55), sz, sz * 0.62, (i + k) % 2 ? "#3d7f3a" : "#4c8f45", { a: 1, full: 0.6, vein: false });
      });
    });
    return s;
  };
  P.basil = () => {
    let s = "";
    const stems = [[[0, 0], [-12, -22], [-26, -46]], [[0, 0], [12, -20], [26, -44]], [[0, 0], [1, -32], [0, -64]]];
    stems.forEach((st, k) => {
      s += `<path d="M${st[0]} Q${st[1]} ${st[2]}" stroke="${C.stem}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      [[0.42, 18, 9.5], [0.74, 15, 8]].forEach(([t, l, w], i) => {
        const [x, y, ang] = qpt(st[0], st[1], st[2], t);
        const c = (i + k) % 2 ? "#4fa047" : "#5aab50";
        s += leaf(x, y, ang - 72, l, w, c, { a: 0.8, full: 0.75, bend: -0.2, vein: "#a9d993", vw: 1.1 });
        s += leaf(x, y, ang + 72, l, w, c, { a: 0.8, full: 0.75, bend: 0.2, vein: "#a9d993", vw: 1.1 });
      });
      const [x, y, ang] = qpt(st[0], st[1], st[2], 1);
      s += leaf(x, y, ang - 24, 10, 5, "#6cbc5c", { vein: false, a: 0.85 }) + leaf(x, y, ang + 24, 10, 5, "#6cbc5c", { vein: false, a: 0.85 });
    });
    return s;
  };
  P.mint = () => {
    let s = "";
    const stems = [[[-3, 0], [-6, -30], [-12, -60]], [[3, 0], [8, -26], [14, -50]]];
    stems.forEach((st) => {
      s += `<path d="M${st[0]} Q${st[1]} ${st[2]}" stroke="#4f7f44" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      [0.22, 0.48, 0.72, 0.95].forEach((t, i) => {
        const [x, y, ang] = qpt(st[0], st[1], st[2], t);
        const l = 18 - i * 3;
        s += leaf(x, y, ang - 60, l, l * 0.42, "#3f8f4f", { a: 0.8, teeth: 6, td: 0.2, bend: -0.08, vein: "rgba(255,255,255,.4)" });
        s += leaf(x, y, ang + 60, l, l * 0.42, "#4a9a58", { a: 0.8, teeth: 6, td: 0.2, bend: 0.08, vein: "rgba(255,255,255,.4)" });
      });
    });
    return s;
  };
  P.parsley = () => {
    let s = "";
    [-62, -40, -18, 4, 24, 44, 64].forEach((a, i) => {
      const r = (a * Math.PI) / 180, L = 40 + (i % 2) * 8;
      const ex = Math.sin(r) * L, ey = -Math.cos(r) * L;
      s += `<path d="M0,0 Q${f(ex * 0.3)},${f(ey * 0.6)} ${f(ex)},${f(ey)}" stroke="#6aa35a" stroke-width="1.3" fill="none"/>`;
      for (const [da, l] of [[-42, 11], [42, 11], [0, 13]]) s += leaf(ex, ey, a + da, l, 6, i % 2 ? "#3e8a3a" : "#479442", { a: 0.9, lobes: 3, ld: 0.45, teeth: 4, td: 0.25, vein: false });
    });
    return s;
  };
  P.cilantro = () => {
    let s = "";
    [-60, -38, -16, 6, 26, 48, 66].forEach((a, i) => {
      const r = (a * Math.PI) / 180, L = 30 + (i % 3) * 6;
      const ex = Math.sin(r) * L, ey = -Math.cos(r) * L;
      s += `<path d="M0,0 Q${f(ex * 0.25)},${f(ey * 0.6)} ${f(ex)},${f(ey)}" stroke="#6aa35a" stroke-width="1.2" fill="none"/>`;
      s += leaf(ex, ey, a, 14, 9.5, i % 2 ? "#55a24a" : "#62ae55", { a: 1.25, full: 0.6, lobes: 3, ld: 0.35, teeth: 5, td: 0.2, vein: false });
      s += leaf(ex * 0.72, ey * 0.72, a - 50, 8, 5.5, "#62ae55", { a: 1.2, full: 0.6, lobes: 2, ld: 0.3, vein: false });
    });
    return s;
  };
  P.chives = () => {
    let s = "";
    const r = rng(7);
    for (let i = 0; i < 14; i++) {
      const t = i / 13, a = -24 + t * 48 + (r() - 0.5) * 6, L = 50 + r() * 16;
      const rad = (a * Math.PI) / 180;
      const ex = Math.sin(rad) * L, ey = -Math.cos(rad) * L;
      s += `<path d="M${f((t - 0.5) * 6)},0 Q${f(ex * 0.2)},${f(ey * 0.55)} ${f(ex)},${f(ey)}" stroke="${i % 2 ? "#3f9145" : "#4fa356"}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  };
  P.dill = () => {
    let s = "";
    const stems = [[[0, 0], [-6, -36], [-16, -66]], [[0, 0], [4, -34], [8, -70]], [[0, 0], [10, -24], [24, -54]]];
    stems.forEach((st, k) => {
      s += `<path d="M${st[0]} Q${st[1]} ${st[2]}" stroke="#5f9a55" stroke-width="1.5" fill="none"/>`;
      [0.3, 0.5, 0.7, 0.88].forEach((t, i) => {
        const [x, y, ang] = qpt(st[0], st[1], st[2], t);
        const side = (i + k) % 2 ? 1 : -1;
        const base = ang + side * 50;
        for (let j = -2; j <= 2; j++) {
          const a2 = ((base + j * 16) * Math.PI) / 180, l = 13 - Math.abs(j) * 2 - i;
          s += `<path d="M${f(x)},${f(y)} l${f(Math.sin(a2) * l)},${f(-Math.cos(a2) * l)}" stroke="#4f9a55" stroke-width="0.9" stroke-linecap="round"/>`;
        }
      });
      const [x, y, ang] = qpt(st[0], st[1], st[2], 1);
      for (let j = -3; j <= 3; j++) {
        const a2 = ((ang + j * 14) * Math.PI) / 180;
        s += `<path d="M${f(x)},${f(y)} l${f(Math.sin(a2) * 9)},${f(-Math.cos(a2) * 9)}" stroke="#4f9a55" stroke-width="0.9" stroke-linecap="round"/>`;
      }
    });
    return s;
  };
  function berry(x, y, s = 1) {
    let g = `<g transform="translate(${f(x)},${f(y)}) scale(${s})">`;
    g += `<path d="M0,-6 C7,-7 9,1 0,11 C-9,1 -7,-7 0,-6Z" fill="#d63a3a"/>`;
    for (const [dx, dy] of [[-3, -1], [2, -2], [-1, 3], [3, 3], [0, 7], [-4, 2.5]]) g += `<circle cx="${dx}" cy="${dy}" r="0.7" fill="#f6d77a"/>`;
    g += `<path d="M0,-6 l-5,-2 l3.5,0.5 l-1,-3 l2.5,2.5 l2.5,-2.5 l-1,3 l3.5,-0.5Z" fill="#3d8a43"/>`;
    return g + "</g>";
  }
  P.strawberry = () => {
    let s = "";
    // hanging fruit stem
    s += `<path d="M0,0 Q-22,-14 -30,4" stroke="#6aa35a" stroke-width="1.2" fill="none"/>` + berry(-30, 10, 1.15);
    s += `<path d="M0,0 Q22,-20 34,-10" stroke="#6aa35a" stroke-width="1.2" fill="none"/>`;
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 * Math.PI) / 180;
      s += `<circle cx="${f(34 + Math.sin(a) * 3.6)}" cy="${f(-10 - Math.cos(a) * 3.6)}" r="3.4" fill="#fff" stroke="#c9cfc4" stroke-width="0.6"/>`;
    }
    s += `<circle cx="34" cy="-10" r="2" fill="#f2c230"/>`;
    for (const [ex, ey, a] of [[-24, -40, -30], [3, -54, 0], [28, -38, 34]]) {
      s += `<path d="M0,0 Q${f(ex * 0.2)},${f(ey * 0.6)} ${ex},${ey}" stroke="#6aa35a" stroke-width="1.5" fill="none"/>`;
      for (const da of [-48, 48, 0]) s += leaf(ex, ey, a + da, 17, 9, da ? "#3d8a43" : "#47954c", { a: 0.95, teeth: 8, td: 0.2, vein: "rgba(255,255,255,.35)" });
    }
    return s;
  };
  function compound(x, y, ang, len, col) {
    const r = (ang * Math.PI) / 180;
    const ex = Math.sin(r) * len, ey = -Math.cos(r) * len;
    let s = `<path d="M${f(x)},${f(y)} l${f(ex)},${f(ey)}" stroke="#5f8f45" stroke-width="1.3"/>`;
    for (const t of [0.4, 0.72]) {
      const px = x + ex * t, py = y + ey * t;
      s += leaf(px, py, ang - 62, 10, 4.6, col, { teeth: 5, td: 0.22, vein: false });
      s += leaf(px, py, ang + 62, 10, 4.6, col, { teeth: 5, td: 0.22, vein: false });
    }
    return s + leaf(x + ex, y + ey, ang, 12, 5, col, { teeth: 5, td: 0.22, vein: false });
  }
  P.tomato = () => {
    let s = `<path d="M0,0 Q-4,-38 4,-74" stroke="#5f8f45" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    s += compound(-1, -14, -62, 30, "#3f8a3a") + compound(0, -30, 58, 28, "#469043") + compound(1, -48, -55, 24, "#3f8a3a") + compound(3, -62, 48, 18, "#469043") + compound(4, -73, -10, 10, "#4f9a49");
    s += `<path d="M0,-22 Q14,-22 18,-12" stroke="#5f8f45" stroke-width="1.2" fill="none"/>`;
    for (const [dx, dy] of [[18, -8], [26, -4], [17, 2], [25, 6]]) {
      s += `<circle cx="${dx}" cy="${dy}" r="5.6" fill="#d8432f"/><ellipse cx="${dx - 1.8}" cy="${dy - 2}" rx="1.6" ry="1" fill="#fff" opacity=".55"/><path d="M${dx},${dy - 5.6} l-2.6,-1 l2.6,0.2 l0,-2 l1,2 l2.4,-0.6 z" fill="#3d8a43"/>`;
    }
    return s;
  };
  P.pepper = () => {
    let s = `<path d="M0,0 L0,-38 M0,-38 Q-6,-52 -18,-66 M0,-38 Q8,-50 16,-62" stroke="#5f8f45" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    for (const [x, y, a, l] of [[0, -14, -60, 20], [0, -24, 60, 20], [-9, -52, -70, 18], [8, -50, 64, 18], [-18, -66, -20, 15], [16, -62, 24, 15], [-13, -59, 40, 12]])
      s += leaf(x, y, a, l, l * 0.36, "#3f8a3a", { a: 0.8, bend: a > 0 ? 0.08 : -0.08, vein: "rgba(255,255,255,.35)" });
    for (const [x, y, rot] of [[-7, -44, 14], [6, -40, -10]]) {
      s += `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M-3,0 C-4,8 -2,18 2,24 C3,16 4,8 3,0Z" fill="#c8322f"/><path d="M-3.4,0 Q0,-3 3.4,0 Q0,1.6 -3.4,0Z" fill="#3d8a43"/><path d="M0,-1 l0,-4" stroke="#3d8a43" stroke-width="1.4"/></g>`;
    }
    return s;
  };

  // per-plant fit for a 100 x 100 sprite
  const FIT = {
    lettuce: 0.82, spinach: 0.86, kale: 0.82, chard: 0.8, bokchoy: 0.88, arugula: 0.84, watercress: 0.95,
    basil: 0.85, mint: 0.9, parsley: 0.9, cilantro: 0.95, chives: 0.82, dill: 0.8, strawberry: 0.9, tomato: 0.72, pepper: 0.78,
  };
  ART.plant = (kind, x, y, s = 1) => `<g transform="translate(${f(x)},${f(y)}) scale(${s})">${P[kind]()}</g>`;

  // ------------------------------------------------------------------ hardware
  function roots(x, y, o = {}) {
    const r = rng(o.seed || 3);
    const n = o.n || 7, len = o.len || 100, spread = o.spread || 30, startW = o.startW || 16;
    const w = o.w || 2.2, waterY = o.waterY, col = o.color || C.root, edge = o.edge || C.rootEdge;
    let edges = "", fills = "", hairs = "";
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x0 = x + (t - 0.5) * startW;
      const endX = x + (t - 0.5) * spread * 2 + (r() - 0.5) * spread * 0.5;
      const L = len * (0.62 + r() * 0.38);
      const pts = [[x0, y]];
      const segs = 6;
      for (let s = 1; s <= segs; s++) {
        const u = s / segs;
        pts.push([x0 + (endX - x0) * Math.pow(u, 0.7) + (r() - 0.5) * 7, y + L * u]);
      }
      const d = smooth(pts);
      const ww = w * (0.75 + r() * 0.5);
      edges += `<path d="${d}" stroke="${edge}" stroke-width="${f(ww + 1.6)}" fill="none" stroke-linecap="round"/>`;
      fills += `<path d="${d}" stroke="${col}" stroke-width="${f(ww)}" fill="none" stroke-linecap="round"/>`;
      // side roots
      for (let k = 2; k < segs; k += 2) {
        const [px, py] = pts[k];
        const dir = r() > 0.5 ? 1 : -1, bl = 8 + r() * 12;
        const bd = smooth([[px, py], [px + dir * bl * 0.6, py + bl * 0.5], [px + dir * bl, py + bl * 1.1]]);
        edges += `<path d="${bd}" stroke="${edge}" stroke-width="${f(ww * 0.55 + 1.2)}" fill="none" stroke-linecap="round"/>`;
        fills += `<path d="${bd}" stroke="${col}" stroke-width="${f(ww * 0.55)}" fill="none" stroke-linecap="round"/>`;
      }
      // fine root hairs on roots growing in air (Kratky air roots)
      if (waterY != null && o.hairs !== false) {
        for (let k = 1; k < pts.length; k++) {
          const [px, py] = pts[k];
          if (py > waterY - 3 || py < y + 6) continue;
          for (let h = 0; h < 4; h++) {
            const a = (r() - 0.5) * 2.4, hl = 3 + r() * 4;
            hairs += `<path d="M${f(px)},${f(py + (r() - 0.5) * 8)} l${f(Math.cos(a) * hl * (r() > 0.5 ? 1 : -1))},${f(Math.sin(a) * hl)}" stroke="${edge}" stroke-width="0.6"/>`;
          }
        }
      }
    }
    return `<g class="roots">${edges}${fills}${hairs}</g>`;
  }
  ART.roots = roots;

  function cup(cx, top, w = 34, h = 36, o = {}) {
    const bw = w * 0.7;
    let s = "";
    if (o.cube !== false) {
      const cw = w * 0.74, ch = Math.min(h - 4, w * 0.9);
      s += `<rect x="${f(cx - cw / 2)}" y="${f(top + 1)}" width="${f(cw)}" height="${f(ch)}" fill="${o.cubeFill || C.cube}" stroke="${C.cubeEdge}" stroke-width="0.8"/>`;
      for (let i = 1; i < 4; i++) s += `<path d="M${f(cx - cw / 2 + 2)},${f(top + 1 + (ch * i) / 4)} h${f(cw - 4)}" stroke="${C.cubeEdge}" stroke-width="0.5" opacity=".7"/>`;
    }
    s += `<path d="M${f(cx - w / 2)},${f(top)} L${f(cx - bw / 2)},${f(top + h)} L${f(cx + bw / 2)},${f(top + h)} L${f(cx + w / 2)},${f(top)}" fill="none" stroke="${C.cup}" stroke-width="2" stroke-linejoin="round"/>`;
    for (const t of [-0.3, 0, 0.3]) {
      s += `<path d="M${f(cx + t * w)},${f(top + 3)} L${f(cx + t * bw)},${f(top + h)}" stroke="${C.cup}" stroke-width="1.6"/>`;
    }
    s += `<path d="M${f(cx - w * 0.43)},${f(top + h * 0.5)} L${f(cx + w * 0.43)},${f(top + h * 0.5)}" stroke="${C.cup}" stroke-width="1.4"/>`;
    return s;
  }
  function rim(cx, top, w = 34) {
    return `<rect x="${f(cx - w / 2 - 5)}" y="${f(top - 3)}" width="${f(w + 10)}" height="5" rx="1.5" fill="${C.lid}"/>`;
  }

  // An opaque tote in cross-section. Returns parts so callers can layer them.
  function tote(x1, x2, top, bot, waterY, o = {}) {
    const r = 10, wt = 6;
    const ix1 = x1 + wt / 2, ix2 = x2 - wt / 2;
    const ib = bot - wt / 2;
    const water = waterY == null ? "" :
      `<path d="M${f(ix1)},${f(waterY)} H${f(ix2)} V${f(ib - r)} Q${f(ix2)},${f(ib)} ${f(ix2 - r)},${f(ib)} H${f(ix1 + r)} Q${f(ix1)},${f(ib)} ${f(ix1)},${f(ib - r)} Z" fill="${C.waterTint2}"/>
       <path d="M${f(ix1)},${f(waterY)} H${f(ix2)}" stroke="${C.water}" stroke-width="2"/>`;
    const walls = `<path d="M${f(x1)},${f(top)} V${f(bot - r)} Q${f(x1)},${f(bot)} ${f(x1 + r)},${f(bot)} H${f(x2 - r)} Q${f(x2)},${f(bot)} ${f(x2)},${f(bot - r)} V${f(top)}" fill="none" stroke="${C.tote}" stroke-width="${wt}" stroke-linejoin="round"/>`;
    const lid = `<rect x="${f(x1 - 7)}" y="${f(top - 9)}" width="${f(x2 - x1 + 14)}" height="12" rx="3" fill="${C.lid}"/>`;
    return { water, walls, lid };
  }

  function lightBar(x1, x2, y, toY, o = {}) {
    const g = id("glow");
    const spread = o.spread || 40;
    return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.light}" stop-opacity="${o.op || 0.2}"/><stop offset="1" stop-color="${C.light}" stop-opacity="0"/></linearGradient></defs>
      <path d="M${f(x1)},${f(y + 8)} L${f(x2)},${f(y + 8)} L${f(x2 + spread)},${f(toY)} L${f(x1 - spread)},${f(toY)} Z" fill="url(#${g})"/>
      <rect x="${f(x1)}" y="${f(y)}" width="${f(x2 - x1)}" height="9" rx="3" fill="${C.lid}"/>
      <rect x="${f(x1 + 4)}" y="${f(y + 7)}" width="${f(x2 - x1 - 8)}" height="3" rx="1.5" fill="${C.light}"/>
      ${o.hang !== false ? `<path d="M${f(x1 + 12)},${f(y)} V${f(y - 30)} M${f(x2 - 12)},${f(y)} V${f(y - 30)}" stroke="${C.muted}" stroke-width="1"/>` : ""}`;
  }

  function bubbles(cx, from, to, seed, n = 14, spread = 20) {
    const r = rng(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const y = from - (from - to) * (i / n) - r() * 8;
      const x = cx + (r() - 0.5) * spread * (0.4 + (from - y) / (from - to));
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + r() * 2.4)}" fill="#fff" stroke="${C.water}" stroke-width="1"/>`;
    }
    return s;
  }

  // one plant in a net cup through a lid, for sprites and diagrams
  function potted(kind, cx, lidTop, o = {}) {
    const s = o.scale || 1, cw = o.cupW || 34, ch = o.cupH || 36;
    return {
      roots: roots(cx, lidTop + ch - 2, { seed: o.seed || 5, len: o.rootLen || 90, n: o.rootN || 7, spread: o.spread || 26, startW: cw * 0.5, waterY: o.waterY, w: o.rootW || 2.2 }),
      cup: cup(cx, lidTop, cw, ch),
      top: rim(cx, lidTop, cw) + ART.plant(kind, cx, lidTop - 3, s),
    };
  }

  // ------------------------------------------------------------------ sprites (plant tags)
  ART.sprite = (kind, label) => {
    const fit = FIT[kind] || 0.9;
    const pt = potted(kind, 50, 66, { scale: fit, cupW: 24, cupH: 18, rootLen: 26, rootN: 6, spread: 14, rootW: 1.5, seed: kind.length * 7 });
    const body =
      `<rect x="0" y="80" width="100" height="20" fill="${C.waterTint}"/><path d="M0,80 H100" stroke="${C.water}" stroke-width="1.5"/>` +
      pt.roots + `<rect x="22" y="63" width="56" height="5" rx="1.5" fill="${C.lid}"/>` + pt.cup + pt.top;
    return svg(100, 100, body, label || "");
  };

  // ------------------------------------------------------------------ chapter 1: what roots need
  ART.needs = () => {
    const W = 560, H = 330;
    const T = tote(200, 360, 150, 310, 196);
    const pt = potted("lettuce", 280, 141, { scale: 1.45, rootLen: 120, rootN: 9, spread: 40, waterY: 196, seed: 11 });
    let s = lightBar(215, 345, 22, 120, { spread: 30, op: 0.22 });
    s += T.water + pt.roots;
    // dissolved nutrients: small dots in the water
    const r = rng(4);
    for (let i = 0; i < 46; i++) s += `<circle cx="${f(206 + r() * 148)}" cy="${f(204 + r() * 98)}" r="${f(0.9 + r() * 0.9)}" fill="${C.waterDeep}" opacity=".55"/>`;
    s += T.walls + pt.cup + T.lid + pt.top;
    // air gap marker
    s += `<path d="M366,150 h8 M366,196 h8 M370,150 V196" stroke="${C.water}" stroke-width="1.2"/>`;
    s += callout(300, 30, 392, 30, ["Light", "14 to 16 hours a day", "from an LED on a timer"], { anchor: "start", ly: 30 });
    s += callout(370, 172, 392, 160, ["Oxygen", "from an air gap,", "bubbles or airy medium"], { anchor: "start", ly: 172 });
    s += callout(330, 250, 392, 245, ["Nutrients", "minerals dissolved in", "the water; measure EC,", "keep pH near 6"], { anchor: "start", ly: 250 });
    s += callout(203, 250, 172, 245, ["Water", "in a container that", "keeps light out"], { anchor: "end", ly: 250 });
    s += callout(255, 120, 172, 100, ["Leaves", "grow fast because", "roots do not have", "to search"], { anchor: "end", ly: 120 });
    return svg(W, H, s, "Cross-section of a plant in a net cup above a container of nutrient solution, labeled with light, oxygen, nutrients and water.");
  };

  // ------------------------------------------------------------------ chapter 2: systems
  ART.kratky = () => {
    const W = 560, H = 360;
    const T = tote(160, 400, 150, 340, 190);
    let s = lightBar(175, 385, 18, 110, { spread: 30 });
    s += T.water;
    const cups = [["lettuce", 212], ["basil", 280], ["lettuce", 348]];
    const parts = cups.map(([k, x], i) => potted(k, x, 141, { scale: k === "basil" ? 0.9 : 1.05, rootLen: 26, rootN: 6, spread: 12, seed: 20 + i, cupW: 32, cupH: 36 }));
    s += parts.map((p) => p.roots).join("") + T.walls + parts.map((p) => p.cup).join("") + T.lid + parts.map((p) => p.top).join("");
    s += callout(386, 24, 418, 28, ["Grow light", "on a timer"], { anchor: "start", ly: 24 });
    s += callout(372, 150, 418, 120, ["Net cup with", "a rockwool cube"], { anchor: "start", ly: 150, elbow: 405 });
    s += callout(398, 138, 418, 176, ["Lid holds the", "cups, blocks light"], { anchor: "start", ly: 138, elbow: 410 });
    s += callout(380, 260, 418, 248, ["Nutrient solution", "fills most of the tote"], { anchor: "start", ly: 260 });
    s += callout(240, 182, 142, 170, ["Fill line", "1 to 2 cm above", "the cup bottom"], { anchor: "end", ly: 190 });
    s += callout(163, 290, 142, 268, ["Opaque tote,", "about 25 L"], { anchor: "end", ly: 290 });
    return svg(W, H, s, "Kratky tote in cross-section at transplant, with three plants in net cups and the solution touching the bottom of the cups.");
  };

  ART.kratkyTime = () => {
    const W = 560, H = 270;
    const stages = [
      { t: "Week 1", water: 104, root: 22, scale: 0.55, lines: ["Solution touches", "the cup"] },
      { t: "Week 3", water: 150, root: 76, scale: 0.85, lines: ["Air gap opens;", "upper roots breathe"] },
      { t: "Week 5", water: 196, root: 108, scale: 1.12, lines: ["A third left:", "ready to harvest"] },
    ];
    let s = "";
    stages.forEach((st, i) => {
      const x0 = 18 + i * 182, x1 = x0 + 150, cx = (x0 + x1) / 2;
      const T = tote(x0, x1, 92, 232, st.water);
      const pt = potted("lettuce", cx, 83, { scale: st.scale, rootLen: st.root, rootN: 7, spread: 10 + st.root * 0.28, waterY: st.water, seed: 40 + i, cupW: 26, cupH: 28, rootW: 1.8 });
      s += T.water + pt.roots + T.walls + pt.cup + T.lid + pt.top;
      if (i > 0) s += `<path d="M${f(x1 + 4)},92 v${f(st.water - 92)}" stroke="${C.water}" stroke-width="1.2"/><path d="M${f(x1 + 1)},92 h6 M${f(x1 + 1)},${st.water} h6" stroke="${C.water}" stroke-width="1.2"/>`;
      s += text(x0, 20, st.t, { weight: 700, fill: C.ink, size: 14 });
      s += text(x0, 252, st.lines, { size: 12.5, lh: 14 });
    });
    return svg(W, H, s, "Three stages of a Kratky tote: at week 1 the solution touches the cup; by week 3 an air gap has opened; by week 5 about a third of the solution is left and the plant is ready.");
  };

  ART.dwc = () => {
    const W = 560, H = 360;
    const T = tote(180, 410, 150, 340, 176);
    let s = lightBar(195, 395, 18, 110, { spread: 30 });
    s += T.water;
    const cups = [["kale", 232], ["lettuce", 296], ["basil", 360]];
    const parts = cups.map(([k, x], i) => potted(k, x, 141, { scale: k === "kale" ? 0.85 : k === "basil" ? 0.92 : 1.0, rootLen: 120, rootN: 8, spread: 22, seed: 60 + i, cupW: 30, cupH: 34 }));
    s += parts.map((p) => p.roots).join("");
    // air stone and bubbles
    s += bubbles(296, 318, 182, 9, 26, 70);
    s += `<rect x="276" y="318" width="40" height="13" rx="6" fill="#8d9aa0" stroke="${C.tote}" stroke-width="1.2"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${281 + i * 6}" cy="324.5" r="1" fill="${C.tote}"/>`;
    // airline: from stone up the inside wall, over the rim, to the pump
    s += `<path d="M276,324 H196 Q190,324 190,318 V130 Q190,112 172,112 H128 Q118,112 118,122 V196" stroke="${C.tote}" stroke-width="2.4" fill="none"/>`;
    s += `<rect x="141" y="106" width="22" height="12" rx="6" fill="#ffffff" stroke="${C.tote}" stroke-width="2"/><path d="M148,112 h8 l-3,-3 m3,3 l-3,3" stroke="${C.tote}" stroke-width="1.4" fill="none"/>`;
    // pump on a shelf
    s += `<path d="M60,236 H150" stroke="${C.muted}" stroke-width="2"/>`;
    s += `<rect x="84" y="196" width="58" height="40" rx="7" fill="#e9eef0" stroke="${C.tote}" stroke-width="2"/><path d="M96,210 h34 M96,218 h34 M96,226 h34" stroke="${C.axis || "#b8c6ca"}" stroke-width="1.5"/>`;
    s += T.walls + parts.map((p) => p.cup).join("") + T.lid + parts.map((p) => p.top).join("");
    s += callout(152, 112, 110, 76, ["Check valve", "stops back-flow"], { anchor: "end", ly: 82, elbow: 128 });
    s += callout(100, 220, 52, 270, ["Air pump", "above the water line"], { anchor: "start", ly: 266, elbow: 60 });
    s += callout(316, 322, 428, 312, ["Air stone"], { anchor: "start", ly: 322 });
    s += callout(330, 230, 428, 218, ["Bubbles carry", "oxygen to the roots"], { anchor: "start", ly: 230 });
    s += callout(372, 176, 428, 160, ["Water 2 to 3 cm", "below the cups once", "roots are long"], { anchor: "start", ly: 176 });
    return svg(W, H, s, "Deep water culture tote: roots hang fully submerged while an air pump pushes air through a check valve and airline to an air stone that bubbles under the roots.");
  };

  ART.wick = () => {
    const W = 420, H = 360;
    let s = "";
    // reservoir
    const T = tote(120, 300, 214, 340, 250);
    s += T.water;
    // wicks
    s += `<path d="M190,206 C186,240 176,280 170,326 M230,206 C234,240 244,280 250,326" stroke="#e8e0c8" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M190,206 C186,240 176,280 170,326 M230,206 C234,240 244,280 250,326" stroke="${C.rootEdge}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>`;
    s += T.walls + T.lid;
    // pot with medium
    s += `<path d="M150,120 L166,206 H254 L270,120 Z" fill="${C.coir}"/>`;
    const r = rng(12);
    for (let i = 0; i < 70; i++) {
      const y = 126 + r() * 76, t = (y - 120) / 86, hw = 60 - t * 16;
      s += `<circle cx="${f(210 + (r() - 0.5) * 2 * (hw - 5))}" cy="${f(y)}" r="${f(1.3 + r() * 1.8)}" fill="${r() > 0.55 ? "#f4f1e8" : "#7a5c3f"}"/>`;
    }
    s += `<path d="M146,120 L164,210 H256 L274,120" fill="none" stroke="${C.tote}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<rect x="140" y="114" width="140" height="8" rx="3" fill="${C.tote}"/>`;
    s += ART.plant("basil", 210, 122, 1.15);
    s += lightBar(150, 270, 14, 60, { spread: 20, op: 0.16 });
    s += callout(256, 150, 288, 132, ["Coco coir and", "perlite: holds", "water and air"], { anchor: "start", ly: 150 });
    s += callout(248, 290, 318, 290, ["Wicks draw", "solution up"], { anchor: "start", ly: 290 });
    s += callout(140, 300, 108, 286, ["Reservoir"], { anchor: "end", ly: 300 });
    s += callout(124, 230, 108, 226, ["Refill here"], { anchor: "end", ly: 230, elbow: 116 });
    return svg(W, H, s, "Wick system: a pot of coco coir and perlite sits on a reservoir lid, and two wicks carry solution up into the pot.");
  };

  function trays(x, y, w, o = {}) {
    // bottom tray (no holes) with water, top tray (holes) with mat
    let s = "";
    s += `<path d="M${x},${y + 8} L${x + 6},${y + 40} H${x + w - 6} L${x + w},${y + 8}" fill="none" stroke="${C.tote}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<path d="M${x + 4},${y + 33} L${x + 5.4},${y + 39} H${x + w - 5.4} L${x + w - 4},${y + 33}Z" fill="${C.waterTint2}"/><path d="M${x + 4},${y + 33} H${x + w - 4}" stroke="${C.water}" stroke-width="1.6"/>`;
    s += `<path d="M${x + 5},${y} L${x + 10},${y + 30} H${x + w - 10} L${x + w - 5},${y}" fill="none" stroke="${C.lid}" stroke-width="3" stroke-linejoin="round"/>`;
    for (let i = x + 20; i < x + w - 16; i += 18) s += `<rect x="${i}" y="${y + 28.5}" width="6" height="3" fill="#fff"/>`;
    // mat
    s += `<rect x="${x + 9}" y="${y + 21}" width="${w - 18}" height="8" fill="#d8c8a0"/>`;
    const r = rng(o.seed || 2);
    for (let i = 0; i < w / 3; i++) s += `<path d="M${f(x + 10 + r() * (w - 20))},${f(y + 22 + r() * 6)} l${f((r() - 0.5) * 8)},${f((r() - 0.5) * 2)}" stroke="#b4a074" stroke-width="0.7"/>`;
    return s;
  }
  function seedlings(x, y, w, h, o = {}) {
    const r = rng(o.seed || 5);
    let s = "";
    const n = Math.floor(w / 5.2);
    const leafC = o.pale ? ["#e6dc8f", "#ddd27a"] : ["#5aa64e", "#4f9a45", "#68b35a"];
    const stemC = o.pale ? "#efe6b8" : "#cfe3b6";
    for (let i = 0; i < n; i++) {
      const sx = x + 4 + (i / n) * (w - 8) + (r() - 0.5) * 3;
      const hh = h * (0.75 + r() * 0.3), lean = (r() - 0.5) * 6;
      s += `<path d="M${f(sx)},${y} Q${f(sx + lean * 0.3)},${f(y - hh * 0.6)} ${f(sx + lean)},${f(y - hh)}" stroke="${stemC}" stroke-width="1.3" fill="none"/>`;
      const lc = leafC[i % leafC.length];
      s += leaf(sx + lean, y - hh, -62 + (r() - 0.5) * 20, 6.5, 3.2, lc, { vein: false, a: 1 }) + leaf(sx + lean, y - hh, 62 + (r() - 0.5) * 20, 6.5, 3.2, lc, { vein: false, a: 1 });
    }
    return s;
  }

  ART.mat = () => {
    const W = 560, H = 240;
    let s = "";
    // blackout panel
    s += text(20, 22, "Blackout: days 1 to 4", { weight: 700, fill: C.ink, size: 14 });
    s += trays(30, 150, 210, { seed: 3 });
    s += seedlings(42, 171, 186, 16, { pale: true, seed: 4 });
    s += `<path d="M35,148 L40,118 H230 L235,148" fill="none" stroke="${C.lid}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<rect x="105" y="96" width="60" height="22" rx="3" fill="#8d9aa0" stroke="${C.tote}" stroke-width="1.5"/>`;
    s += text(135, 111, "2–5 kg", { anchor: "middle", size: 11.5, fill: "#fff", weight: 700 });
    s += callout(234, 128, 252, 100, ["Upside-down", "tray as cover"], { anchor: "start", ly: 128, elbow: 246 });
    // light panel
    s += text(300, 22, "Under light: day 4 to harvest", { weight: 700, fill: C.ink, size: 14 });
    s += lightBar(320, 520, 40, 148, { spread: 12, op: 0.22, hang: false });
    s += trays(310, 150, 230, { seed: 6 });
    s += seedlings(322, 171, 206, 34, { seed: 7 });
    s += `<path d="M70,176 V200" stroke="${C.muted}" stroke-width="1"/><circle cx="70" cy="176" r="2.4" fill="${C.muted}" stroke="#fff"/>` + text(60, 215, ["Fiber mat in a", "tray with holes"], { boldFirst: true });
    s += `<path d="M500,186 V200" stroke="${C.muted}" stroke-width="1"/><circle cx="500" cy="186" r="2.4" fill="${C.muted}" stroke="#fff"/>` + text(512, 215, ["5 mm of water", "in the tray below"], { anchor: "end", boldFirst: true });
    return svg(W, H, s, "Microgreen trays: during blackout, seedlings grow pale under a weighted cover tray; afterwards they turn green under a light, with a thin layer of water in the tray below.");
  };

  // ------------------------------------------------------------------ chapter 3: lid layout (top view)
  ART.lid = () => {
    const W = 420, H = 270;
    let s = `<rect x="40" y="30" width="340" height="200" rx="18" fill="#3a4c53"/><rect x="52" y="42" width="316" height="176" rx="12" fill="#45585f"/>`;
    const xs = [110, 210, 310], ys = [92, 168];
    const big = [[0, 0], [1, 1], [2, 0]];
    ys.forEach((y, j) => xs.forEach((x, i) => {
      s += `<circle cx="${x}" cy="${y}" r="17" fill="#2b3a40" stroke="#1d2a2f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="10" fill="${C.cube}"/>`;
      if (big.some(([a, b]) => a === i && b === j)) s += `<circle cx="${x}" cy="${y}" r="24" fill="none" stroke="${C.leaf1}" stroke-width="3"/>`;
    }));
    // dimensions
    const dim = (x1, y1, x2, y2, label, ty, anchor = "middle") =>
      `<path d="M${x1},${y1} L${x2},${y2}" stroke="#fff" stroke-width="1.2"/><path d="M${x1},${y1 - 4} v8 M${x2},${y2 - 4} v8" stroke="#fff" stroke-width="1.2"/>` +
      text((x1 + x2) / 2, ty, label, { anchor, size: 12, fill: "#fff", weight: 700 });
    s += dim(110, 130, 210, 130, "15–20 cm", 124);
    s += `<path d="M310,${168 + 17} V218" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 2"/>` + text(318, 208, "5 cm+", { size: 12, fill: "#fff", weight: 700 });
    s += text(40, 256, "Top view of the lid. Ringed: positions for large plants.", { size: 12.5, fill: C.muted });
    return svg(W, H, s, "Top view of a tote lid with six net cup holes in two rows of three, 15 to 20 cm apart and at least 5 cm from the edge. Three holes in a zigzag are ringed for large plants.");
  };

  // ------------------------------------------------------------------ chapter 4: seed steps
  ART.seedSteps = () => {
    const W = 560, H = 210;
    const stages = [
      { d: "Day 0", l: ["Sow 2 or 3 seeds", "in a damp cube"] },
      { d: "Days 2 to 4", l: ["Sprouts: give", "light now"] },
      { d: "Days 7 to 10", l: ["True leaves:", "thin to one"] },
      { d: "Days 12 to 16", l: ["Roots show", "at the bottom"] },
      { d: "Transplant", l: ["Cube goes into", "a net cup"] },
    ];
    let s = `<path d="M10,150 H550" stroke="${C.rule}" stroke-width="1"/>`;
    stages.forEach((st, i) => {
      const cx = 56 + i * 112;
      if (i < 4) {
        // cube on a tray line
        s += `<rect x="${cx - 18}" y="114" width="36" height="36" fill="${C.cube}" stroke="${C.cubeEdge}" stroke-width="1"/>`;
        for (let k = 1; k < 4; k++) s += `<path d="M${cx - 16},${114 + k * 9} h32" stroke="${C.cubeEdge}" stroke-width="0.5" opacity=".7"/>`;
        s += `<ellipse cx="${cx}" cy="114" rx="5" ry="2" fill="#b3a679"/>`;
      }
      if (i === 0) {
        s += `<ellipse cx="${cx - 3}" cy="112" rx="2" ry="1.3" fill="#6b5a3a"/><ellipse cx="${cx + 3}" cy="111.5" rx="2" ry="1.3" fill="#6b5a3a"/>`;
      } else if (i === 1) {
        s += `<path d="M${cx},113 Q${cx - 1},104 ${cx + 1},98" stroke="#cfe3b6" stroke-width="1.6" fill="none"/>` + leaf(cx + 1, 98, -60, 8, 4, "#86c27f", { vein: false, a: 1 }) + leaf(cx + 1, 98, 60, 8, 4, "#86c27f", { vein: false, a: 1 });
        s += `<path d="M${cx - 6},113 q-1,-4 1,-6" stroke="#cfe3b6" stroke-width="1.4" fill="none"/>`;
      } else if (i === 2) {
        s += `<path d="M${cx},113 L${cx},92" stroke="#b9d79e" stroke-width="1.8"/>` + leaf(cx, 98, -70, 10, 5, "#86c27f", { vein: false, a: 1 }) + leaf(cx, 98, 70, 10, 5, "#86c27f", { vein: false, a: 1 });
        s += leaf(cx, 93, -22, 18, 9, "#6aa957", { a: 1.3, full: 0.7, ruffle: 0.06 }) + leaf(cx, 93, 24, 16, 8, "#78b663", { a: 1.3, full: 0.7, ruffle: 0.06 });
      } else if (i === 3) {
        s += ART.plant("lettuce", cx, 113, 0.62);
        s += roots(cx, 150, { len: 16, n: 5, spread: 8, startW: 20, w: 1.6, seed: 9 });
      } else {
        s += `<rect x="${cx - 40}" y="100" width="80" height="8" rx="2" fill="${C.lid}"/>` + `<rect x="${cx - 40}" y="152" width="80" height="20" fill="${C.waterTint2}"/><path d="M${cx - 40},152 h80" stroke="${C.water}" stroke-width="1.5"/>`;
        s += roots(cx, 134, { len: 30, n: 6, spread: 12, startW: 12, w: 1.6, seed: 13 });
        s += cup(cx, 103, 30, 32) + rim(cx, 103, 30) + ART.plant("lettuce", cx, 100, 0.7);
      }
      s += text(cx, 26, st.d, { anchor: "middle", weight: 700, fill: C.ink, size: 13.5 });
      s += text(cx, 178, st.l, { anchor: "middle", size: 12, lh: 14 });
    });
    return svg(W, H, s, "Five stages from sowing to transplant: sow seeds in a cube on day 0, sprouts appear by day 2 to 4, true leaves by day 7 to 10, roots show at the bottom by day 12 to 16, then the cube goes into a net cup.");
  };

  // ------------------------------------------------------------------ chapter 5: top-up logic
  ART.topup = () => {
    const W = 560, H = 250;
    const cases = [
      { ec: "rising", tri: "up", act: "Top up with plain water", why: ["Plants drank more", "water than nutrients."] },
      { ec: "steady", tri: "flat", act: "Top up with solution", why: ["Balanced. Use solution", "at your target EC."] },
      { ec: "falling", tri: "down", act: "Top up, a bit stronger", why: ["Plants are feeding hard.", "Mix a little above target."] },
    ];
    let s = "";
    cases.forEach((c, i) => {
      const x0 = 12 + i * 186, cx = x0 + 60;
      // mini reservoir: dashed old level, solid new level
      s += `<path d="M${x0 + 10},40 V112 Q${x0 + 10},120 ${x0 + 18},120 H${x0 + 102} Q${x0 + 110},120 ${x0 + 110},112 V40" fill="none" stroke="${C.tote}" stroke-width="4"/>`;
      s += `<rect x="${x0 + 12}" y="74" width="96" height="44" fill="${C.waterTint2}"/><path d="M${x0 + 12},74 h96" stroke="${C.water}" stroke-width="2"/>`;
      s += `<path d="M${x0 + 12},54 h96" stroke="${C.water}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      s += text(x0 + 114, 58, "before", { size: 11, fill: C.muted });
      s += text(x0 + 114, 78, "now", { size: 11, fill: C.muted });
      // EC readout
      s += `<rect x="${cx - 26}" y="128" width="52" height="24" rx="4" fill="${C.ink}"/>`;
      s += text(cx - 14, 145, "EC", { size: 11.5, fill: "#fff", weight: 700, anchor: "middle" });
      const tx = cx + 10, ty = 140;
      if (c.tri === "up") s += `<path d="M${tx - 6},${ty + 5} L${tx},${ty - 5} L${tx + 6},${ty + 5}Z" fill="#fff"/>`;
      else if (c.tri === "down") s += `<path d="M${tx - 6},${ty - 5} L${tx},${ty + 5} L${tx + 6},${ty - 5}Z" fill="#fff"/>`;
      else s += `<path d="M${tx - 7},${ty} h14" stroke="#fff" stroke-width="3"/>`;
      s += text(x0 + 10, 178, `Level down, EC ${c.ec}`, { size: 12, fill: C.muted });
      s += text(x0 + 10, 197, c.act, { size: 13.5, weight: 700, fill: C.ink });
      s += text(x0 + 10, 216, c.why, { size: 12, lh: 14 });
    });
    return svg(W, H, s, "Three cases for topping up a deep water culture reservoir: if EC is rising, top up with plain water; if steady, top up with solution at target EC; if falling, top up with slightly stronger solution.");
  };

  // ------------------------------------------------------------------ troubleshooting specimens
  // A sprig with old leaves at the bottom and new leaves at the top.
  function sprig(o = {}) {
    const cid = id("lf");
    const old = o.oldColor || "#4f9e4c", mid = o.midColor || "#5aa652", young = o.youngColor || "#6fb35f";
    const L = [
      { y: 80, a: -62, l: 34, w: 13, c: old, k: "old" }, { y: 80, a: 62, l: 34, w: 13, c: old, k: "old" },
      { y: 56, a: -50, l: 27, w: 11, c: mid, k: "mid" }, { y: 56, a: 50, l: 27, w: 11, c: mid, k: "mid" },
      { y: 34, a: -36, l: 19, w: 8, c: young, k: "new" }, { y: 34, a: 36, l: 19, w: 8, c: young, k: "new" },
    ];
    let s = `<path d="M50,98 L50,18" stroke="${C.stem}" stroke-width="2.4" stroke-linecap="round"/>`;
    L.forEach((lf, i) => {
      const fx = o[lf.k] || {};
      const pathD = leafPath(lf.l, lf.w, { a: 0.8, full: 0.9, bend: lf.a > 0 ? 0.08 : -0.08 });
      const cl = `${cid}-${i}`;
      let inner = `<clipPath id="${cl}"><path d="${pathD}"/></clipPath><path d="${pathD}" fill="${fx.fill || lf.c}"/>`;
      if (fx.veins) {
        // green veins on a yellow leaf (interveinal chlorosis)
        inner += `<g clip-path="url(#${cl})" stroke="${fx.veins}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M0,0 Q0,${-lf.l * 0.5} ${f((lf.a > 0 ? 0.08 : -0.08) * lf.l * 0.8)},${-lf.l * 0.92}"/>`;
        for (const t of [0.25, 0.45, 0.65]) inner += `<path d="M0,${f(-lf.l * t)} l${f(lf.w)},${f(-lf.l * 0.18)} M0,${f(-lf.l * t)} l${f(-lf.w)},${f(-lf.l * 0.18)}"/>`;
        inner += `</g>`;
      } else {
        inner += `<path d="M0,0 Q0,${-lf.l * 0.5} ${f((lf.a > 0 ? 0.08 : -0.08) * lf.l * 0.8)},${-lf.l * 0.92}" stroke="rgba(255,255,255,.4)" stroke-width="1" fill="none"/>`;
      }
      if (fx.edge) inner += `<path d="${pathD}" fill="none" stroke="${fx.edge}" stroke-width="${fx.edgeW || 5}" clip-path="url(#${cl})"/>`;
      if (fx.tip) inner += `<circle cx="${f((lf.a > 0 ? 0.08 : -0.08) * lf.l)}" cy="${-lf.l}" r="${f(lf.l * 0.32)}" fill="${fx.tip}" clip-path="url(#${cl})"/>`;
      if (fx.tint) inner += `<path d="${pathD}" fill="${fx.tint}" opacity="${fx.tintOp || 0.45}"/>`;
      s += `<g transform="translate(50,${lf.y}) rotate(${lf.a})">${inner}</g>`;
    });
    s += leaf(50, 20, -12, 9, 3.6, young, { vein: false }) + leaf(50, 20, 12, 9, 3.6, young, { vein: false });
    return s;
  }
  const Y = "#e3d266", BR = "#9b6a3a";
  ART.symptom = (kind) => {
    let s = "";
    switch (kind) {
      case "nitrogen": s = sprig({ old: { fill: Y }, mid: { fill: "#b9cf6a" } }); break;
      case "iron": s = sprig({ new: { fill: "#e8dd84", veins: "#4f9e4c" } }); break;
      case "magnesium": s = sprig({ old: { fill: Y, veins: "#4f9e4c" } }); break;
      case "tipburn": s = sprig({ new: { edge: BR, edgeW: 4 }, mid: { tip: BR } }); break;
      case "burn": s = sprig({ old: { tip: BR, edge: "#b98a4f", edgeW: 3 } }); break;
      case "phosphorus": s = sprig({ old: { fill: "#3d5f45", tint: "#7b3f86", tintOp: 0.6 }, mid: { fill: "#3f6a45", tint: "#7b3f86", tintOp: 0.35 }, youngColor: "#3f7f44" }); break;
      case "rot":
      case "healthy": {
        const rot = kind === "rot";
        s = `<rect x="0" y="34" width="100" height="66" fill="${C.waterTint}"/><path d="M0,34 H100" stroke="${C.water}" stroke-width="1.5"/>`;
        s += roots(50, 22, { len: 74, n: 8, spread: 22, startW: 18, w: 2.6, seed: rot ? 31 : 32, color: rot ? C.rootRot : C.root, edge: rot ? C.rootRotEdge : C.rootEdge });
        s += cup(50, 2, 30, 22, { cube: true });
        break;
      }
      case "stretch":
        s = `<rect x="34" y="80" width="32" height="18" fill="${C.cube}" stroke="${C.cubeEdge}"/><path d="M50,80 Q46,50 54,18" stroke="#d9e8b8" stroke-width="2" fill="none"/>` + leaf(54, 18, -60, 11, 5, "#b7d48e", { vein: false, a: 1 }) + leaf(54, 18, 60, 11, 5, "#b7d48e", { vein: false, a: 1 });
        break;
      case "bleach": s = sprig({ new: { fill: "#eef0d8" }, mid: { fill: "#c9dfa0" } }); break;
      case "bolt":
        s = `<path d="M50,98 L50,8" stroke="${C.stem}" stroke-width="2.4"/>` + ART.plant("lettuce", 50, 98, 0.75);
        for (const [x, y] of [[44, 16], [56, 12], [48, 8], [55, 24], [45, 28]]) s += `<path d="M50,${y + 6} L${x},${y}" stroke="${C.stem}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="3" fill="#f1d34a"/>`;
        s += leaf(50, 60, -40, 14, 4, "#6aa957", { vein: false }) + leaf(50, 44, 40, 12, 3.5, "#6aa957", { vein: false });
        break;
      case "algae": {
        s = `<rect x="22" y="40" width="56" height="50" fill="${C.cube}" stroke="${C.cubeEdge}"/>`;
        const r = rng(8);
        for (let i = 0; i < 26; i++) s += `<circle cx="${f(24 + r() * 52)}" cy="${f(41 + r() * 14)}" r="${f(1.5 + r() * 3)}" fill="#5e8f2e" opacity=".75"/>`;
        s += `<path d="M22,46 Q34,42 50,47 T78,45 L78,40 L22,40Z" fill="#6f9e35" opacity=".85"/>`;
        s += `<path d="M50,40 Q49,26 51,16" stroke="${C.stem}" stroke-width="2" fill="none"/>` + leaf(51, 16, -55, 14, 6, "#6aa957", { vein: false }) + leaf(51, 16, 55, 14, 6, "#6aa957", { vein: false });
        break;
      }
    }
    return svg(100, 100, s, "");
  };

  // ------------------------------------------------------------------ hero and covers
  function titleBlock(lines, x, baselines, size, waterY, W, H, haloTop, haloBottom) {
    const a = id("above"), b = id("below");
    const draw = (fill, halo) =>
      lines.map((l, i) => `<text x="${x}" y="${baselines[i]}" font-size="${size}" font-weight="800" letter-spacing="${-0.02 * size}" fill="${fill}" stroke="${halo}" stroke-width="${size * 0.09}" paint-order="stroke" stroke-linejoin="round">${esc(l)}</text>`).join("");
    return `<defs><clipPath id="${a}"><rect x="0" y="0" width="${W}" height="${waterY}"/></clipPath><clipPath id="${b}"><rect x="0" y="${waterY}" width="${W}" height="${H - waterY}"/></clipPath></defs>
      <g clip-path="url(#${a})">${draw(C.ink, haloTop)}</g><g clip-path="url(#${b})">${draw(C.waterDeep, haloBottom)}</g>`;
  }

  ART.hero = () => {
    // landscape (desktop)
    const W = 1200, H = 540, wy = 392;
    let s = `<rect width="${W}" height="${H}" fill="#fff"/><rect y="${wy}" width="${W}" height="${H - wy}" fill="${C.waterTint}"/>`;
    s += lightBar(650, 1150, 38, 200, { spread: 60, op: 0.2 });
    const cups = [["kale", 720, 1.45], ["lettuce", 880, 1.6], ["basil", 1040, 1.45]];
    const parts = cups.map(([k, x, sc], i) => potted(k, x, 196, { scale: sc, cupW: 44, cupH: 46, rootLen: 290, rootN: 10, spread: 46, waterY: wy, seed: 100 + i, rootW: 2.8 }));
    s += parts.map((p) => p.roots).join("");
    s += `<path d="M0,${wy} H${W}" stroke="${C.water}" stroke-width="3"/>`;
    s += `<rect x="620" y="187" width="${W - 600}" height="14" rx="4" fill="${C.lid}"/>`;
    s += parts.map((p) => p.cup + p.top).join("");
    s += titleBlock(["Roots", "in Water"], 56, [290, 418], 128, wy, W, H, "#ffffff", C.waterTint);
    s += text(60, 468, ["A practical guide to growing greens, herbs and microgreens", "in simple hydroponic systems at home"], { size: 25, fill: C.waterDeep, lh: 33, weight: 500 });
    const land = svg(W, H, s, "", "hero-art landscape");

    // portrait (phones), same composition as the printed cover
    return land + ART.cover("hero-art portrait");
  };

  ART.cover = (cls = "") => {
    const W = 528, H = 816, wy = 610;
    let s = `<rect width="${W}" height="${H}" fill="#fff"/><rect y="${wy}" width="${W}" height="${H - wy}" fill="${C.waterTint}"/>`;
    s += lightBar(96, 432, 58, 290, { spread: 50, op: 0.2, hang: true });
    const cups = [["kale", 132, 1.2], ["lettuce", 264, 1.32], ["basil", 396, 1.2]];
    const parts = cups.map(([k, x, sc], i) => potted(k, x, 300, { scale: sc, cupW: 40, cupH: 42, rootLen: 400, rootN: 9, spread: 44, waterY: wy, seed: 200 + i, rootW: 2.6 }));
    s += parts.map((p) => p.roots).join("");
    s += `<path d="M0,${wy} H${W}" stroke="${C.water}" stroke-width="3"/>`;
    s += `<rect x="-10" y="291" width="${W + 20}" height="14" fill="${C.lid}"/>`;
    s += parts.map((p) => p.cup + p.top).join("");
    s += titleBlock(["Roots", "in Water"], 38, [530, 636], 104, wy, W, H, "#ffffff", C.waterTint);
    s += text(42, 690, ["A practical guide to growing greens,", "herbs and microgreens in simple", "hydroponic systems"], { size: 20, fill: C.waterDeep, lh: 26, weight: 500 });
    return svg(W, H, s, "", cls).replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  };

  ART.back = () => {
    const W = 528, H = 816, wy = 640;
    let s = `<rect width="${W}" height="${H}" fill="#fff"/><rect y="${wy}" width="${W}" height="${H - wy}" fill="${C.waterTint}"/><path d="M0,${wy} H${W}" stroke="${C.water}" stroke-width="3"/>`;
    s += text(48, 96, "The numbers that matter", { size: 26, weight: 800, fill: C.ink });
    const rows = [
      ["5.8–6.2", "pH of the nutrient solution", C.waterDeep],
      ["0.8–2.5", "EC in mS/cm: low for greens, high for fruit", C.waterDeep],
      ["18–22 °C", "Water temperature (65 to 72 °F)", C.waterDeep],
      ["14–16 h", "Light per day for most crops", C.lightDeep],
      ["12–17", "Daily light integral for greens", C.lightDeep],
      ["8–12 days", "Seed to harvest, most microgreens", C.leaf3],
      ["Never", "refill a Kratky tote to the top", C.ink],
    ];
    rows.forEach(([n, l, c], i) => {
      const y = 150 + i * 62;
      s += `<path d="M48,${y + 22} H480" stroke="${C.rule}" stroke-width="1"/>`;
      s += text(48, y, n, { size: 26, weight: 760, fill: c });
      s += text(210, y - 3, l, { size: 14, fill: C.text });
    });
    s += text(48, 700, ["Roots in Water"], { size: 22, weight: 800, fill: C.waterDeep });
    s += text(48, 728, ["A practical guide to simple hydroponics"], { size: 14, fill: C.waterDeep });
    // a single plant on a floating raft, roots in the water
    s += roots(420, 668, { len: 150, n: 8, spread: 30, startW: 16, seed: 77, w: 2.4 });
    s += cup(420, 636, 30, 34) + `<rect x="360" y="632" width="120" height="10" rx="3" fill="${C.lid}"/>` + rim(420, 636, 30) + ART.plant("lettuce", 420, 633, 1.0);
    return svg(W, H, s, "").replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  };
})();
