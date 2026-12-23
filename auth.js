// The full sign-in page (login.html) and the account page. The form itself is in signin.js.
const area = $("#auth"), kind = document.body.dataset.page;
const toCheckout = new URLSearchParams(location.search).get("next") === "checkout";
const nextPage = toCheckout ? "checkout.html" : "index.html";

if (kind === "account") {
  const me = user();
  if (!me) location.replace("login.html");
  else {
    area.innerHTML = `<h1 class="page-title">Hi, ${esc(me.name)}</h1><p>You're logged in as ${esc(me.email)}.</p><div class="choices"><a class="button" href="shop.html">Shop clothes</a><button class="more" id="logout">Log out</button></div>`;
    area.querySelector("#logout").onclick = logOut;
    addEventListener("userchange", () => { if (!user()) location.href = "index.html"; });
  }
} else if (user()) location.replace(nextPage);
else {
  // The rail shows what's in the shopper's cart, or three pieces from the shop.
  const inCart = [...new Set(cart.map((i) => i.id))];
  const rail = (inCart.length ? inCart : [105, 107, 104]).map(find).filter(Boolean).slice(0, 3);
  const pieces = rail.length ? rail : PRODUCTS.slice(0, 3);
  area.innerHTML = `<div class="door">
    <div class="scene" aria-hidden="true"><b class="wall" style="--len:${Math.max(STORE.name.length, 5)}">${esc(STORE.name)}</b><div class="rail n${pieces.length}">${pieces.map((p) => `<span class="peg ${esc(p.type.toLowerCase())}"><svg viewBox="0 0 60 120"><path d="M30 172V46c0-9 15-11 15-24a15 15 0 0 0-30 0"/></svg>${art(p, !inCart.length && hasBack(p))}</span>`).join("")}</div></div>
    <div class="entry"></div></div>`;
  signInForm(area.querySelector(".entry"), "Sign in", '<h1 class="page-title" id="hello"></h1>', () => { location.href = nextPage; });
}
