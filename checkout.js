// Checkout: the customer fills in where to send it, then sends us the whole order on WhatsApp.
// No payment is taken here. We reply on WhatsApp with how to pay.
const box = $("#checkout");
const AWAY = "Outside Nigeria";
const STATES = ["Abia", "Abuja (FCT)", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara", AWAY];
let place = STORE.delivery[0], sent = null; // sent: the order waiting to be sent in WhatsApp
const due = () => total() + (place ? place.fee : 0);
const phone = STORE.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, "+$1 $2 $3 $4");
// The same number for the whole visit, so a changed order replaces the first one instead of looking like two.
const ref = `FN-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
// What they typed is kept until the tab closes, in case the phone reloads the page after WhatsApp opens.
const typed = {
  get() { try { return JSON.parse(sessionStorage.getItem("details")) || {}; } catch { return {}; } },
  set(v) { try { sessionStorage.setItem("details", JSON.stringify(v)); } catch {} },
};
const logo = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1-1.500-.700-2.500-1.300-3.500-3-.3-.5.300-.4.700-1.400.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.300-.8.900-1 1.700-.9 2.600.200 1.400 1 2.700 1.200 2.900.1.200 2 3.100 5 4.300 1.900.8 2.600.9 3.500.7.600-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.200-.3-.2-.5-.3z"/></svg>';

function empty() {
  box.innerHTML = `<h1 class="page-title">Your cart is empty</h1><p>Add something first, then come back to check out.</p><a class="button" href="shop.html">See all clothes</a>`;
}
function summary() {
  $("#sum").innerHTML = `<h2>Your order</h2><div class="bag">${cart.map((i, n) => {
    const p = find(i.id), by = (d, sign, word) => `<button type="button" data-n="${n}" data-by="${d}" aria-label="${word} one ${esc(p.name)}, size ${esc(i.size)}">${sign}</button>`;
    return `<div class="piece"><div class="thumb">${art(p)}</div><div><b>${esc(p.name)}</b><small>Size ${esc(i.size)}</small><div class="qty">${by(-1, "−", "Remove")}<span>${i.qty}</span>${by(1, "+", "Add")}</div></div><span class="cost">${money(p.price * i.qty)}</span></div>`;
  }).join("")}</div>
    <dl><dt>Clothes</dt><dd>${money(total())}</dd><dt>Delivery</dt><dd>${place ? money(place.fee) : "Agreed on WhatsApp"}</dd></dl>
    <div class="total"><span>Total</span><span>${money(due())}</span></div>${place ? "" : "<small>Before delivery.</small>"}`;
}
function form() {
  const float = (name, label, field, cls = "") => `<div class="float ${cls}">${field}<label for="c-${name}">${label}</label></div>`;
  const input = (name, label, extra = "", cls = "") => float(name, label, `<input id="c-${name}" name="${name}" placeholder=" " ${extra}>`, cls);
  const must = 'required pattern=".*\\S.*" title="Fill this in"';
  box.innerHTML = `<h1 class="page-title">Checkout</h1><div class="pay"><form id="form">
      <fieldset><legend>Your details</legend>
        ${input("name", "Full name", `${must} maxlength="80" autocomplete="name"`, "full")}
        ${input("phone", "Phone number", 'required type="tel" autocomplete="tel" pattern="[0-9+ \\-]{7,18}" title="Use digits only, for example 08000000000"')}
        ${input("email", "Email", 'required type="email" autocomplete="email"')}</fieldset>
      <fieldset><legend>Where to send it</legend>
        ${input("address", "Delivery address", `${must} maxlength="200" autocomplete="street-address"`, "full")}
        ${input("city", "City or town", `${must} maxlength="80" autocomplete="address-level2"`)}
        ${float("state", "State", `<select id="c-state" name="state" required autocomplete="address-level1"><option value="" selected disabled></option>${STATES.map((s) => `<option>${s}</option>`).join("")}</select>`)}
        ${STORE.delivery.length ? float("delivery", "Delivery", `<select id="c-delivery" name="delivery" required>${STORE.delivery.map((d, i) => `<option value="${i}">${esc(d.name)}, ${money(d.fee)}</option>`).join("")}</select>`, "full") : ""}
        ${float("note", "Note for us (optional)", '<textarea id="c-note" name="note" rows="3" maxlength="500" placeholder=" "></textarea>', "full")}</fieldset>
      <div class="how"><h2>Finish on WhatsApp</h2><p>You don't pay on this page. We'll open WhatsApp with your order already written. Press send, and we'll reply with how to pay${STORE.delivery.length ? "" : " and the delivery fee"}.${STORE.deliveryTime ? ` ${esc(STORE.deliveryTime)}` : ""}</p></div>
      <button class="button wide send">${logo}Send order on WhatsApp</button><p class="notice" id="notice" role="alert"></p></form><aside class="sum night" id="sum" aria-label="Your order"></aside></div>`;
  const f = $("#form"), old = typed.get(), away = () => { $("[for=c-city]").textContent = f.elements.state.value === AWAY ? "City and country" : "City or town"; };
  for (const k in old) if (f.elements[k]) f.elements[k].value = old[k];
  known();
  if (STORE.delivery.length) place = STORE.delivery[f.elements.delivery.value] || place;
  away(); summary();
  f.oninput = () => typed.set(Object.fromEntries(new FormData(f)));
  f.onchange = (e) => {
    if (e.target.name === "delivery") { place = STORE.delivery[e.target.value]; summary(); }
    if (e.target.name === "state") away();
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    if (!STORE.whatsapp) { $("#notice").textContent = "We can't take orders right now. Please try again later."; return; }
    const who = Object.fromEntries(Object.entries(Object.fromEntries(new FormData(f))).map(([k, v]) => [k, v.trim()]));
    typed.set(who);
    sent = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(letter(who))}`;
    open(sent, "_blank", "noopener");
    waiting();
  };
}
// Nobody needs an account to order. If they have one, fill in what we know.
function known() {
  const me = user(), f = $("#form"); if (!me || !f) return;
  for (const k of ["name", "email"]) f.elements[k].value ||= me[k];
}
// The WhatsApp message.
const letter = (who) => [
  `Hello ${STORE.name}, I'd like to order.`, `Order number: ${ref}`, "",
  ...cart.map((i) => `${i.qty} x ${find(i.id).name}, size ${i.size}: ${money(find(i.id).price * i.qty)}`), "",
  `Delivery: ${place ? `${place.name}, ${money(place.fee)}` : "to be agreed"}`, `Total: ${money(due())}${place ? "" : " before delivery"}`, "",
  who.name, who.phone, who.email, who.address, `${who.city}, ${who.state}`, ...(who.note ? ["", `Note: ${who.note}`] : []),
].join("\n");

