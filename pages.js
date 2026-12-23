// What each page shows: home, shop, product, outfits and help.
const page = document.body.dataset.page;
const query = new URLSearchParams(location.search);

if (page === "home") {
  $("#tiles").innerHTML = TYPES.map((t) => `<a class="tile" href="${shopLink(t)}">${art(PRODUCTS.findLast((p) => p.type === t))}<b>${esc(t)}</b></a>`).join("");
  $("#featured").innerHTML = PRODUCTS.slice(0, 4).map(card).join("");
  // The rooftop opening scene only runs if its section is on the page.
  if ($(".hero")) {
    $("#tagline").textContent = STORE.tagline;
    $("#title").innerHTML = STORE.name.split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ");
    $("#city").innerHTML = drawCity();
    $("#heroArt").innerHTML = drawLine(STORE.line);
    startHero();
  }
}

if (page === "shop") {
  const type = TYPES.includes(query.get("type")) ? query.get("type") : "";
  if (type) { $("#shopTitle").textContent = type; document.title = `${type} | ${STORE.name}`; }
  const draw = () => {
    const q = $("#search").value.trim().toLowerCase(), sort = $("#sort").value;
    const list = PRODUCTS.filter((p) => (!type || p.type === type) && `${p.name} ${p.type}`.toLowerCase().includes(q));
    if (sort) list.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
    $("#grid").classList.toggle("lead", list.length === PRODUCTS.length);
    $("#grid").innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
  };
  $("#search").oninput = draw;
  $("#sort").onchange = () => (window.shuffle ? shuffle(draw) : draw());
  draw();
}

if (page === "product") {
  const p = find(+query.get("id"));
  if (!p) {
    $("#detail").innerHTML = `<h1 class="page-title">We can't find that product</h1><p>It may have sold out or moved.</p><a class="button" href="shop.html">See all clothes</a>`;
    $("#related").hidden = true;
  } else {
    document.title = `${p.name} | ${STORE.name}`;
    $("#detail").innerHTML = `<a class="back-link" href="${shopLink(p.type)}">Back to ${esc(p.type.toLowerCase())}</a><div class="detail"><div class="pic"><div id="view">${art(p)}</div>${hasBack(p) ? `<div class="turn"><button data-side="0" aria-pressed="true">Front</button><button data-side="1" aria-pressed="false">Back</button></div>` : ""}</div><div><h1 class="page-title">${esc(p.name)}</h1><p class="price">${money(p.price)}</p><p>${esc(p.text)}</p>${sizes(p)}<button class="button wide" data-add>Add to cart</button></div></div>`;
    $("#detail").onclick = (e) => {
      const b = e.target.closest("button");
      if (b?.dataset.side) { const back = b.dataset.side === "1"; press(b); window.turnView ? turnView(back) : ($("#view").innerHTML = art(p, back)); }
      else pick(e, $("#detail"));
    };
    const look = LOOKS.filter((l) => l.items.includes(p.id)).flatMap((l) => l.items);
    const others = [...new Set([...look, ...PRODUCTS.filter((x) => x.type !== p.type).map((x) => x.id)])].filter((id) => id !== p.id && find(id));
    $("#related .grid").innerHTML = others.slice(0, 4).map(find).map(card).join("");
  }
}

if ($("#looks")) {
  $("#looks").innerHTML = LOOKS.map((l, n) => {
    const items = l.items.map(find).filter(Boolean);
    return `<article><div class="fit">${items.map((p) => `<span class="${esc(p.type.toLowerCase())}">${art(p)}</span>`).join("")}</div><h3>${esc(l.name)}</h3><ul>${items.map((p) => `<li><a href="product.html?id=${p.id}">${esc(p.name)}</a><span>${money(p.price)}</span></li>`).join("")}</ul><button class="button" data-look="${n}">Choose sizes, ${money(items.reduce((s, p) => s + p.price, 0))}</button></article>`;
  }).join("");
  $("#looks").onclick = (e) => {
    const b = e.target.closest("[data-look]"); if (!b) return;
    const l = LOOKS[b.dataset.look], items = l.items.map(find).filter(Boolean), d = $("#outfit");
    d.innerHTML = `<button class="close" data-close>Close</button><div class="info"><h2>${esc(l.name)}</h2>${items.map((p) => `<div class="row"><b>${esc(p.name)}</b>${sizes(p)}</div>`).join("")}<button class="button wide" data-add>Add all ${items.length} to cart</button></div>`;
    d.onclick = (ev) => pick(ev, d);
    d.showModal();
  };
}

