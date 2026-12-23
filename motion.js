// Animations. The clothes act like cloth: the mouse pushes them, scrolling swings them,
// and staying on one turns it round. Remove this file and motion.css and the shop still works.
(() => {
  if (calm.matches) return; // the visitor asked their device for less movement
  document.documentElement.classList.add("motion");

  // EDIT THESE to change the feeling.
  const FEEL = {
    push: 0.9, // how hard the mouse blows the clothes
    breeze: 1, // how much they ripple while the mouse is on them
    turnAfter: 260, // milliseconds on a piece before it turns to show its back
    scrollSwing: 5, // most degrees the clothes swing while scrolling
  };
  const HOSTS = ".card,.tile,.fit,.detail .pic,.hero,.scene";
  const BLEED = 0.22; // spare room round each piece so a moving sleeve isn't cut off
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  /* ---------- Cloth ---------- */
  const live = new Set(), cloths = new WeakMap();
  let raf = 0, last = 0;
  function tick(t) {
    const dt = Math.min((t - last) / 1000, 0.033);
    last = t;
    for (const c of live) c.step(dt, t / 1000);
    raf = live.size ? requestAnimationFrame(tick) : 0;
  }

  class Cloth {
    constructor(img, back) {
      this.img = img;
      this.faces = [img, back];
      this.hat = img.dataset.kind === "Headwear";
      this.swing = this.swingV = this.dent = this.dentV = this.wind = this.turn = this.turnV = 0;
      this.dentAt = 0.5; this.windTo = 0; this.turnTo = 0;
      this.canvas = document.createElement("canvas");
      this.canvas.className = "cloth";
      this.canvas.setAttribute("aria-hidden", "true");
      this.mid = document.createElement("canvas");
    }
    measure() {
      const i = this.img, bw = i.offsetWidth, bh = i.offsetHeight;
      if (!bw || !i.naturalWidth) return false;
      const fit = Math.min(bw / i.naturalWidth, bh / i.naturalHeight);
      const w = i.naturalWidth * fit, h = i.naturalHeight * fit;
      const r = Math.min(devicePixelRatio, 2, (i.closest("#heroArt") ? 640 : 1200) / h);
      const key = [bw, bh, i.offsetLeft, i.offsetTop, r].join();
      if (key === this.key) return true;
      this.key = key; this.ready = [];
      this.w = Math.round(w * r); this.h = Math.round(h * r);
      this.bx = Math.round(this.w * BLEED); this.by = Math.round(this.h * 0.08);
      const c = this.canvas, m = this.mid;
      m.width = c.width = this.w + this.bx * 2;
      m.height = c.height = this.h + this.by * 2;
      Object.assign(c.style, {
        left: i.offsetLeft + (bw - w) / 2 - this.bx / r + "px", top: i.offsetTop + (bh - h) / 2 - this.by / r + "px",
        width: c.width / r + "px", height: c.height / r + "px",
      });
      return true;
    }
    // Each side is resized once, then reused for every frame.
    face(n) {
      const img = this.faces[n];
      if (!img?.complete || !img.naturalWidth) return n ? this.face(0) : null;
      if (!this.ready[n]) {
        const c = this.ready[n] = document.createElement("canvas");
        c.width = this.w; c.height = this.h;
        const x = c.getContext("2d");
        x.imageSmoothingQuality = "high";
        x.drawImage(img, 0, 0, this.w, this.h);
      }
      return this.ready[n];
    }
    wake() {
      if (live.has(this) || !this.measure()) return;
      this.img.after(this.canvas);
      this.draw(last / 1000);
      this.img.classList.add("away");
      live.add(this);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    rest() {
      live.delete(this);
      this.swing = this.swingV = this.dent = this.dentV = this.wind = this.turnV = 0;
      this.turn = this.turnTo;
      this.onrest?.();
      this.img.classList.remove("away");
      this.canvas.remove();
    }
    gust(force, at = 0.6) {
      this.swingV = clamp(this.swingV + force * FEEL.push, -1.5, 1.5);
      this.dentV = clamp(this.dentV + force * FEEL.push * 0.9, -1.4, 1.4);
      this.dentAt += (clamp(at, 0, 1) - this.dentAt) * 0.5;
      this.wake();
    }
    step(dt, t) {
      if (!this.img.isConnected) return live.delete(this);
      this.swingV += (-58 * this.swing - 3 * this.swingV) * dt; this.swing += this.swingV * dt;
      this.dentV += (-150 * this.dent - 9 * this.dentV) * dt; this.dent += this.dentV * dt;
      this.turnV += (-75 * (this.turn - this.turnTo) - 12 * this.turnV) * dt; this.turn += this.turnV * dt;
      this.wind += (this.windTo - this.wind) * (1 - Math.exp(-dt * 4));
      const moving = Math.abs(this.swing) + Math.abs(this.swingV) / 8 + Math.abs(this.dent) + Math.abs(this.dentV) / 12
        + Math.abs(this.turn - this.turnTo) / 4 + Math.abs(this.turnV) / 20 + this.wind / 10;
      if (!this.windTo && moving < 0.004) return this.rest();
      const calmNow = this.idle && this.windTo === this.idle && Math.abs(this.swingV) < 0.1;
      if (calmNow && (this.skip = !this.skip)) return;
      this.draw(t);
    }
    draw(t) {
      const { w, h, bx, by, canvas, mid } = this, cos = Math.cos(this.turn), src = this.face(cos < 0 ? 1 : 0);
      if (!src) return;
      const soft = this.hat ? 0.12 : 1, wind = this.wind * FEEL.breeze;
      const swing = 0.17 * Math.tanh(this.swing / 0.17), dent = 0.09 * Math.tanh(this.dent / 0.09);
      const m = mid.getContext("2d"), x = canvas.getContext("2d");
      // Sideways: the shoulders hold still and the hem moves most.
      m.clearRect(0, 0, mid.width, mid.height);
      for (let y = 0; y < h; y += 2) {
        const v = y / h, near = (v - this.dentAt) / 0.2, n = Math.min(2, h - y);
        const dx = w * soft * (swing * v ** 1.5 + dent * Math.exp(-near * near) * Math.min(1, v * 4) + wind * 0.017 * v * Math.sin(v * 8 - t * 4.6));
        m.drawImage(src, 0, y, w, n, bx + dx, by + y, w, n);
      }
      // Up and down: a ripple running along the hem.
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      x.translate(cx, by);
      if (this.hat) { x.translate(0, h / 2 - wind * h * 0.02 * (1 + Math.sin(t * 2.6))); x.rotate(swing * 1.5 + wind * 0.03 * Math.sin(t * 2.1)); x.translate(0, -h / 2); }
      x.scale(Math.max(0.02, Math.abs(cos)), 1);
      x.translate(-cx, 0);
      const tall = mid.height - by;
      for (let i = 0; i < mid.width; i += 3) {
        const n = Math.min(3, mid.width - i), k = 1 + soft * (wind * 0.011 + Math.abs(swing) * 0.08) * Math.sin((i / w) * 9 - t * 4);
        x.drawImage(mid, i, by, n, tall, i, 0, n, tall * k);
      }
      // Light sliding over the folds, only on the cloth itself.
      const lit = soft * Math.min(1, wind * 0.7 + Math.abs(swing) * 6), side = Math.abs(Math.sin(this.turn));
      x.globalCompositeOperation = "source-atop";
      if (lit > 0.01) {
        const g = x.createLinearGradient(bx, 0, bx + w, h * 0.25);
        for (let i = 0; i <= 12; i++) {
          const s = Math.sin(i * 1.15 - t * 3.2);
          g.addColorStop(i / 12, s > 0 ? `rgba(225,232,255,${s * 0.13 * lit})` : `rgba(4,6,14,${-s * 0.24 * lit})`);
        }
        x.fillStyle = g; x.fillRect(0, -by, canvas.width, canvas.height);
      }
      if (side > 0.01) { x.fillStyle = `rgba(4,6,14,${side * 0.45})`; x.fillRect(0, -by, canvas.width, canvas.height); }
    }
  }

  function clothsIn(host) {
    return [...host.querySelectorAll("img.cutout")].filter((i) => !i.closest(".back")).map((img) => {
      if (!cloths.has(img)) cloths.set(img, new Cloth(img, img.closest(".card")?.querySelector(".back img")));
      return cloths.get(img);
    });
  }
  addEventListener("resize", () => live.forEach((c) => c.measure()));

  /* ---------- Mouse, touch and keyboard ---------- */
  let hot = null, timer = 0, px = 0;
  const canMove = (host) => !host.querySelector(".wait,.drop") && !host.matches(".wait,.drop");
  function enter(host) {
    if (hot === host) return;
    leave(); hot = host;
    if (!host) return;
    if (canMove(host)) clothsIn(host).forEach((c) => { c.windTo = 1; c.wake(); });
    if (host.matches(".flips")) timer = setTimeout(() => clothsIn(host).forEach((c) => { c.turnTo = Math.PI; c.wake(); }), FEEL.turnAfter);
  }
  function leave() {
    clearTimeout(timer);
    if (hot) clothsIn(hot).forEach((c) => { c.windTo = c.idle || 0; if (hot.matches(".card")) c.turnTo = 0; });
    hot = null;
  }
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const host = e.target.closest?.(HOSTS) || null, dx = e.clientX - px;
    px = e.clientX;
    const fresh = host !== hot;
    enter(host);
    if (!host || !canMove(host)) return;
    const lamp = host.matches(".card") ? host.querySelector(".pic") : host, b = lamp.getBoundingClientRect();
    lamp.style.setProperty("--mx", clamp((e.clientX - b.left) / b.width, 0, 1) * 100 + "%");
    lamp.style.setProperty("--my", clamp((e.clientY - b.top) / b.height, 0, 1) * 100 + "%");
    for (const c of clothsIn(host)) {
      const r = c.img.getBoundingClientRect();
      c.windTo = 1;
      c.gust(clamp(dx / r.width, -0.25, 0.25) * (fresh ? 1.6 : 1), (e.clientY - r.top) / r.height);
    }
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  // On a phone, touching a piece blows it away from the finger.
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest?.(HOSTS);
    if (e.pointerType !== "touch" || !host || !canMove(host)) return;
    for (const c of clothsIn(host)) {
      const r = c.img.getBoundingClientRect();
      c.gust(e.clientX < r.left + r.width / 2 ? 0.9 : -0.9, (e.clientY - r.top) / r.height);
    }
  }, { passive: true });
  document.addEventListener("focusin", (e) => { if (e.target.matches(".card:focus-visible,.tile:focus-visible")) enter(e.target); });
  document.addEventListener("focusout", (e) => { if (e.target === hot) leave(); });

  /* ---------- Scrolling: pieces drop onto the rail, then swing ---------- */
  const near = new Set();
  const watch = new IntersectionObserver((list) => list.forEach(({ target: el, isIntersecting: on }) => {
    on ? near.add(el) : near.delete(el);
    if (on && el.matches(".wait")) {
      el.classList.replace("wait", "drop");
      const wait = parseFloat(el.style.getPropertyValue("--late")) || 0;
      setTimeout(() => el.classList.remove("drop"), 1150 + wait);
    }
  }), { rootMargin: "0px 0px -8% 0px" });
  function hang(root, drop) {
    root.querySelectorAll(".card .pic,.tile,.fit").forEach((el, i) => {
      el.style.setProperty("--dir", i % 2 ? -0.75 : 1);
      if (drop) { el.style.setProperty("--late", (i % 4) * 80 + "ms"); el.classList.add("wait"); }
      watch.observe(el);
    });
  }
  let sway = 0, swayV = 0, swayRaf = 0, swayLast = 0, sy = scrollY;
  function swing(t) {
    const dt = Math.min((t - swayLast) / 1000, 0.033);
    swayLast = t;
    swayV += (-62 * sway - 5 * swayV) * dt; sway += swayV * dt;
    const done = Math.abs(sway) + Math.abs(swayV) / 8 < 0.02;
    if (done) sway = swayV = 0;
    const deg = FEEL.scrollSwing * Math.tanh(sway / FEEL.scrollSwing);
    for (const el of near) el.isConnected ? el.style.setProperty("--sway", deg.toFixed(3) + "deg") : (near.delete(el), watch.unobserve(el));
    swayRaf = done ? 0 : requestAnimationFrame(swing);
  }
  addEventListener("scroll", () => {
    const d = scrollY - sy; sy = scrollY;
    swayV = clamp(swayV + d * 0.22, -60, 60);
    if (!swayRaf) { swayLast = performance.now(); swayRaf = requestAnimationFrame(swing); }
  }, { passive: true });

  /* ---------- Page pieces ---------- */
  hang(document, true);
  const grid = $("#grid");
  if (grid) new MutationObserver(() => hang(grid, false)).observe(grid, { childList: true });

  if ($("#heroArt")) {
    const line = clothsIn($("#heroArt"));
    new IntersectionObserver(([e]) => line.forEach((c) => {
      c.windTo = c.idle = e.isIntersecting ? 0.55 : 0;
      if (e.isIntersecting) c.img.decode().then(() => { if (c.idle) c.wake(); }, () => {});
    })).observe($("#heroArt"));
  }

  const viewImg = $("#view img.cutout");
  if (viewImg) {
    const p = find(+new URLSearchParams(location.search).get("id")), [c] = clothsIn($("#view"));
    const front = new Image(), back = new Image();
    front.src = p.image;
    if (hasBack(p)) back.src = p.imageBack;
    c.faces = [front, back];
    c.onrest = () => { const b = c.turnTo > 0; viewImg.src = b ? p.imageBack : p.image; viewImg.alt = p.name + (b ? ", back" : ""); };
    // Used by the Front and Back buttons in pages.js.
    window.turnView = (b) => { c.turnTo = b ? Math.PI : 0; viewImg.alt = p.name + (b ? ", back" : ""); c.gust(b ? 0.5 : -0.5); };
    Promise.all([viewImg.decode(), front.decode()]).then(() => c.gust(0.8), () => {});
  }

  /* ---------- Between pages: the piece you tap grows into its page ---------- */
  document.addEventListener("click", (e) => {
    const pic = e.target.closest?.(".card")?.querySelector(".pic");
    if (!pic || e.ctrlKey || e.metaKey || e.shiftKey) return;
    document.querySelectorAll(".pic").forEach((x) => { x.style.viewTransitionName = x === pic ? "piece" : "none"; });
  });

  /* ---------- Sorting: cards slide to their new places ---------- */
  window.shuffle = (draw) => {
    if (!document.startViewTransition) return draw();
    const name = (on) => document.querySelectorAll("#grid .card").forEach((c) => { c.style.viewTransitionName = on ? "card-" + new URL(c.href).searchParams.get("id") : ""; });
    name(true);
    const v = document.startViewTransition(() => { draw(); name(true); });
    v.ready.catch(() => {});
    v.finished.finally(() => name(false));
  };

  /* ---------- Add to bag: the clothes fly into the bag ---------- */
  window.toss = (ids, then) => {
    const bag = $("#openCart"), to = bag.getBoundingClientRect();
    const flights = ids.map((id, n) => {
      const seen = [...document.querySelectorAll(`main img[data-id="${id}"]`)].filter((i) => {
        const r = i.getBoundingClientRect();
        return r.width && r.bottom > 0 && r.top < innerHeight && !i.closest(".back");
      });
      const from = (seen.find((i) => i.closest("#view,.fit")) || seen[0])?.getBoundingClientRect();
      if (!from) return null;
      const el = new Image();
      el.src = find(id).image; el.alt = ""; el.className = "flying";
      Object.assign(el.style, { left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px" });
      document.body.append(el);
      const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
      const a = el.animate([
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.35}px,${dy * 0.35 - 70}px) rotate(-9deg) scale(.62)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px,${dy}px) rotate(14deg) scale(.05)`, opacity: 0.6 },
      ], { duration: 720, delay: n * 90, easing: "cubic-bezier(.5,0,.3,1)", fill: "both" });
      return a.finished.catch(() => {}).then(() => el.remove());
    }).filter(Boolean);
    Promise.all(flights).then(() => {
      $("#count").animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.3,1.6,.5,1)" });
      setTimeout(then, flights.length ? 180 : 0);
    });
  };
})();
