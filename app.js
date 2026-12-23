// Shared by every page: menu, category bar, product cards and the cart.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = (n) => STORE.currency + n.toLocaleString("en-NG");
const find = (id) => PRODUCTS.find((p) => p.id === id);
const TYPES = [...new Set(PRODUCTS.map((p) => p.type))];
const shopLink = (t) => `shop.html?type=${encodeURIComponent(t)}`;
const hasBack = (p) => !!p.imageBack;
const art = (p, back = false) => `<img class="${p.cutout ? "cutout" : "photo"}" data-id="${p.id}" data-kind="${esc(p.type)}" src="${esc(back ? p.imageBack : p.image)}" alt="${esc(p.name)}${back ? ", back" : ""}" decoding="sync">`;
const card = (p) => `<a class="card${hasBack(p) ? " flips" : ""}" href="product.html?id=${p.id}"><span class="pic"><span class="front">${art(p)}</span>${hasBack(p) ? `<span class="back">${art(p, true)}</span>` : ""}</span><span class="label"><b>${esc(p.name)}</b><span>${money(p.price)}</span></span></a>`;
const sizes = (p) => `<div class="sizes" role="group" aria-label="Size for ${esc(p.name)}" data-for="${p.id}">${p.sizes.map((s, i) => `<button data-size="${esc(s)}" aria-pressed="${i === 0}">${esc(s)}</button>`).join("")}</div>`;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Who is logged in ----------
   Demo accounts: they are kept in this browser only, not on a server. */
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
const accounts = () => { const a = store.get("accounts"); return Array.isArray(a) ? a : []; };
const user = () => accounts().find((a) => a.email === store.get("session")) || null;

