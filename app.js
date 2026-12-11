/* OUR WORLD — lock screen.
   ✦ Change the two logins just below. Everything else (links, kavithai, photos,
     memories) is written directly in index.html. */
const LOGINS = [
  { email: "kshivanandhini1313@gmail.com",  password: "Nandhini@1313" },
  { email: "inbakumarrajagopal@gmail.com", password: "Inba@175" },
];

  (() => {
    "use strict";
    const $ = (s) => document.querySelector(s);
    const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const when = (d) => { const x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); };
  
    /* ---------- photo viewer + clickable link cards ---------- */
    const box = $("#lightbox");
    if (box) {
      box.addEventListener("click", () => (box.hidden = true));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") box.hidden = true; });
    }
    document.addEventListener("click", (e) => {
      const img = e.target.closest(".photo img, .mem-card img");
      if (img && box) { box.querySelector("img").src = img.src; box.querySelector("img").alt = img.alt; box.hidden = false; return; }
      const card = e.target.closest(".project-card.user");
      if (card && !e.target.closest("a")) { const a = card.querySelector("a"); if (a) window.open(a.href, "_blank", "noopener"); }
    });

    /* ---------- password gate (swipe left, then enter the password) ---------- */
    const gate = el("div"); gate.id = "gate";
    gate.innerHTML = '<div class="gate-track"><section class="gate-pane gate-splash"><h1>Our World</h1><p>A universe of memories, dreams and beautiful moments.</p><div class="swipe-hint"><span class="swipe-arrow">‹</span> swipe left to enter</div><button type="button" class="btn swipe-btn">Enter</button></section><section class="gate-pane"><form class="gate-card glass"><button type="button" class="gate-back" aria-label="Back">‹ back</button><span class="badge">🔒</span><h1>Welcome back</h1><p>Only the two of us can come in.</p><input class="field" name="user" type="text" inputmode="email" placeholder="Email" required autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="Email"><input class="field" name="pw" type="password" placeholder="Password" required autocomplete="current-password" aria-label="Password"><div class="gate-err" role="alert"></div><button class="btn" type="submit">Enter</button></form></section></div>';
    document.body.append(gate);
    const gateForm = gate.querySelector("form"), gateErr = gate.querySelector(".gate-err");
    const track = gate.querySelector(".gate-track"), panes = [...gate.querySelectorAll(".gate-pane")];
    let step = 0, sx = null, dx = 0;
    const goStep = (n) => {
      step = n; dx = 0;
      panes.forEach((p, i) => { p.inert = i !== step; });
      track.style.transition = ""; track.style.transform = `translateX(${-step * 50}%)`;
      if (n === 1) setTimeout(() => gateForm.elements.user.focus({ preventScroll: true }), 700);
    };
    gate.addEventListener("pointerdown", (e) => { if (!e.target.closest("input,button")) { sx = e.clientX; dx = 0; try { gate.setPointerCapture(e.pointerId); } catch {} } });
    gate.addEventListener("pointermove", (e) => {
      if (sx === null) return;
      if (e.pointerType === "mouse" && e.buttons === 0) return endDrag();
      dx = e.clientX - sx; track.style.transition = "none"; track.style.transform = `translateX(calc(${-step * 50}% + ${dx}px))`;
    });
    const endDrag = () => { if (sx === null) return; const d = dx; sx = null; goStep(d < -60 ? 1 : d > 60 ? 0 : step); };
    gate.addEventListener("pointerup", (e) => { const d = dx; endDrag(); if (Math.abs(d) < 8 && step === 0 && e.target.closest(".gate-splash")) goStep(1); });
    gate.addEventListener("pointercancel", endDrag);
    gate.addEventListener("lostpointercapture", endDrag);
    window.addEventListener("blur", endDrag);
    gate.addEventListener("scroll", () => { gate.scrollLeft = 0; gate.scrollTop = 0; });
    gate.querySelector(".swipe-btn").addEventListener("click", () => goStep(1));
    gate.querySelector(".gate-back").addEventListener("click", () => goStep(0));
    document.addEventListener("keydown", (e) => {
      if (gate.hidden || e.target.closest("input")) return;
      if (e.key === "ArrowLeft" || e.key === "Enter") goStep(1);
      if (e.key === "ArrowRight") goStep(0);
    });
  
    const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
    const unlock = () => { gate.hidden = true; document.body.classList.remove("locked"); };
    gateForm.addEventListener("submit", (e) => {
      e.preventDefault(); gateErr.textContent = "";
      if (!LOGINS.length) { gateErr.textContent = "No logins found. Please check the top of app.js."; return; }
      const em = gateForm.elements.user.value, pw = gateForm.elements.pw.value;
      if (LOGINS.some((x) => same(x.email, em) && x.password === pw)) {
        gateForm.reset(); unlock();
      } else gateErr.textContent = "Wrong email or password.";
    });

    document.body.classList.add("locked");
    gate.append(el("small", "gate-ver", "v11"));
    goStep(0);
    try { localStorage.removeItem("ow-ok"); } catch {} // old "remember me" is switched off: the login page shows on every visit
  
    /* reveal tall sections */
    const tall = new IntersectionObserver((en) => en.forEach((x) => x.isIntersecting && x.target.classList.add("show")), { threshold: 0 });
    document.querySelectorAll(".scene").forEach((s) => tall.observe(s));
  
    /* badge + text layout for Him / Her cards */
    document.querySelectorAll(".thought-card,.memory-card").forEach((c) => {
      const b = c.querySelector("b"), s = c.querySelector("small");
      if (!b || c.querySelector(".badge")) return;
      const m = b.textContent.trim().match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
      if (m) { const bd = el("span", "badge", m[1]); b.textContent = m[2]; c.prepend(bd); }
      const t = el("div", "txt"); [b, s].forEach((x) => x && t.append(x)); c.append(t);
    });
  })();
