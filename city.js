// The rooftop at night on the home page: city, washing line and pegs. All drawn in code.
function drawCity() {
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 1760, H = 900;
  const tank = (x, y, c) => `<path d="M${x + 5} ${y}v-26M${x + 37} ${y}v-26M${x + 5} ${y - 4}L${x + 37} ${y - 24}" stroke="${c}" stroke-width="4"/><path d="M${x} ${y - 26}v-34q21-13 42 0v34z" fill="${c}"/>`;
  const mast = (x, y, c) => `<path d="M${x} ${y}v-74M${x - 14} ${y - 60}h28M${x - 9} ${y - 46}h18" stroke="${c}" stroke-width="3" fill="none"/>`;
  const dish = (x, y, c) => `<path d="M${x} ${y}v-16" stroke="${c}" stroke-width="4"/><path d="M${x - 17} ${y - 32}q2 26 28 24z" fill="${c}"/>`;
  const row = (cls, color, low, tall, wide, lights) => {
    let s = "";
    for (let x = -80; x < W + 20;) {
      const w = wide * (0.6 + rnd() * 0.9), y = low - tall * rnd(), k = rnd();
      s += `<path d="M${x.toFixed(0)} ${H}V${y.toFixed(0)}h${(w + 1).toFixed(0)}V${H}z" fill="${color}"/>`;
      if (w > 80) s += (k < 0.35 ? tank : k < 0.6 ? mast : k < 0.8 ? dish : () => "")(x + w * 0.3, y, color);
      for (let wy = y + 22; wy < H - 120; wy += 32) for (let wx = x + 14; wx < x + w - 22; wx += 27) {
        if (rnd() < lights) s += `<path d="M${wx.toFixed(0)} ${wy.toFixed(0)}h11v15h-11z" fill="${rnd() < 0.78 ? "#ffd99b" : "#b9d4ff"}" opacity="${(0.45 + rnd() * 0.55).toFixed(2)}"/>`;
      }
      x += w;
    }
    return `<svg class="${cls}" viewBox="0 0 1600 ${H}" preserveAspectRatio="xMidYMax slice" fill="none">${s}</svg>`;
  };
  return `<i class="moon"></i>${row("far", "#4654a6", 590, 170, 95, 0.07)}${row("mid", "#27327a", 680, 150, 130, 0.17)}${row("front-row", "#131a47", 770, 110, 190, 0.2)}<i class="wall-top"></i>`;
}
// The line sags between two poles; every piece hangs exactly where the line passes.
function drawLine(items) {
  const list = items.filter((i) => find(i.id)), from = 40, sag = 11;
  const at = (x) => from + sag * 4 * x * (1 - x);
  const rope = (cls) => `<svg class="rope ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${from}Q50 ${from + sag * 2} 100 ${from}" vector-effect="non-scaling-stroke"/></svg>`;
  // Phones use two shorter lines with two pieces each, so everything still shows at a good size.
  return `<i class="pole"></i><i class="pole right-pole"></i>${rope("")}${rope("second")}`
    + list.map((i, n) => {
      const p = find(i.id), x = (n + 0.5) / list.length, spot = (v, name) => `${name}:${v}%`;
      return `<a class="hung" href="product.html?id=${p.id}" aria-label="${esc(p.name)}, ${money(p.price)}" style="${spot(x * 100, "--x")};${spot(at(x), "--y")};--hold:${i.hold}">${art(p)}${i.pegs.map((g) => `<i style="left:${g * 100}%"></i>`).join("")}<span>${esc(p.name)}<b>${money(p.price)}</b></span></a>`;
    }).join("");
}