/* ---------- Menu, category bar, footer ---------- */
(() => {
  const here = document.body.dataset.page, type = new URLSearchParams(location.search).get("type");
  const link = (href, text, on) => `<a href="${href}"${on ? ' aria-current="page"' : ""}>${esc(text)}</a>`;
  const main = link("index.html", "Home", here === "home") + link("shop.html", "Shop", here === "shop") + link("outfits.html", "Outfits", here === "outfits") + link("help.html", "Help", here === "help");
  const me = user();
  const who = `<a class="user" href="${me ? "account.html" : "login.html"}" aria-label="${me ? `Your account, signed in as ${esc(me.name)}` : "Sign in or create an account"}"${here === "login" || here === "account" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/><path d="M4 20.5c.6-4 3.8-6 8-6s7.4 2 8 6"/></svg>${me ? "<i></i>" : ""}</a>`;
  $("#top").innerHTML = `<header><a class="brand" href="index.html"><img src="logo.webp" width="52" height="52" alt="${esc(STORE.name)}"></a><nav id="nav" aria-label="Main">${main}</nav><div class="right">${who}<button id="openCart" class="cart-button"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l2.6 12h11L21 7H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg><span class="word">Cart</span> <span id="count">0</span></button><button id="menu" aria-expanded="false" aria-controls="nav">Menu</button></div></header>
    <nav class="cats" aria-label="Clothes categories">${link("shop.html", "All clothes", here === "shop" && !TYPES.includes(type))}${TYPES.map((t) => link(shopLink(t), t, here === "shop" && t === type)).join("")}${link("outfits.html", "Full outfits", here === "outfits")}</nav>`;
  $("#bottom").innerHTML = `<footer class="night"><nav aria-label="Footer">${main}</nav><nav aria-label="Footer categories">${TYPES.map((t) => link(shopLink(t), t)).join("")}</nav><strong style="--len:${Math.max(STORE.name.length, 5)}">${esc(STORE.name)}</strong></footer><dialog id="outfit" aria-label="Choose sizes"></dialog><dialog id="cart" aria-label="Your cart"></dialog>`;
  document.title = here === "home" ? STORE.name : `${document.body.dataset.title} | ${STORE.name}`;
  $("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("show"));
})();

/* ---------- Cart ---------- */
let cart = [];
function load() {
  try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch { cart = []; }
  cart = cart.filter((i) => find(i.id)?.sizes.includes(i.size) && i.qty > 0);
  $("#count").textContent = cart.reduce((n, i) => n + i.qty, 0);
}
const total = () => cart.reduce((n, i) => n + i.qty * find(i.id).price, 0);
function save() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
  $("#count").textContent = cart.reduce((n, i) => n + i.qty, 0);
  dispatchEvent(new Event("cartchange"));
}
const press = (b) => b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
// Handles size buttons and "Add to cart" inside a product page or outfit window.
function pick(e, box) {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.size) press(b);
  else if ("add" in b.dataset) {
    box.querySelectorAll("[data-for]").forEach((g) => {
      const id = +g.dataset.for, size = g.querySelector("[aria-pressed=true]").dataset.size;
      const old = cart.find((i) => i.id === id && i.size === size);
      old ? old.qty++ : cart.push({ id, size, qty: 1 });
    });
    save();
    if (box.open) box.close();
    const ids = [...new Set([...box.querySelectorAll("[data-for]")].map((g) => +g.dataset.for))];
    window.toss ? toss(ids, showCart) : showCart();
  }
}
function showCart() {
  const d = $("#cart"), many = cart.reduce((n, i) => n + i.qty, 0), scrolled = d.querySelector(".lines")?.scrollTop || 0;
  const line = (i, n) => {
    const p = find(i.id), what = `${esc(p.name)}, size ${esc(i.size)}`, link = `product.html?id=${p.id}`;
    return `<li class="item" style="--n:${n}"><a class="thumb" href="${link}" tabindex="-1" aria-hidden="true">${art(p)}</a><div class="about"><a href="${link}"><b>${esc(p.name)}</b></a><span class="cost">${money(p.price * i.qty)}</span><small>Size ${esc(i.size)}</small>
      <div class="step" role="group" aria-label="Quantity of ${what}"><button data-n="${n}" data-by="-1" aria-label="One less" aria-disabled="${i.qty === 1}">−</button><span>${i.qty}</span><button data-n="${n}" data-by="1" aria-label="One more">+</button></div><button class="drop-it" data-n="${n}" data-by="0" aria-label="Remove ${what}">Remove</button></div></li>`;
  };
  d.innerHTML = `<div class="top"><h2>Your cart</h2>${many ? `<span class="many" aria-label="${many} ${many === 1 ? "item" : "items"}">${many}</span>` : ""}<button class="shut" data-close aria-label="Close cart"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>` + (cart.length
    ? `<ul class="lines">${cart.map(line).join("")}</ul><div class="foot"><div class="total"><span>Total</span><span>${money(total())}</span></div><small>${STORE.delivery.length ? "Delivery is added at checkout." : "Before delivery. We agree the fee with you on WhatsApp."}</small><a class="button wide center" href="checkout.html">Check out</a><button class="keep" data-close>Keep shopping</button></div>`
    : `<div class="none"><svg viewBox="0 0 24 24" width="72" height="72" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9V7.500a2 2 0 1 0-2-2M12 9l9 6.500c1 .8.500 2-.7 2H3.700c-1.200 0-1.700-1.200-.7-2z"/></svg><p>Nothing in here yet.</p><a class="button" href="shop.html">See all clothes</a></div>`);
  d.classList.toggle("fresh", !d.open); // the pieces slide in only when the cart opens, not on every change
  if (!d.open) d.showModal(); else if (cart.length) d.querySelector(".lines").scrollTop = scrolled;
}
$("#cart").onclick = (e) => {
  const b = e.target.closest("[data-by]"); if (!b || b.getAttribute("aria-disabled") === "true") return;
  const { n, by } = b.dataset;
  if (+by) cart[n].qty += +by; else cart.splice(n, 1);
  save(); showCart();
  ($("#cart").querySelector(`[data-n="${n}"][data-by="${by}"]`) || $("#cart .shut")).focus({ preventScroll: true });
};
$("#openCart").onclick = showCart;
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]") || e.target.matches("dialog")) e.target.closest("dialog").close();
});
addEventListener("pageshow", (e) => { if (e.persisted) load(); });
load();
