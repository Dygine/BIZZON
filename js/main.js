(function () {
  "use strict";
  var B = window.BIZZON, H = B.shirts.length, S = B.shirts.concat(B.more || []), root = document.documentElement;
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var tall = matchMedia("(max-width:820px),(max-aspect-ratio:1/1)");
  var held = calm, frames = [], vw = innerWidth, vh = innerHeight;
  addEventListener("resize", function () { vw = innerWidth; vh = innerHeight; });   // must stay first: the parts below measure with it
  function quick(ms) { return tall.matches ? Math.round(ms * .4) : ms; }   // phones: every slide is 2.5 times faster
  function warm(sec) {   // photos at the side are loaded early, so a fast swipe never shows an empty card
    var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); $$("img", sec).forEach(function (i) { i.loading = "eager"; }); }, { rootMargin: "150% 0px" });
    o.observe(sec);
  }
  var SWIFT = "cubic-bezier(.77,0,.18,1)", LAND = "cubic-bezier(.16,1,.3,1)";

  function make(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function alt(s) { return "Young man in a " + s.say + " formal shirt"; }
  function paint(el, s) { el.style.setProperty("--bg", s.bg); el.style.setProperty("--ink", s.ink); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- hero slider ---------- */
  var hero = $(".hero"), heroNow = 0;
  if (hero) (function () {
    var stage = $(".stage", hero), strips = $(".strips", hero);
    var now = $(".now", hero), placket = $(".placket", hero), hold = $("[data-hold]", hero);
    var i = 0, busy = false, next = null, timer = 0, inView = true, resting = false;

    for (var k = 0; k < 8; k++) strips.appendChild(document.createElement("i"));
    var bars = $$("i", strips);
    var slides = B.shirts.map(function (s, n) {
      var el = make('<div class="slide" role="group" aria-roledescription="slide" aria-label="' + (n + 1) + " of " + H + '" style="--w:' + s.word + (s.at ? ";--at:" + s.at : "") + '"' + (n ? " hidden" : "") + '><div class="word big" aria-hidden="true"><span>BIZ</span><span>ZON</span></div><div class="fig"><img width="1700" height="1600" draggable="false" alt="' + alt(s) + '"></div></div>');
      stage.appendChild(el);
      var b = make('<button type="button" aria-label="' + s.name + '" style="--c:' + s.shirt + '"><span class="knob"></span></button>');
      b.addEventListener("click", function () { go(n, n > i ? 1 : -1); });
      placket.appendChild(b);
      return { el: el, word: $(".word", el), fig: $(".fig", el), img: $("img", el), knob: b };
    });
    function load(n) {
      var s = slides[(n + H) % H], id = S[(n + H) % H].id;
      if (!s.img.src) s.img.src = "images/shirts/" + id + ".webp";
      return s.img;
    }
    function label() {
      var s = S[i];
      now.innerHTML = "<b class='big'>" + s.name + "</b>" + (s.price ? "<span>" + s.price + "</span>" : "");
      if (!calm) now.firstChild.animate([{ transform: "translateX(40%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: quick(900), delay: quick(420), easing: LAND, fill: "backwards" });
      slides.forEach(function (o, n) { if (n === i) o.knob.setAttribute("aria-current", "true"); else o.knob.removeAttribute("aria-current"); });
      heroNow = i;
    }
    function go(n, dir, from) {
      n = (n + H) % H;
      if (n === i) return;
      if (busy) { next = [n, dir]; return; }
      busy = true;
      var img = load(n), start = function () {
        var a = slides[i], b = slides[n], s = S[n], dx = from || 0;
        i = n; label(); paint(hero, s); paintBar();
        b.el.hidden = false;
        var done = function () {
          a.el.hidden = true; hero.style.background = s.bg;
          $$("*", stage).concat(bars).forEach(function (e) { e.getAnimations().forEach(function (q) { q.cancel(); }); });
          a.word.style.transform = a.fig.style.transform = "";
          busy = false; load(n + 1); load(n - 1); if (tall.matches) load(n + 2); wait();
          if (next) { var q = next; next = null; go(q[0], q[1]); }
        };
        if (calm) { done(); return; }
        var C = "translateX(-50%) ";
        bars.forEach(function (e, k) {
          e.style.background = s.bg;
          e.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: quick(620), delay: quick((dir > 0 ? 7 - k : k) * 42), easing: SWIFT, fill: "both" });
        });
        a.word.animate([{ transform: "translateX(" + dx * .6 + "px)" }, { transform: "translateX(" + -dir * 108 + "vw)" }], { duration: quick(780), easing: SWIFT, fill: "both" });
        a.fig.animate([{ transform: C + "translateX(" + dx + "px)" }, { transform: C + "translateX(" + -dir * 96 + "vw) rotate(" + -dir * 7 + "deg)" }], { duration: quick(700), easing: SWIFT, fill: "both" });
        b.word.animate([{ transform: "translateX(" + dir * 108 + "vw)" }, { transform: "none" }], { duration: quick(1050), delay: quick(210), easing: LAND, fill: "both" });
        b.fig.animate([{ transform: C + "translateX(" + dir * 96 + "vw) rotate(" + dir * 8 + "deg)" }, { transform: C }], { duration: quick(1150), delay: quick(300), easing: LAND, fill: "both" }).onfinish = done;
      };
      if (img.complete && img.naturalWidth) start();
      else (img.decode ? img.decode() : Promise.resolve()).then(start, start);
    }
    function wait() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!held && inView && !resting && !document.hidden && !busy) go(i + 1, 1); else wait();
      }, tall.matches ? 2200 : 4600);
    }

    // drag or swipe
    var x0 = 0, dx = 0, down = false, blind = false;
    stage.addEventListener("pointerdown", function (e) { if ((busy && !tall.matches) || e.button) return; down = true; blind = busy; x0 = e.clientX; dx = 0; stage.classList.add("held"); });
    addEventListener("pointermove", function (e) {
      if (!down) return;
      dx = e.clientX - x0;
      if (blind) return;
      var o = slides[i];
      o.fig.style.transform = "translateX(-50%) translateX(" + dx + "px) rotate(" + dx * .012 + "deg)"; o.word.style.transform = "translateX(" + dx * .6 + "px)";
    });
    function drop(e) {
      if (!down) return;
      down = false; stage.classList.remove("held");
      var o = slides[i], far = Math.abs(dx) > (tall.matches ? 28 : 60) && e.type !== "pointercancel";
      if (blind) { if (far) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); return; }
      if (far) { go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, dx); return; }
      if (Math.abs(dx) > 1 && !calm) {
        o.fig.animate([{ transform: o.fig.style.transform }, { transform: "translateX(-50%)" }], { duration: 500, easing: LAND });
        o.word.animate([{ transform: o.word.style.transform }, { transform: "none" }], { duration: 500, easing: LAND });
      }
      o.fig.style.transform = o.word.style.transform = "";
    }
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

    $$("[data-go]", hero).forEach(function (b) { b.addEventListener("click", function () { var d = +b.dataset.go; go((busy && next ? next[0] : i) + d, d); }); });
    addEventListener("keydown", function (e) {
      if (!inView || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") go(i + 1, 1); else if (e.key === "ArrowLeft") go(i - 1, -1);
    });
    function showHold() {
      hold.setAttribute("aria-label", held ? "Start moving" : "Pause moving"); hold.setAttribute("aria-pressed", held);
      $("path", hold).setAttribute("d", held ? "M8 5l11 7-11 7z" : "M9 6v12M15 6v12");
    }
    hold.addEventListener("click", function () { held = !held; showHold(); wait(); });
    [$(".say", hero), placket].forEach(function (e) {
      e.addEventListener("pointerenter", function (v) { resting = v.pointerType === "mouse"; }); e.addEventListener("pointerleave", function () { resting = false; });
    });
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: .35 }).observe(hero);
    $("[data-order-now]", hero).addEventListener("click", function () { choose(i); });

    paint(hero, S[0]); load(0); label(); showHold();
    var first = slides[0];
    function ready() { load(1); load(-1); if (tall.matches) load(2); wait(); }
    if (!calm) {
      var late = 80;
      first.word.animate([{ transform: "translateX(108vw)" }, { transform: "none" }], { duration: 1300, delay: late, easing: LAND, fill: "backwards" });
      first.fig.animate([{ transform: "translateX(-50%) translateY(105%)" }, { transform: "translateX(-50%)" }], { duration: 1200, delay: late + 150, easing: LAND, fill: "backwards" }).onfinish = ready;
    } else ready();
  })();

  /* ---------- wall of shirts ---------- */
  var wall = $(".wall");
  if (wall) (function () {
    var run = $(".run", wall), far = 0, last = 0, lag = 0;
    S.slice(H).forEach(function (s, n) {
      n += H;
      var el = make('<article class="roll"><div class="tagline"><h3 class="big">' + s.name + (s.price ? "<small>" + s.price + "</small>" : "") + '</h3></div><div class="fig"><img src="images/shirts/' + s.id + '-s.webp" width="956" height="900" loading="lazy" decoding="async" alt="' + alt(s) + '"></div><button type="button" class="btn pick" aria-label="Choose ' + s.name + '">Choose</button></article>');
      paint(el, s); el.dataset.ink = s.ink;
      $(".pick", el).addEventListener("click", function () { choose(n); $("#order").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
      // keyboard users: bring the focused shirt into view
      $(".pick", el).addEventListener("focus", function () {
        if (tall.matches || !this.matches(":focus-visible")) return;
        run.parentNode.scrollLeft = 0;
        scrollTo({ top: wall.offsetTop + clamp(el.offsetLeft - vw * .3, 0, far), behavior: "auto" });
      });
      run.appendChild(el);
    });
    function size() { if (tall.matches) { wall.style.height = ""; far = 0; return; } far = run.scrollWidth - vw; wall.style.height = far + vh + "px"; }
    size(); addEventListener("resize", function () { size(); run.style.removeProperty("--lag"); }); warm(wall);
    frames.push(function (y) {
      var x;
      if (tall.matches) x = run.scrollLeft;
      else { x = clamp(y - wall.offsetTop, 0, far); run.style.transform = "translate3d(" + -x + "px,0,0)"; }
      var v = clamp((x - last) * 1.1, -46, 46); last = x;
      lag += (v - lag) * .14;
      if (!calm && !tall.matches) run.style.setProperty("--lag", (Math.abs(lag) < .05 ? 0 : lag).toFixed(2) + "px");
    });
  })();

  /* ---------- close-up ---------- */
  var closer = $(".closer");
  if (closer) (function () {
    var img = $(".cloth", closer), dark = $(".dark", closer), copy = $(".copy", closer), W = 2040, H = 1300, X = 1470, Y = 598;
    function size() {
      var small = tall.matches, k = Math.max(vw / W, vh / H) * (small ? 1 : 1.02), w = W * k, h = H * k;
      if (small) { k = Math.max(vh / H, vw / 900); w = W * k; h = H * k; }
      var px = small ? vw * .5 : vw * .73, py = small ? vh * .56 : vh * .45;
      img.style.width = w + "px"; img.style.height = h + "px";
      img.style.left = clamp(px - 1508 * k, vw - w, 0) + "px"; img.style.top = clamp(py - 682 * k, vh - h, 0) + "px";
      img.style.transformOrigin = X / W * 100 + "% " + Y / H * 100 + "%";
    }
    size(); addEventListener("resize", size);
    if (calm) return;
    frames.push(function (y) {
      var p = clamp((y - closer.offsetTop) / (closer.offsetHeight - vh), 0, 1), q = clamp((p - .12) / .78, 0, 1);
      img.style.transform = "scale(" + Math.pow(42, q * q * (1.6 - .6 * q)).toFixed(4) + ")";
      dark.style.opacity = clamp((q - .8) / .18, 0, 1); closer.dataset.ink = q > .86 ? "#f7f3ea" : "#16130f";
      copy.style.transform = "translate3d(" + -q * 60 + "vw,0,0)"; copy.style.opacity = clamp(1 - q * 2.4, 0, 1);
    });
  })();

  /* ---------- full looks: the panel in front opens wide ---------- */
  var wear = $(".wear");
  if (wear) (function () {
    var box = $(".panes", wear), over = -1, w = [];
    B.places.forEach(function (p, n) {
      var at = 0; S.forEach(function (s, k) { if (s.id === p.shirt) at = k; });
      var el = make('<article class="pane"><img src="images/looks/' + p.photo + '.webp" width="1200" height="1800" loading="lazy" decoding="async" style="object-position:' + p.at + '" alt="Young man dressed for ' + p.name.toLowerCase() + " in a " + S[at].say + ' shirt"><div class="cap"><h3 class="big">' + p.name + '</h3><p>' + S[at].name + '</p><button type="button" class="btn">Choose</button></div></article>');
      var b = $(".btn", el); b.setAttribute("aria-label", "Choose " + S[at].name); paint(b, { bg: "#14110a", ink: "#f7f3ea" });
      b.addEventListener("click", function () { choose(at); $("#order").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
      el.addEventListener("mouseenter", function () { over = n; }); el.addEventListener("mouseleave", function () { over = -1; });
      b.addEventListener("focus", function () { if (b.matches(":focus-visible")) over = n; }); b.addEventListener("blur", function () { over = -1; });
      box.appendChild(el); w.push(n ? 0 : 1);
    });
    var panes = $$(".pane", box); warm(wear);
    addEventListener("scroll", function () { if (!wear.contains(document.activeElement)) over = -1; }, { passive: true });
    frames.push(function (y) {
      if (tall.matches || y + vh < wear.offsetTop || y > wear.offsetTop + wear.offsetHeight) return;
      var pos = clamp((y - wear.offsetTop) / Math.max(1, wear.offsetHeight - vh), 0, 1) * (panes.length - 1);
      panes.forEach(function (el, n) {
        var want = over < 0 ? clamp(1 - Math.abs(pos - n), 0, 1) : +(over === n);
        w[n] += (want - w[n]) * (calm ? 1 : .1);
        el.style.flexGrow = (1 + 1.25 * w[n]).toFixed(4); el.style.setProperty("--o", clamp(w[n] * 1.6 - .5, 0, 1).toFixed(3));
      });
    });
  })();

  /* ---------- two sliding rows of photos ---------- */
  if ($(".crew")) warm($(".crew"));
  $$(".belt").forEach(function (belt, r) {
    var way = +belt.dataset.way, t = 0, ly = scrollY, on = false, far = 0, at = 0;
    B.rows[r].forEach(function (n) { belt.appendChild(make('<div class="shot"><img src="images/looks/' + n + '.webp" width="1200" height="1800" loading="lazy" decoding="async" alt="Young man in a BIZZON shirt"></div>')); });
    function size() { far = Math.max(0, belt.offsetWidth - vw); }
    size(); addEventListener("resize", size);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(belt);
    // slides to the end and gently back, so nobody is shown twice
    frames.push(function (y) {
      var v = y - ly, now = performance.now(), beat = Math.min(now - at, 50) / 16.7; ly = y; at = now;
      if (!on || !far) return;
      t += (held ? 0 : tall.matches ? 2.2 : .6) * beat + (calm ? 0 : Math.abs(v) * .3);
      var p = (1 - Math.cos(Math.PI * t / far)) / 2;
      belt.style.transform = "translate3d(" + -far * (way < 0 ? p : 1 - p) + "px,0,0)";
    });
  });

  /* ---------- order ---------- */
  var order = $(".order"), pick = { n: 0, size: B.sizes[2] || B.sizes[0], qty: 1 }, choose = function () {}, kick = 0;
  if (order) (function () {
    var img = $(".show .fig img"), sets = { shirt: $('[data-set="shirt"]'), size: $('[data-set="size"]') }, note = $(".note"), out = $("output", order), shown = false;
    S.forEach(function (s, n) {
      var l = make('<label title="' + s.name + '" style="--c:' + s.shirt + '"><input type="radio" name="shirt" value="' + n + '"' + (n ? "" : " checked") + '><span class="knob"></span><span class="sr">' + s.name + "</span></label>");
      $("input", l).addEventListener("change", function () { choose(n); }); sets.shirt.appendChild(l);
    });
    B.sizes.forEach(function (z) {
      var l = make('<label><input type="radio" name="size" value="' + z + '"' + (z === pick.size ? " checked" : "") + '><span class="size">' + z + "</span></label>");
      $("input", l).addEventListener("change", function () { pick.size = z; write(); kick = 2.2; }); sets.size.appendChild(l);
    });
    function write() {
      $$('[data-t="name"]', order).forEach(function (e) { e.textContent = S[pick.n].name; });
      $('[data-t="price"]', order).textContent = S[pick.n].price ? " " + S[pick.n].price : "";
      $('[data-t="size"]', order).textContent = pick.size; out.textContent = pick.qty; note.textContent = "";
    }
    choose = function (n) {
      var s = S[n], same = n === pick.n && shown, dir = n > pick.n ? 1 : -1;
      pick.n = n; shown = true; $$("input", sets.shirt)[n].checked = true;
      paint(order, s); order.dataset.ink = s.ink; paintBar(); write(); kick = 3.4 * dir;
      if (same) return;
      img.src = "images/shirts/" + s.id + ".webp"; img.alt = alt(s);
      if (!calm) (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
        img.animate([{ transform: "translateX(" + dir * 60 + "%) rotate(" + dir * 5 + "deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 850, easing: LAND });
      });
    };
    $$("[data-q]", order).forEach(function (b) { b.addEventListener("click", function () { pick.qty = clamp(pick.qty + +b.dataset.q, 1, 99); write(); kick = 1.4 * +b.dataset.q; }); });
    $("form", order).addEventListener("submit", function (e) {
      e.preventDefault();
      var s = S[pick.n], num = String(B.whatsapp).replace(/\D/g, "");
      var msg = "Hi BIZZON, I want to order this shirt.\nColour: " + s.name + "\nSize: " + pick.size + "\nQuantity: " + pick.qty + (s.price ? "\nPrice: " + s.price : "");
      if (num) { open("https://wa.me/" + num + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); note.textContent = "WhatsApp is opening with your order."; }
      else note.textContent = "Orders open soon. Your pick: " + s.name + ", size " + pick.size + ", " + pick.qty + (pick.qty > 1 ? " shirts." : " shirt.");
    });

    // the tag swings like a real one
    var tag = $(".tag", order), a = 5, v = 0, grab = null;
    tag.addEventListener("pointerdown", function (e) { grab = { x: e.clientX, a: a }; tag.setPointerCapture(e.pointerId); });
    tag.addEventListener("pointermove", function (e) { if (grab) { a = clamp(grab.a - (e.clientX - grab.x) * .22, -38, 38); v = 0; } });
    ["pointerup", "pointercancel"].forEach(function (t) { tag.addEventListener(t, function () { grab = null; }); });
    var ly = scrollY;
    frames.push(function (y) {
      if (calm) return;
      v += clamp((y - ly) * .012, -.6, .6); ly = y;
      if (kick) { v += kick; kick = 0; }
      if (!grab) { v += -a * .014; v *= .972; a += v; }
      tag.style.transform = "rotate(" + a.toFixed(3) + "deg)";
    });

    // the photo is loaded only when the section is near
    var near = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { near.disconnect(); if (!shown) choose(0); } }, { rootMargin: "120% 0px" });
    near.observe(order); paint(order, S[0]); order.dataset.ink = S[0].ink; write();
  })();

  /* ---------- making page ---------- */
  var topImg = $(".top img");
  if (topImg && !calm) frames.push(function (y) { if (y < vh) topImg.style.transform = "translate3d(0," + y * .22 + "px,0) scale(" + (1 + y / vh * .12) + ")"; });
  if (!calm) $$(".step").forEach(function (st, n, all) {
    var im = $("img.full", st), nx = all[n + 1]; if (!im) return;
    frames.push(function () {
      var t = nx ? clamp(1 - nx.getBoundingClientRect().top / vh, 0, 1) : 0;
      im.style.transform = "scale(" + (1 + t * .16) + ")";
    });
  });

  /* ---------- shared ---------- */
  // every item of the top bar takes the text colour of what is behind it
  var tops = $$(".bar .home, .bar nav a"), inks = null;
  function paintBar() {
    if (!inks) return;
    var over = hero && hero.getBoundingClientRect().bottom > 34;
    var under = over ? [] : inks.map(function (e) { return { e: e, r: e.getBoundingClientRect() }; }).filter(function (o) { return o.r.top <= 34 && o.r.bottom > 34; });
    tops.forEach(function (t) {
      var b = t.getBoundingClientRect(), x = b.left + b.width / 2, c = over ? S[heroNow].ink : "";
      under.forEach(function (o) { if (o.r.left <= x && o.r.right > x) c = o.e.dataset.ink; });
      if (c && t.dataset.c !== c) { t.dataset.c = c; t.style.color = c; }
    });
  }
  inks = $$("[data-ink]");
  if (B.instagram) { var ig = $('[data-link="instagram"]'); ig.hidden = false; $("a", ig).href = "https://instagram.com/" + encodeURIComponent(B.instagram.replace("@", "")); }
  if (B.email) { var em = $('[data-link="email"]'); em.hidden = false; $("a", em).href = "mailto:" + B.email; }
  $("[data-year]").textContent = new Date().getFullYear();

  // the top bar steps away while reading down and comes back on the way up
  var barEl = $(".bar"), by = scrollY, away = 0;
  frames.push(function (y) {
    var d = y - by; by = y;
    away = d > 0 ? Math.min(away + d, 60) : d < 0 ? Math.max(away + d * 3, 0) : away;
    if (y < vh * .5) away = 0;
    barEl.classList.toggle("off", away >= 60 && !barEl.contains(document.activeElement));
  });

  // links like index.html#order must wait until the page has its full height
  if (location.hash.length > 1) addEventListener("load", function () {
    var to = document.getElementById(location.hash.slice(1));
    if (to) { root.style.scrollBehavior = "auto"; to.scrollIntoView(); root.style.scrollBehavior = ""; }
  });

  var count = 0;
  (function tick() {
    // phone turned or window changed without telling us: measure again
    if (innerWidth !== vw || innerHeight !== vh) dispatchEvent(new Event("resize"));
    var y = scrollY;
    for (var n = 0; n < frames.length; n++) frames[n](y);
    if (count++ % 5 === 0) paintBar();
    requestAnimationFrame(tick);
  })();
})();
