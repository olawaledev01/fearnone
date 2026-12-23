// The person icon: a small panel for signing in, creating an account and logging out, on every page.
// DEMO ONLY: accounts live in this browser. Before real customers rely on them, replace this with a real login service.
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
// Passwords are scrambled before saving, never kept as typed.
async function scramble(password, salt) {
  const text = new TextEncoder(), key = await crypto.subtle.importKey("raw", text.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: text.encode(salt), iterations: 200000 }, key, 256));
}

// One form for everyone. Used by the panel and by login.html. "done" runs once they are signed in.
function signInForm(box, title, heading, done) {
  const arrow = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const lead = `${cart.length ? "Your cart is saved. " : ""}Enter your email to continue.`;
  box.innerHTML = `${heading}<p id="lead">${lead}</p>
    <form id="authForm"><div class="line"><input id="f-email" name="email" type="email" placeholder="Email" aria-label="Email" required autocomplete="username"><button class="go" aria-label="Continue">${arrow}</button><button type="button" class="text" id="change" hidden>Change</button></div>
    <div id="more"></div><p class="notice" id="authNote" role="alert"></p></form>`;
  const form = box.querySelector("#authForm"), email = box.querySelector("#f-email"), more = box.querySelector("#more"), hello = box.querySelector("#hello");
  const say = (t) => { box.querySelector("#authNote").textContent = t; };
  let step = "email"; // then "password" for someone we know, "reset" if they forgot it, or "join" for someone new
  hello.textContent = title;

  function show(next, person) {
    step = next; say("");
    const start = step === "email", joining = step === "join", resetting = step === "reset", fresh = joining || resetting;
    hello.textContent = start ? title : joining ? "Create your account" : resetting ? "Set a new password" : `Welcome back, ${person.name.split(" ")[0]}`;
    box.querySelector("#lead").textContent = start ? lead : joining ? "You're new here. Add your name and a password." : resetting ? "Choose a new password for this account." : "Enter your password to continue.";
    email.readOnly = !start;
    form.querySelector(".go").hidden = !start;
    form.querySelector("#change").hidden = start;
    more.innerHTML = start ? "" : `<div class="open"><div>
      ${joining ? `<div class="line"><input name="name" placeholder="Full name" aria-label="Full name" required maxlength="80" pattern=".*\\S.*" title="Enter your name" autocomplete="name"></div>` : ""}
      <div class="line"><input id="f-pass" name="password" type="password" required ${fresh ? 'placeholder="' + (resetting ? "New password" : "Password") + ', 8+ characters" aria-label="' + (resetting ? "New password" : "Password") + ', at least 8 characters" minlength="8" autocomplete="new-password"' : 'placeholder="Password" aria-label="Password" autocomplete="current-password"'}><button type="button" class="text" id="peek" aria-label="Show password">Show</button></div>
      <button type="submit" class="button wide">${joining ? "Create account" : resetting ? "Save and sign in" : "Sign in"}</button>${step === "password" ? '<button type="button" class="text forgot" id="forgot">Forgot password?</button>' : ""}</div></div>`;
    (start ? email : more.querySelector("input")).focus();
  }
  form.querySelector("#change").onclick = () => show("email");
  more.onclick = (e) => {
    if (e.target.closest("#forgot")) return show("reset");
    const b = e.target.closest("#peek"); if (!b) return;
    const field = more.querySelector("#f-pass"), hidden = field.type === "password";
    field.type = hidden ? "text" : "password";
    b.textContent = hidden ? "Hide" : "Show";
    b.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
    field.focus();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form)), address = f.email.trim().toLowerCase();
    const known = accounts().find((a) => a.email === address);
    if (step === "email") return show(known ? "password" : "join", known);
    if (step !== "password" && f.password.length < 8) return say("Use a password with at least 8 characters.");
    const button = more.querySelector("[type=submit]");
    say(""); button.disabled = true;
    try {
      if (step === "join") {
        if (known) return show("password", known);
        const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
        store.set("accounts", [...accounts(), { name: f.name.trim(), email: address, salt, pass: await scramble(f.password, salt) }]);
      } else if (step === "reset") {
        // DEMO ONLY: a real login service must email a reset link first, to prove the account is theirs.
        if (!known) return show("join");
        const salt = hex(crypto.getRandomValues(new Uint8Array(16))), pass = await scramble(f.password, salt);
        store.set("accounts", accounts().map((a) => (a.email === address ? { ...a, salt, pass } : a)));
      } else if (!known || known.pass !== (await scramble(f.password, known.salt))) return say("That password isn't right. Try again.");
      store.set("session", address);
    } catch { return say("Your browser blocked this. Turn off private browsing, or open the site over https, and try again."); }
    finally { button.disabled = false; }
    done();
  };
}

function logOut() { localStorage.removeItem("session"); dispatchEvent(new Event("userchange")); }

(() => {
  const icon = $(".user"), panel = document.createElement("dialog");
  panel.id = "me";
  panel.setAttribute("aria-labelledby", "hello");
  document.body.append(panel);
  icon.setAttribute("role", "button");
  icon.setAttribute("aria-haspopup", "dialog");

  // On a computer the panel hangs under the icon. On a phone the styles pin it to the bottom.
  function place() {
    const r = icon.getBoundingClientRect(), wide = document.documentElement.clientWidth;
    panel.style.setProperty("--top", r.bottom + 6 + "px");
    panel.style.setProperty("--right", Math.max(16, wide - r.right - 60) + "px");
  }
  function draw() {
    const me = user(), close = `<button class="shut" data-close aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    panel.innerHTML = `<div class="sheet"></div>`;
    const sheet = panel.firstChild;
    if (me) {
      sheet.innerHTML = `<h2 id="hello">Hi, ${esc(me.name.split(" ")[0])}</h2><p>Signed in as ${esc(me.email)}</p><button class="button wide" id="logout">Log out</button>`;
      sheet.querySelector("#logout").onclick = () => { panel.close(); logOut(); };
    } else signInForm(sheet, "Sign in or create account", '<h2 id="hello"></h2>', () => { panel.close(); dispatchEvent(new Event("userchange")); });
    sheet.insertAdjacentHTML("beforeend", close);
  }
  function open() {
    draw(); place(); panel.showModal();
    // Phones wait for a tap, so the keyboard doesn't jump up and hide the panel.
    if (matchMedia("(hover:hover)").matches) panel.querySelector("#f-email")?.focus(); else panel.querySelector(".shut").focus();
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".user,[data-signin]") || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const onPage = document.querySelector("main #f-email"); // login.html already shows the form
    onPage ? onPage.focus() : open();
  });
  addEventListener("resize", () => { if (panel.open) place(); });
  addEventListener("userchange", () => {
    const me = user();
    icon.querySelector("i")?.remove();
    if (me) icon.insertAdjacentHTML("beforeend", "<i></i>");
    icon.href = me ? "account.html" : "login.html";
    icon.setAttribute("aria-label", me ? `Your account, signed in as ${me.name}` : "Sign in or create an account");
  });
})();