if (page === "help") {
  $("#deliveryTime").textContent = STORE.deliveryTime;
  const links = [
    STORE.whatsapp && `<a href="https://wa.me/${esc(STORE.whatsapp)}">WhatsApp</a>`,
    STORE.email && `<a href="mailto:${esc(STORE.email)}">${esc(STORE.email)}</a>`,
    STORE.instagram && `<a href="https://instagram.com/${esc(STORE.instagram)}">Instagram</a>`,
  ].filter(Boolean);
  $("#contact").innerHTML = links.join("") || "Contact details are coming soon.";
}

function startHero() {
  // The menu floats over the night sky, then turns solid once you scroll into the shop.
  const hero = $(".hero"), top = $("#top");
  const over = () => top.classList.toggle("night", hero.getBoundingClientRect().bottom > top.offsetHeight);
  over(); addEventListener("scroll", over, { passive: true });
  hero.addEventListener("pointermove", (e) => { if (!calm.matches && e.pointerType !== "touch") hero.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3)); });
fitTitle();
document.fonts.ready.then(fitTitle);
(() => {
  const c = $("#dust"), x = c.getContext("2d");
  let w, h, bits = [], shown = true, raf = 0, mx = -999, my = -999;
  const make = () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() ** 2 + 0.15, vx: 0, vy: 0 });
  function size() {
    const r = Math.min(devicePixelRatio, 2);
    w = c.clientWidth; h = c.clientHeight; c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0);
    bits = Array.from({ length: Math.min(420, (w * h) / 2600) }, make);
    frame(0, true);
  }
  function frame(t, once) {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = "#dbe4ff"; x.lineCap = "round";
    for (const b of bits) {
      const gx = 0.7 + Math.sin(t / 2600 + b.y / 170) * 0.5, gy = Math.sin(b.x / 210 + t / 1900) * 0.35;
      const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy) || 1, push = d < 130 ? (1 - d / 130) * 1.4 : 0;
      b.vx += (gx * b.z * 2.6 - b.vx) * 0.05 + (dx / d) * push; b.vy += (gy * b.z * 2 - b.vy) * 0.05 + (dy / d) * push;
      b.x += b.vx; b.y += b.vy;
      if (b.x > w + 20) { b.x = -20; b.y = Math.random() * h; } else if (b.x < -30) b.x = w;
      if (b.y > h + 20) b.y = -10; else if (b.y < -20) b.y = h;
      x.globalAlpha = 0.12 + b.z * 0.38; x.lineWidth = 0.6 + b.z * 1.5;
      x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * 4 - 0.5, b.y - b.vy * 4); x.stroke();
    }
    if (!once) raf = requestAnimationFrame(frame);
  }
  const run = () => { cancelAnimationFrame(raf); if (shown && !calm.matches) raf = requestAnimationFrame(frame); };
  size(); run();
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; fitTitle(); size(); run(); } });
  calm.addEventListener("change", run);
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; run(); }).observe(c);
  $(".hero").addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  $(".hero").addEventListener("pointerleave", () => { mx = my = -999; });
})();
}
function fitTitle() {
  const h = $("#title");
  h.style.fontSize = "100px";
  const widest = Math.max(...[...h.children].map((s) => s.getBoundingClientRect().width));
  h.style.fontSize = Math.min((100 * h.clientWidth) / widest, innerHeight * 0.42) + "px";
}
