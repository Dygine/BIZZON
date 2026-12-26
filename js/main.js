(function () {
  "use strict";
  var B = window.BIZZON, H = B.shirts.length, S = B.shirts.concat(B.more || []), root = document.documentElement;
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var tall = matchMedia("(max-width:820px),(max-aspect-ratio:1/1)");
  var held = calm, frames = [], vw = innerWidth, vh = innerHeight;
  addEventListener("resize", function () { vw = innerWidth; vh = innerHeight; });   // must stay first: the parts below measure with it
  var SWIFT = "cubic-bezier(.77,0,.18,1)", LAND = "cubic-bezier(.16,1,.3,1)";

  function make(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function alt(s) { return "Young man in a " + s.say + " formal shirt"; }
  function paint(el, s) { el.style.setProperty("--bg", s.bg); el.style.setProperty("--ink", s.ink); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- phones: scrolling up moves the photos from right to left ----------
     A section stays on the screen while the page scrolls. Each photo gets the same
     length of scroll, rests in the middle for a moment, then the next one comes in. */
  var rails = [], REST = .18;
  function rail(sec, pin, n) {
    var r = { sec: sec, n: n, step: 0,
      size: function () { r.step = Math.round(pin.offsetHeight * .45); sec.style.height = pin.offsetHeight + (n - 1) * r.step + "px"; },
      at: function (y) {
        var k = clamp((y - sec.offsetTop) / r.step, 0, n - 1), b = Math.min(Math.floor(k), n - 2), f = clamp((k - b - REST) / (1 - 2 * REST), 0, 1);
        return b + f * f * (3 - 2 * f);
      },
      go: function (k, jump) { scrollTo({ top: sec.offsetTop + clamp(k, 0, n - 1) * r.step, behavior: jump || calm ? "auto" : "smooth" }); }
    };
    rails.push(r); return r;
  }
  function between(list, p) { var b = Math.min(Math.floor(p), list.length - 2); return list[b] + (list[b + 1] - list[b]) * (p - b); }
  function middle(els, far) { return els.map(function (e) { return clamp(e.offsetLeft - (vw - e.offsetWidth) / 2, 0, far); }); }
  function warm(sec) {   // photos waiting at the side must be ready before they slide in
    var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); $$("img", sec).forEach(function (i) { i.loading = "eager"; }); }, { rootMargin: "150% 0px" });
    o.observe(sec);
  }
  (function () {   // finger lifted between two photos: finish the move in the same direction
    var timer = 0, touch = false, ly = scrollY, dir = 1;
    function later() { clearTimeout(timer); timer = setTimeout(settle, 170); }
    function settle() {
      if (touch || calm || !tall.matches) return;
      rails.forEach(function (r) {
        var k = (scrollY - r.sec.offsetTop) / r.step, b = Math.floor(k), f = k - b;
        if (k <= 0 || k >= r.n - 1 || f <= REST || f >= 1 - REST) return;
        r.go(dir > 0 ? (f > .3 ? b + 1 : b) : (f < .7 ? b : b + 1));
      });
    }
    addEventListener("scroll", function () { var y = scrollY; if (y !== ly) dir = y > ly ? 1 : -1; ly = y; later(); }, { passive: true });
    addEventListener("touchstart", function () { touch = true; clearTimeout(timer); }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (t) { addEventListener(t, function (e) { touch = e.touches.length > 0; later(); }, { passive: true }); });
  })();

  /* ---------- hero slider ---------- */
  var hero = $(".hero"), reel = $(".reel"), heroNow = 0, heroInk = function () { return S[heroNow].ink; };
  if (hero) (function () {
    var stage = $(".stage", hero), strips = $(".strips", hero);
    var now = $(".now", hero), placket = $(".placket", hero), hold = $("[data-hold]", hero);
    var i = 0, busy = false, next = null, timer = 0, inView = true, resting = false;
    var film = rail(reel, hero, H), filming = false, spot = 0, nth = $(".nth", hero);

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
      if (!calm) now.firstChild.animate([{ transform: "translateX(40%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: filming ? 450 : 900, delay: filming ? 0 : 420, easing: LAND, fill: "backwards" });
      slides.forEach(function (o, n) { if (n === i) o.knob.setAttribute("aria-current", "true"); else o.knob.removeAttribute("aria-current"); });
      heroNow = i; nth.textContent = i + 1 + "/" + H;
    }
    function go(n, dir, from) {
      n = (n + H) % H;
      if (tall.matches) { film.go(n); return; }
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
          busy = false; load(n + 1); load(n - 1); wait();
          if (next) { var q = next; next = null; go(q[0], q[1]); }
        };
        if (calm) { done(); return; }
        var C = "translateX(-50%) ";
        bars.forEach(function (e, k) {
          e.style.background = s.bg;
          e.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 620, delay: (dir > 0 ? 7 - k : k) * 42, easing: SWIFT, fill: "both" });
        });
        a.word.animate([{ transform: "translateX(" + dx * .6 + "px)" }, { transform: "translateX(" + -dir * 108 + "vw)" }], { duration: 780, easing: SWIFT, fill: "both" });
        a.fig.animate([{ transform: C + "translateX(" + dx + "px)" }, { transform: C + "translateX(" + -dir * 96 + "vw) rotate(" + -dir * 7 + "deg)" }], { duration: 700, easing: SWIFT, fill: "both" });
        b.word.animate([{ transform: "translateX(" + dir * 108 + "vw)" }, { transform: "none" }], { duration: 1050, delay: 210, easing: LAND, fill: "both" });
        b.fig.animate([{ transform: C + "translateX(" + dir * 96 + "vw) rotate(" + dir * 8 + "deg)" }, { transform: C }], { duration: 1150, delay: 300, easing: LAND, fill: "both" }).onfinish = done;
      };
      if (img.complete && img.naturalWidth) start();
      else (img.decode ? img.decode() : Promise.resolve()).then(start, start);
    }
    function wait() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!held && !tall.matches && inView && !resting && !document.hidden && !busy) go(i + 1, 1); else wait();
      }, 4600);
    }

    // drag or swipe
    var x0 = 0, y0 = 0, dx = 0, down = false;
    stage.addEventListener("pointerdown", function (e) { if (busy || e.button) return; down = true; x0 = e.clientX; y0 = e.clientY; dx = 0; stage.classList.add("held"); });
    addEventListener("pointermove", function (e) {
      if (!down) return;
      dx = e.clientX - x0;
      if (tall.matches) return;
      var o = slides[i];
      o.fig.style.transform = "translateX(-50%) translateX(" + dx + "px) rotate(" + dx * .012 + "deg)"; o.word.style.transform = "translateX(" + dx * .6 + "px)";
    });
    function drop(e) {
      if (!down) return;
      down = false; stage.classList.remove("held");
      if (tall.matches) { if (Math.abs(dx) > 40 && e.type !== "pointercancel") film.go(clamp(i + (dx < 0 ? 1 : -1), 0, H - 1)); return; }
      var o = slides[i];
      if (Math.abs(dx) > 60 && e.type !== "pointercancel") { go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, dx); return; }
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
      e.addEventListener("mouseenter", function () { resting = true; }); e.addEventListener("mouseleave", function () { resting = false; });
    });
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: .35 }).observe(hero);
    $("[data-order-now]", hero).addEventListener("click", function () { choose(i); });

    // phone: the slides stand side by side like a film and the scroll pulls them along
    function setFilm() {
      var on = tall.matches;
      if (on) film.size(); else reel.style.height = "";
      if (on === filming) return;
      filming = on; busy = false; next = null; clearTimeout(timer);
      $$("*", stage).concat(bars).forEach(function (e) { e.getAnimations().forEach(function (q) { q.cancel(); }); });
      slides.forEach(function (o, n) { o.el.style.transform = o.word.style.transform = o.fig.style.transform = ""; o.el.style.background = on ? S[n].bg : ""; o.el.hidden = n !== i; });
      hero.style.background = ""; paint(hero, S[i]); reel.style.background = on ? S[i].bg : "";
      if (!on) wait();
    }
    frames.push(function (y) {
      if (!filming || y > reel.offsetTop + reel.offsetHeight) return;
      var p = film.at(y), n = Math.round(p);
      if (n !== i) { i = n; label(); paint(hero, S[i]); reel.style.background = S[i].bg; }
      if (p === spot && !slides[i].el.hidden) return;
      spot = p;
      slides.forEach(function (o, k) {
        var d = k - p, off = Math.abs(d) >= 1;
        if (Math.abs(d) < 3) load(k);
        if (o.el.hidden !== off) o.el.hidden = off;
        if (off) return;
        o.el.style.transform = "translate3d(" + (d * 100).toFixed(3) + "%,0,0)";
        o.word.style.transform = "translate3d(" + (d * -34).toFixed(3) + "vw,0,0)";
        o.fig.style.transform = "translateX(-50%) translate3d(" + (d * 12).toFixed(3) + "vw,0,0)" + (calm ? "" : " rotate(" + (d * 5).toFixed(3) + "deg)");
      });
    });
    heroInk = function (x) { return S[filming ? clamp(Math.floor(spot + x / vw), 0, H - 1) : heroNow].ink; };
    addEventListener("resize", setFilm);

    paint(hero, S[0]); load(0); label(); showHold(); setFilm();
    var first = slides[0];
    function ready() { load(1); load(-1); wait(); }
    if (!calm) {
      var late = 80;
      first.word.animate([{ transform: "translateX(108vw)" }, { transform: "none" }], { duration: 1300, delay: late, easing: LAND, fill: "backwards" });
      first.fig.animate([{ transform: "translateX(-50%) translateY(105%)" }, { transform: "translateX(-50%)" }], { duration: 1200, delay: late + 150, easing: LAND, fill: "backwards" }).onfinish = ready;
    } else ready();
  })();

  /* ---------- wall of shirts ---------- */
  var wall = $(".wall");
  if (wall) (function () {
    var run = $(".run", wall), far = 0, last = 0, lag = 0, spots = [], way = rail(wall, $(".pin", wall), S.length - H + 1);
    S.slice(H).forEach(function (s, n) {
      n += H;
      var el = make('<article class="roll"><div class="tagline"><h3 class="big">' + s.name + (s.price ? "<small>" + s.price + "</small>" : "") + '</h3></div><div class="fig"><img src="images/shirts/' + s.id + '-s.webp" width="956" height="900" loading="lazy" decoding="async" alt="' + alt(s) + '"></div><button type="button" class="btn pick" aria-label="Choose ' + s.name + '">Choose</button></article>');
      paint(el, s); el.dataset.ink = s.ink;
      $(".pick", el).addEventListener("click", function () { choose(n); $("#order").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
      // keyboard users: bring the focused shirt into view
      $(".pick", el).addEventListener("focus", function () {
        run.parentNode.scrollLeft = 0;
        if (!this.matches(":focus-visible")) return;
        if (tall.matches) { way.go(n - H + 1, true); return; }
        scrollTo({ top: wall.offsetTop + clamp(el.offsetLeft - vw * .3, 0, far), behavior: "auto" });
      });
      run.appendChild(el);
    });
    function size() {
      far = run.scrollWidth - vw;
      if (tall.matches) { way.size(); spots = middle($$(".roll", run), far); } else wall.style.height = far + vh + "px";
    }
    size(); addEventListener("resize", size); warm(wall);
    frames.push(function (y) {
      var x = tall.matches ? between(spots, way.at(y)) : clamp(y - wall.offsetTop, 0, far);
      run.style.transform = "translate3d(" + -x + "px,0,0)";
      var v = clamp((x - last) * 1.1, -46, 46); last = x;
      lag += (v - lag) * .14;
      if (!calm) run.style.setProperty("--lag", (Math.abs(lag) < .05 ? 0 : lag).toFixed(2) + "px");
    });
  })();

  /* ---------- close-up ---------- */
  var closer = $(".closer");
  if (closer) (function () {
    var img = $(".cloth", closer), dark = $(".dark", closer), copy = $(".copy", closer), pin = $(".pin", closer), W = 2040, H = 1300, X = 1470, Y = 598;
    function size() {
      var small = tall.matches, vh = pin.offsetHeight, k = Math.max(vw / W, vh / H) * (small ? 1 : 1.02), w = W * k, h = H * k;
      if (small) { k = Math.max(vh / H, vw / 900); w = W * k; h = H * k; }
      var px = small ? vw * .5 : vw * .73, py = small ? vh * .56 : vh * .45;
      img.style.width = w + "px"; img.style.height = h + "px";
      img.style.left = clamp(px - 1508 * k, vw - w, 0) + "px"; img.style.top = clamp(py - 682 * k, vh - h, 0) + "px";
      img.style.transformOrigin = X / W * 100 + "% " + Y / H * 100 + "%";
    }
    size(); addEventListener("resize", size);
    if (calm) return;
    frames.push(function (y) {
      var p = clamp((y - closer.offsetTop) / (closer.offsetHeight - pin.offsetHeight), 0, 1), q = clamp((p - .12) / .78, 0, 1);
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
    var panes = $$(".pane", box), spots = [], way = rail(wear, $(".pin", wear), panes.length);
    panes.forEach(function (el, n) {
      $(".btn", el).addEventListener("focus", function () { box.scrollLeft = box.parentNode.scrollLeft = 0; if (tall.matches && this.matches(":focus-visible")) way.go(n, true); });
    });
    function size() {
      if (!tall.matches) { wear.style.height = box.style.transform = ""; return; }
      way.size(); panes.forEach(function (el) { el.style.flexGrow = ""; }); spots = middle(panes, box.scrollWidth - vw);
    }
    size(); addEventListener("resize", size); warm(wear);
    addEventListener("scroll", function () { if (!wear.contains(document.activeElement)) over = -1; }, { passive: true });
    frames.push(function (y) {
      if (y + vh < wear.offsetTop || y > wear.offsetTop + wear.offsetHeight) return;
      if (tall.matches) { box.style.transform = "translate3d(" + -between(spots, way.at(y)) + "px,0,0)"; return; }
      var pos = clamp((y - wear.offsetTop) / Math.max(1, wear.offsetHeight - vh), 0, 1) * (panes.length - 1);
      panes.forEach(function (el, n) {
        var want = over < 0 ? clamp(1 - Math.abs(pos - n), 0, 1) : +(over === n);
        w[n] += (want - w[n]) * (calm ? 1 : .1);
        el.style.flexGrow = (1 + 1.25 * w[n]).toFixed(4); el.style.setProperty("--o", clamp(w[n] * 1.6 - .5, 0, 1).toFixed(3));
      });
    });
  })();

  /* ---------- two sliding rows of photos ---------- */
  var crew = $(".crew"), crewPin = crew && $(".pin", crew);
  if (crew) warm(crew);
  $$(".belt").forEach(function (belt, r) {
    var way = +belt.dataset.way, t = 0, ly = scrollY, on = false, far = 0;
    B.rows[r].forEach(function (n) { belt.appendChild(make('<div class="shot"><img src="images/looks/' + n + '.webp" width="1200" height="1800" loading="lazy" decoding="async" alt="Young man in a BIZZON shirt"></div>')); });
    function size() {
      far = Math.max(0, belt.offsetWidth - vw);
      if (!r) crew.style.height = tall.matches ? crewPin.offsetHeight + Math.round(far * 1.15) + "px" : "";
    }
    size(); addEventListener("resize", size);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(belt);
    // slides to the end and gently back, so nobody is shown twice
    frames.push(function (y) {
      var v = y - ly; ly = y;
      if (!on || !far) return;
      if (tall.matches) {   // both rows go right to left with the scroll, the second one starts a little later
        var q = clamp((y - crew.offsetTop) / (crew.offsetHeight - crewPin.offsetHeight), 0, 1), from = r ? vw * .3 : 0;
        belt.style.transform = "translate3d(" + (from - (far + from) * q) + "px,0,0)"; return;
      }
      t += (held ? 0 : .6) + (calm ? 0 : Math.abs(v) * .3);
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
      var b = t.getBoundingClientRect(), x = b.left + b.width / 2, c = over ? heroInk(x) : "";
      under.forEach(function (o) { if (o.r.left <= x && o.r.right > x) c = o.e.dataset.ink; });
      if (c && t.dataset.c !== c) { t.dataset.c = c; t.style.color = c; }
    });
  }
  // phone turned or browser bar changed: the held screens report their new size, then everything is measured again
  if (window.ResizeObserver) {
    var sizes = new ResizeObserver(function () { dispatchEvent(new Event("resize")); });
    [hero, $(".wall .pin")].forEach(function (e) { if (e) sizes.observe(e); });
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
    if (y < vh * .5 || (tall.matches && reel && y < reel.offsetHeight - vh * .6)) away = 0;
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
