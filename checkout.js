// Checkout: customer details, then Paystack or bank transfer.
const box = $("#checkout");
const bankReady = !!(STORE.bank.name && STORE.bank.accountName && STORE.bank.accountNumber);
const cardReady = STORE.paystackPublicKey.startsWith("pk_");
const preview = !bankReady && !cardReady; // nothing set up yet: show both so the owner can see them
let place = STORE.delivery[0], paying = false;
const due = () => total() + (place ? place.fee : 0);

function summary() {
  $("#sum").innerHTML = `<h2>Your order</h2>${cart.map((i) => `<p><span>${i.qty} x ${esc(find(i.id).name)} (${esc(i.size)})</span><span>${money(find(i.id).price * i.qty)}</span></p>`).join("")}
    <p><span>Delivery</span><span>${place ? money(place.fee) : "Agreed with you after ordering"}</span></p><div class="total"><span>To pay now</span><span>${money(due())}</span></div>${STORE.deliveryTime ? `<p>${esc(STORE.deliveryTime)}</p>` : ""}`;
}
function empty() {
  box.innerHTML = `<h1 class="page-title">Your cart is empty</h1><p>Add something first, then come back to check out.</p><a class="button" href="shop.html">See all clothes</a>`;
}
function gate() {
  box.innerHTML = `<h1 class="page-title">Sign in to check out</h1><p>You need an account to buy. Your cart will be waiting for you.</p><a class="button" data-signin href="login.html?next=checkout">Continue with email</a>`;
}
function form() {
  const field = (name, label, extra = "", cls = "") => `<label class="${cls}">${label}<input name="${name}" required ${extra}></label>`;
  const method = (value, title, text, on) => `<label class="method"><input type="radio" name="method" value="${value}" ${on ? "checked" : ""}><span><b>${title}</b><small>${text}</small></span></label>`;
  box.innerHTML = `<h1 class="page-title">Checkout</h1><div class="pay"><form id="form"><h2>Your details</h2><div class="fields">
      ${field("name", "Full name", 'autocomplete="name"')}${field("phone", "Phone number", 'type="tel" autocomplete="tel" pattern="[0-9+ \\-]{7,18}" title="Use digits only, for example 08000000000"')}
      ${field("email", "Email", 'type="email" autocomplete="email"', "full")}${field("address", "Delivery address", 'autocomplete="street-address"', "full")}${field("city", "City and state", "", "full")}
      ${STORE.delivery.length ? `<label class="full">Delivery<select name="delivery">${STORE.delivery.map((d, i) => `<option value="${i}">${esc(d.name)}, ${money(d.fee)}</option>`).join("")}</select></label>` : ""}</div>
    <fieldset><legend><h2>How you'll pay</h2></legend>${cardReady || preview ? method("paystack", "Pay online", "Card, bank transfer or USSD, through Paystack", true) : ""}${bankReady || preview ? method("bank", "Bank transfer", "Send the money to our account yourself", !cardReady && !preview) : ""}</fieldset>
    <button class="button wide" id="payNow">Place order</button><p class="notice" id="notice" role="alert"></p></form><aside class="sum" id="sum"></aside></div>`;
  $("#form").elements.name.value = user().name;
  $("#form").elements.email.value = user().email;
  summary();
  $("#form").onchange = (e) => { if (e.target.name === "delivery") { place = STORE.delivery[e.target.value]; summary(); } };
  $("#form").onsubmit = (e) => { e.preventDefault(); if (!user()) return gate(); if (!paying && cart.length) submit(Object.fromEntries(new FormData(e.target))); };
}
const say = (t) => { $("#notice").textContent = t; };
const busy = (on) => { paying = on; $("#payNow").disabled = on; };

function submit(who) {
  // Take a copy so the order can't change while the payment window is open.
  const order = {
    ref: `FN-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase(),
    who, amount: due(), delivery: place ? `${place.name} (${money(place.fee)})` : "to be agreed",
    items: cart.map((i) => `${i.qty} x ${find(i.id).name} (${i.size})`),
  };
  say("");
  if (who.method === "bank") return bankReady ? done(order, false) : say("Bank transfer isn't switched on yet. Add your account details in store.js.");
  if (!cardReady) return say(STORE.paystackPublicKey ? "That isn't a Paystack public key. Use the one that starts with pk_ in store.js." : "Online payment isn't switched on yet. Add your Paystack public key in store.js.");
  payOnline(order);
}
function payOnline(order) {
  busy(true);
  const start = () => {
    const info = (display_name, value) => ({ display_name, variable_name: display_name.toLowerCase().replace(/ /g, "_"), value });
    try {
      new PaystackPop().newTransaction({
        key: STORE.paystackPublicKey, email: order.who.email, amount: Math.round(order.amount * 100), currency: "NGN", reference: order.ref,
        metadata: { custom_fields: [info("Items", order.items.join(", ")), info("Name", order.who.name), info("Phone", order.who.phone), info("Address", `${order.who.address}, ${order.who.city}`), info("Delivery", order.delivery)] },
        onSuccess: () => done(order, true),
        onCancel: () => { busy(false); say("Payment cancelled. Your cart is still here, so you can try again."); },
        onError: () => { busy(false); say("Paystack couldn't start the payment. Try again, or contact us."); },
      });
    } catch { busy(false); say("Paystack couldn't start the payment. Try again, or contact us."); }
  };
  if (window.PaystackPop) return start();
  const s = document.createElement("script");
  s.src = "https://js.paystack.co/v2/inline.js";
  s.onload = start;
  s.onerror = () => { s.remove(); busy(false); say("Couldn't reach Paystack. Check your internet connection and try again."); };
  document.head.append(s);
}
function done(order, online) {
  const text = `Hello ${STORE.name}, this is order ${order.ref}.\n${order.items.join("\n")}\nTotal: ${money(order.amount)}\nPayment: ${online ? "Paystack" : "bank transfer"}\nDelivery: ${order.delivery}\n\n${order.who.name}\n${order.who.phone}\n${order.who.address}, ${order.who.city}`;
  const chat = STORE.whatsapp ? `<a class="button" target="_blank" rel="noopener" href="https://wa.me/${esc(STORE.whatsapp)}?text=${encodeURIComponent(text)}">Send order on WhatsApp</a>` : "";
  box.innerHTML = online
    ? `<h1 class="page-title">Thank you. Your payment went through.</h1><p>Your order number is <b>${order.ref}</b>. Keep it safe.</p>${chat}`
    : `<h1 class="page-title">Now send your transfer</h1><p>Your order number is <b>${order.ref}</b>. Use it as the transfer description.</p><dl class="bankbox"><dt>Amount</dt><dd>${money(order.amount)}</dd><dt>Bank</dt><dd>${esc(STORE.bank.name)}</dd><dt>Account number</dt><dd>${esc(STORE.bank.accountNumber)}</dd><dt>Account name</dt><dd>${esc(STORE.bank.accountName)}</dd></dl>${chat ? `<p>Then send us your order so we can match it to your payment.</p>${chat}` : ""}`;
  cart = []; removeEventListener("cartchange", refresh); removeEventListener("userchange", refresh); save(); scrollTo(0, 0);
}
function refresh() { !cart.length ? empty() : !user() ? gate() : $("#sum") ? summary() : form(); }
addEventListener("cartchange", refresh);
addEventListener("userchange", refresh);
refresh();