// We can't see whether they pressed send, so the cart stays until they say so.
function waiting() {
  box.innerHTML = `<div class="after"><h1 class="page-title" tabindex="-1">Now press send in WhatsApp</h1><p>Your order <b>${ref}</b> is written out and ready. We only get it once you send the message.</p>
    <a class="button send" target="_blank" rel="noopener" href="${esc(sent)}">${logo}Open WhatsApp again</a>
    <div class="ways"><button id="didSend">I've sent it</button><button id="goBack">Change my order</button></div>
    <p>WhatsApp didn't open? Message us on <b>${esc(phone)}</b> with your order number and what you'd like.</p></div>`;
  $("#goBack").onclick = () => { sent = null; refresh(); scrollTo(0, 0); };
  $("#didSend").onclick = () => {
    removeEventListener("cartchange", refresh);
    cart = []; save(); try { sessionStorage.removeItem("details"); } catch {}
    box.innerHTML = `<div class="after"><h1 class="page-title" tabindex="-1">Thank you</h1><p>Your order number is <b>${ref}</b>. We'll reply on WhatsApp with how to pay${STORE.delivery.length ? "" : " and the delivery fee"}.</p><a class="button" href="shop.html">Keep shopping</a></div>`;
    $("h1").focus(); scrollTo(0, 0);
  };
  $("h1").focus(); scrollTo(0, 0);
}
box.addEventListener("click", (e) => {
  const b = e.target.closest("[data-by]"); if (!b) return;
  const { n, by } = b.dataset, i = cart[n];
  i.qty += +by;
  if (i.qty < 1) cart.splice(n, 1);
  save();
  box.querySelector(`[data-n="${n}"][data-by="${by}"]`)?.focus();
});
function refresh() { if (sent) return; !cart.length ? empty() : $("#sum") ? summary() : form(); }
addEventListener("cartchange", refresh);
addEventListener("userchange", known);
refresh();
