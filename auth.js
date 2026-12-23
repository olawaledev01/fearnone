// Log in, register and account pages.
// DEMO ONLY: accounts live in this browser. Before real customers rely on them, replace this with a real login service.
const area = $("#auth"), kind = document.body.dataset.page;
const toCheckout = new URLSearchParams(location.search).get("next") === "checkout";
const nextPage = toCheckout ? "checkout.html" : "index.html", keep = toCheckout ? "?next=checkout" : "";

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
// Passwords are scrambled before saving, never kept as typed.
async function scramble(password, salt) {
  const text = new TextEncoder(), key = await crypto.subtle.importKey("raw", text.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: text.encode(salt), iterations: 200000 }, key, 256));
}

if (kind === "account") {
  const me = user();
  if (!me) location.replace("login.html");
  else {
    area.innerHTML = `<h1 class="page-title">Hi, ${esc(me.name)}</h1><p>You're logged in as ${esc(me.email)}.</p><div class="choices"><a class="button" href="shop.html">Shop clothes</a><button class="more" id="logout">Log out</button></div>`;
    $("#logout").onclick = () => { localStorage.removeItem("session"); location.href = "index.html"; };
  }
} else if (user()) location.replace(nextPage);
else {
  const joining = kind === "register";
  const tab = (to, text, on) => `<a href="${to}.html${keep}"${on ? ' aria-current="page"' : ""}>${text}</a>`;
  // The rail shows what's in the shopper's cart, or three pieces from the shop.
  const inCart = [...new Set(cart.map((i) => i.id))];
  const rail = (inCart.length ? inCart : joining ? [2, 7, 5] : [5, 1, 2]).map(find).filter(Boolean).slice(0, 3);
  const pieces = rail.length ? rail : PRODUCTS.slice(0, 3);
  area.innerHTML = `<div class="door">
    <div class="scene" aria-hidden="true"><b class="wall" style="--len:${Math.max(STORE.name.length, 5)}">${esc(STORE.name)}</b><div class="rail n${pieces.length}">${pieces.map((p) => `<span class="peg ${esc(p.type.toLowerCase())}"><svg viewBox="0 0 60 120"><path d="M30 172V46c0-9 15-11 15-24a15 15 0 0 0-30 0"/></svg>${art(p, !joining && !inCart.length && hasBack(p))}</span>`).join("")}</div></div>
    <div class="entry"><nav class="switch" aria-label="Account">${tab("login", "Log in", !joining)}${tab("register", "Register", joining)}</nav>
    <h1 class="page-title">${joining ? `Join ${esc(STORE.name)}` : "Good to see you again"}</h1>
    <p class="lead-in">${inCart.length ? "Your cart is saved. " : ""}${joining ? "One account for every order, with your details filled in at checkout." : "Log in to pick up where you left off."}</p>
    <form id="authForm">
      ${joining ? `<div class="line"><label for="f-name">Full name</label><input id="f-name" name="name" required maxlength="80" pattern=".*\\S.*" title="Enter your name" autocomplete="name"></div>` : ""}
      <div class="line"><label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email"></div>
      <div class="line"><label for="f-pass">Password</label><input id="f-pass" name="password" type="password" required ${joining ? 'minlength="8" autocomplete="new-password" aria-describedby="passHint"' : 'autocomplete="current-password"'}><button type="button" id="peek" aria-pressed="false" aria-label="Show password">Show</button></div>
      ${joining ? `<div class="meter" aria-hidden="true"><i id="meter"></i></div><p id="passHint" class="hint">At least 8 characters</p>` : ""}
      <button type="submit" class="button wide">${joining ? "Create account" : "Log in"}</button><p class="notice" id="authNote" role="alert"></p>
    </form></div></div>`;
  $("#peek").onclick = () => {
    const field = $("#f-pass"), show = field.type === "password";
    field.type = show ? "text" : "password";
    $("#peek").textContent = show ? "Hide" : "Show";
    $("#peek").setAttribute("aria-pressed", show);
    field.focus();
  };
  if (joining) $("#f-pass").oninput = (e) => {
    const n = e.target.value.length;
    $("#meter").style.transform = `scaleX(${Math.min(n / 14, 1)})`;
    $("#passHint").textContent = n < 8 ? (n ? `${8 - n} more to go` : "At least 8 characters") : n < 14 ? "Good. Longer is even safer." : "Strong length";
  };
  $("#authForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)), email = f.email.trim().toLowerCase(), button = e.target.querySelector("[type=submit]");
    const say = (t) => { $("#authNote").textContent = t; };
    if (joining && f.password.length < 8) return say("Use a password with at least 8 characters.");
    say(""); button.disabled = true;
    try {
      const old = accounts().find((a) => a.email === email);
      if (joining) {
        if (old) return say("That email already has an account. Log in instead.");
        const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
        store.set("accounts", [...accounts(), { name: f.name.trim(), email, salt, pass: await scramble(f.password, salt) }]);
      } else if (!old || old.pass !== (await scramble(f.password, old.salt))) return say("That email and password don't match. Check them and try again.");
      store.set("session", email);
      location.href = nextPage;
    } catch { say("Your browser blocked this. Turn off private browsing, or open the site over https, and try again."); }
    finally { button.disabled = false; }
  };
}
