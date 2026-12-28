(function () {
  "use strict";

  var C = window.CONTENT;
  if (!C) return;

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var MOTION = !reduceMotion.matches;
  if (MOTION) document.documentElement.classList.add("motion");
  document.documentElement.classList.add("theme-" + (C.theme === "editorial" ? "editorial" : "maximal"));
  var FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(id) { return document.getElementById(id); }
  function fill(text) {
    return String(text == null ? "" : text)
      .replace(/\{name\}/g, C.name)
      .replace(/\{age\}/g, String(C.age));
  }
  function setText(id, text) { var node = $(id); if (node) node.textContent = fill(text); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function svg(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }
  function later(fn) { requestAnimationFrame(function () { requestAnimationFrame(fn); }); }

  /* ---------- Motion helpers ---------- */

  // Put each word in its own masked span so it can rise into place.
  function splitWords(node, text) {
    node.textContent = "";
    var i = 0;
    text.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { node.appendChild(document.createTextNode(" ")); return; }
      var outer = el("span", "word");
      var inner = el("span", "word-in", part);
      inner.style.setProperty("--i", i++);
      outer.appendChild(inner);
      node.appendChild(outer);
    });
  }

  var observer = (MOTION && "IntersectionObserver" in window)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 })
    : null;

  // type: rise | words | clip | label
  function reveal(node, type, delay) {
    node.setAttribute("data-reveal", type);
    if (delay) node.style.setProperty("--d", String(delay));
    if (observer) observer.observe(node); else node.classList.add("is-in");
  }

  // Parallax: move a node against the scroll, measured from its parent.
  var parallaxNodes = [];
  function parallax(node, speed) {
    if (!MOTION) return;
    node.setAttribute("data-speed", String(speed));
    parallaxNodes.push(node);
  }

  var progress = $("progress");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScroll);
  }
  function updateScroll() {
    ticking = false;
    var vh = window.innerHeight;
    if (MOTION) {
      parallaxNodes.forEach(function (node) {
        var r = node.parentNode.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var offset = (r.top + r.height / 2 - vh / 2) * parseFloat(node.getAttribute("data-speed"));
        node.style.setProperty("--py", offset.toFixed(1) + "px");
      });
    }
    var max = document.documentElement.scrollHeight - vh;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  // The colour pattern: a marigold-petal mandala, drawn line by line.
  function petal(r, len, w) {
    var a = -r, b = -(r + len);
    return "M0," + a +
      " C" + w + "," + (a - len * .3) + " " + w + "," + (a - len * .7) + " 0," + b +
      " C" + (-w) + "," + (a - len * .7) + " " + (-w) + "," + (a - len * .3) + " 0," + a + "Z";
  }
  function buildMandala(container) {
    if (!container) return;
    var root = svg("svg", { viewBox: "-100 -100 200 200", focusable: "false", "class": "mandala-svg" });
    var spin = svg("g", { "class": "mandala-spin" });
    var i = 0;
    [
      { n: 12, r: 14, len: 24, w: 7, turn: 0 },
      { n: 16, r: 40, len: 30, w: 9, turn: 11.25 },
      { n: 24, r: 72, len: 22, w: 6, turn: 0 }
    ].forEach(function (ring) {
      for (var k = 0; k < ring.n; k++) {
        var p = svg("path", {
          d: petal(ring.r, ring.len, ring.w), pathLength: "1", "class": "petal",
          transform: "rotate(" + (360 / ring.n * k + ring.turn) + ")"
        });
        p.style.setProperty("--i", i++);
        spin.appendChild(p);
      }
    });
    [10, 98].forEach(function (r) {
      var c = svg("circle", { r: r, pathLength: "1", "class": "petal" });
      c.style.setProperty("--i", i++);
      spin.appendChild(c);
    });
    root.appendChild(spin);
    container.appendChild(root);
  }

  // A slowly turning ring of text for the ending.
  function buildBadge(container, text) {
    if (!container) return;
    var R = 78, circumference = 2 * Math.PI * R;
    var unit = text;
    while (text.length < 36) text += unit;   // short text repeats to fill the ring
    var size = Math.min(15, circumference / (text.length * 0.58));
    var root = svg("svg", { viewBox: "0 0 200 200", focusable: "false", "class": "badge-svg" });
    var defs = svg("defs");
    defs.appendChild(svg("path", {
      id: "badge-path",
      d: "M100,100 m-" + R + ",0 a" + R + "," + R + " 0 1,1 " + (2 * R) + ",0 a" + R + "," + R + " 0 1,1 -" + (2 * R) + ",0"
    }));
    root.appendChild(defs);
    var spin = svg("g", { "class": "badge-spin" });
    var t = svg("text", { "class": "badge-text", "font-size": size.toFixed(2) });
    var tp = svg("textPath", { href: "#badge-path", textLength: (circumference - 2).toFixed(1), lengthAdjust: "spacing" });
    tp.textContent = text;
    t.appendChild(tp);
    spin.appendChild(t);
    root.appendChild(spin);
    var center = svg("text", { x: "100", y: "104", "text-anchor": "middle", "dominant-baseline": "middle", "class": "badge-center" });
    center.textContent = String(C.age);
    root.appendChild(center);
    container.appendChild(root);
  }

  /* ---------- Page setup from content.js ---------- */
  function applyColours() {
    var c = C.colours || {};
    var root = document.documentElement.style;
    ["marigold", "mulberry", "rani", "petal", "jasmine"].forEach(function (key) {
      if (c[key]) root.setProperty("--" + key, c[key]);
    });
  }
  function setThemeColour(key) {
    var meta = document.querySelector('meta[name="theme-color"]');
    var value = getComputedStyle(document.documentElement).getPropertyValue("--" + key).trim();
    if (meta && value) meta.setAttribute("content", value);
  }
  function applyMeta() {
    document.title = fill(C.page.title);
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", fill(C.page.description));
  }

  /* ---------- 1. Countdown ---------- */
  var countdownTimer = null;

  function roll(id, value) {
    var node = $(id);
    if (node.textContent === value) return;
    node.textContent = value;
    if (!MOTION) return;
    node.classList.remove("roll");
    void node.offsetWidth;
    node.classList.add("roll");
  }

  function startCountdown(target) {
    $("countdown").hidden = false;
    splitWords($("countdown-lead"), fill(C.countdown.lead));
    var date = new Intl.DateTimeFormat("en-IN", {
      day: "numeric", month: "long", timeZone: C.timeZone || "Asia/Kolkata"
    }).format(new Date(target));
    $("countdown-note").textContent = fill(C.countdown.note).replace("{date}", date);

    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        clearInterval(countdownTimer);
        $("countdown").hidden = true;
        showOpening();
        return;
      }
      var s = Math.floor(diff / 1000);
      var days = Math.floor(s / 86400);
      $("countdown").classList.toggle("is-last-day", days === 0);
      roll("cd-days", String(days));
      $("cd-days-unit").textContent = days === 1 ? C.countdown.dayOne : C.countdown.dayMany;
      roll("cd-hours", pad(Math.floor(s % 86400 / 3600)));
      roll("cd-minutes", pad(Math.floor(s % 3600 / 60)));
      roll("cd-seconds", pad(s % 60));
    }
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  /* ---------- 1 + 2. Opening and candle ---------- */
  var hero = $("hero");
  var candleBtn = $("candle-btn");
  var openBtn = $("open-btn");
  var candle = null;
  var state = "closed";
  var revealTimer = null;

  function setState(next) { state = next; hero.setAttribute("data-state", next); }

  function showOpening() {
    $("opening").hidden = false;
    splitWords($("opening-kicker"), fill(C.opening.kicker));
    var age = String(C.age);
    $("age-lead").textContent = age.slice(0, -1);
    $("age-last").textContent = age.slice(-1);
    openBtn.textContent = fill(C.opening.button);
    setText("hint-text", C.opening.hint);
    setText("hint-key", C.opening.hintKeyboard);
    splitWords($("greeting"), fill(C.opening.greeting));

    layoutAge();
    if (document.fonts && document.fonts.load) {
      document.fonts.load('400 100px "Marcellus"').then(layoutAge, layoutAge);
      document.fonts.ready.then(layoutAge);
    }
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layoutAge, 120);
    });
  }

  var measureCtx = document.createElement("canvas").getContext("2d");

  // Size the age to fill the width, then place the candle over the last digit.
  function layoutAge() {
    var ageEl = $("age");
    var family = getComputedStyle(ageEl).fontFamily;
    var opening = $("opening");
    var ostyle = getComputedStyle(opening);
    var availW = opening.clientWidth - parseFloat(ostyle.paddingLeft) - parseFloat(ostyle.paddingRight);
    var availH = window.innerHeight;
    if (window.matchMedia("(min-width: 900px)").matches) availW *= 0.62;

    measureCtx.font = "400 100px " + family;
    var m = measureCtx.measureText(String(C.age));
    var ink = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || m.width);
    var capRatio = (m.actualBoundingBoxAscent || 70) / 100;

    var byWidth = availW / ink * 100 * 0.985;
    var byHeight = availH * 0.46 / capRatio;
    var size = Math.max(64, Math.min(byWidth, byHeight));
    ageEl.style.fontSize = size.toFixed(1) + "px";
    ageEl.style.marginLeft = ((m.actualBoundingBoxLeft || 0) * size / 100).toFixed(1) + "px";

    buildCandle(size, family);
  }

  function buildCandle(F, family) {
    measureCtx.font = "400 " + F + "px " + family;
    var m = measureCtx.measureText(String(C.age).slice(-1));
    var A = m.actualBoundingBoxAscent || F * 0.7;
    var inkCenter = ((m.actualBoundingBoxRight || m.width) - (m.actualBoundingBoxLeft || 0)) / 2;
    var baseline = candleBtn.querySelector(".probe").offsetTop;

    var W = F * 0.6;
    var H = A + F * 0.62;
    var cx = W / 2;
    var bodyW = F * 0.1;
    var top = H - A;

    if (candle) candle.svg.remove();
    var root = svg("svg", {
      "class": "candle", "aria-hidden": "true", focusable: "false",
      width: W.toFixed(1), height: H.toFixed(1), viewBox: "0 0 " + W.toFixed(2) + " " + H.toFixed(2)
    });
    root.style.left = (inkCenter - W / 2).toFixed(1) + "px";
    root.style.top = (baseline - H).toFixed(1) + "px";

    // Rings that spread out from the flame when it goes out.
    var flameY = top - F * 0.12;
    [0, 1, 2].forEach(function (k) {
      var ring = svg("circle", { "class": "ripple", cx: cx, cy: flameY, r: (F * 0.9).toFixed(1) });
      ring.style.setProperty("--k", k);
      ring.style.strokeWidth = Math.max(1, F * 0.004).toFixed(2) + "px";
      root.appendChild(ring);
    });

    var y0 = top - F * 0.045;
    var smoke = svg("path", {
      "class": "smoke",
      d: "M" + cx + "," + y0 +
         " C" + (cx - F * .06) + "," + (y0 - F * .12) + " " + (cx + F * .08) + "," + (y0 - F * .22) + " " + (cx + F * .01) + "," + (y0 - F * .34) +
         " S" + (cx - F * .07) + "," + (y0 - F * .48) + " " + (cx + F * .03) + "," + (y0 - F * .56)
    });
    smoke.style.strokeWidth = Math.max(1.5, F * 0.006).toFixed(2) + "px";
    root.appendChild(smoke);

    var pad = F * 0.035;
    root.appendChild(svg("rect", {
      "class": "candle-focus", x: (cx - bodyW / 2 - pad - F * 0.03).toFixed(2), y: (top - F * 0.26).toFixed(2),
      width: (bodyW + 2 * pad + F * 0.06).toFixed(2), height: (A + F * 0.26 + pad).toFixed(2),
      rx: (F * 0.03).toFixed(2), "stroke-width": "3"
    }));
    root.appendChild(svg("rect", {
      "class": "candle-body", x: (cx - bodyW / 2).toFixed(2), y: top.toFixed(2),
      width: bodyW.toFixed(2), height: A.toFixed(2), rx: (bodyW * 0.1).toFixed(2)
    }));
    root.appendChild(svg("line", {
      "class": "candle-wick", x1: cx, y1: top, x2: cx, y2: y0,
      "stroke-width": Math.max(2, F * 0.012).toFixed(2)
    }));

    var flame = svg("g", { "class": "flame" });
    var sway = svg("g", { "class": "flame-sway" });
    sway.appendChild(svg("path", { "class": "flame-outer", d: teardrop(cx, top - F * 0.02, F * 0.2) }));
    sway.appendChild(svg("path", { "class": "flame-inner", d: teardrop(cx, top - F * 0.026, F * 0.095) }));
    flame.appendChild(sway);
    root.appendChild(flame);

    candleBtn.appendChild(root);
    var len = smoke.getTotalLength ? smoke.getTotalLength() : 400;
    smoke.style.strokeDasharray = len.toFixed(1);
    smoke.style.strokeDashoffset = len.toFixed(1);

    candle = { svg: root, smoke: smoke };
  }

  // A flame shape: point at the top, round at the bottom (b = bottom y, h = height).
  function teardrop(cx, b, h) {
    var w = h * 0.5, r = w / 2, shoulder = b - r;
    return "M" + cx + "," + (b - h) +
      " C" + (cx + w * .18) + "," + (b - h * .72) + " " + (cx + r) + "," + (b - h * .48) + " " + (cx + r) + "," + shoulder +
      " A" + r + "," + r + " 0 0 1 " + (cx - r) + "," + shoulder +
      " C" + (cx - r) + "," + (b - h * .48) + " " + (cx - w * .18) + "," + (b - h * .72) + " " + cx + "," + (b - h) + "Z";
  }

  function lightCandle() {
    if (state !== "closed") return;
    setState("lit");
    openBtn.hidden = true;
    $("hint").hidden = false;
    candleBtn.disabled = false;
    candleBtn.setAttribute("aria-label", fill(C.opening.candleLabel));
    candleBtn.focus({ preventScroll: true });
  }

  function blowOut() {
    if (state !== "lit") return;
    setState("out");
    $("hint").hidden = true;
    setThemeColour("mulberry");
    setTimeout(function () {
      var r = candle ? candle.svg.getBoundingClientRect() : null;
      if (r) burst(r.left + r.width / 2, r.top + r.height * 0.3, 90);
    }, 350);

    revealTimer = setTimeout(function () {
      candleBtn.disabled = true;
      candleBtn.removeAttribute("aria-label");
      var greeting = $("greeting");
      greeting.hidden = false;
      if (MOTION) $("petals-hint").hidden = false;
      $("after").hidden = false;
      $("footer").hidden = false;
      document.body.classList.add("is-open");
      greeting.focus({ preventScroll: true });
      onScroll();
    }, MOTION ? 1400 : 0);
  }

  function replay() {
    clearTimeout(revealTimer);
    $("after").hidden = true;
    $("footer").hidden = true;
    $("greeting").hidden = true;
    $("petals-hint").hidden = true;
    $("hint").hidden = true;
    document.body.classList.remove("is-open");
    candleBtn.disabled = true;
    candleBtn.removeAttribute("aria-label");
    setState("closed");
    setThemeColour("marigold");
    openBtn.hidden = false;
    window.scrollTo(0, 0);
    openBtn.focus({ preventScroll: true });
    if (candle) candle.smoke.style.strokeDashoffset = candle.smoke.style.strokeDasharray;
  }

  openBtn.addEventListener("click", lightCandle);
  candleBtn.addEventListener("click", blowOut);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || state !== "lit") return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    e.preventDefault();
    blowOut();
  });

  /* ---------- 3. Letter ---------- */
  function renderLetter() {
    setText("letter-label", C.letter.label);
    reveal($("letter-label"), "label");
    var body = $("letter-body");
    C.letter.paragraphs.forEach(function (text, i) {
      var p = el("p");
      if (i === 0) {
        splitWords(p, fill(text));
        reveal(p, "words");
      } else {
        p.textContent = fill(text);
        reveal(p, "rise", 120);
      }
      body.appendChild(p);
    });
    setText("letter-sign", C.letter.signoff);
    reveal($("letter-sign"), "rise", 150);
  }

  /* ---------- 4. Photos ---------- */
  var PARALLAX = [-0.07, 0.06, -0.05, 0.07, -0.06, 0.05];
  var TILTS = [-2.5, 2, -1.5, 3, -2, 1.5];

  // Photos lean towards the pointer.
  function tilt(node) {
    if (!MOTION || !FINE_POINTER) return;
    node.addEventListener("pointermove", function (e) {
      var r = node.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      node.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      node.style.setProperty("--rx", (y * -8).toFixed(2) + "deg");
    });
    node.addEventListener("pointerleave", function () {
      node.style.setProperty("--ry", "0deg");
      node.style.setProperty("--rx", "0deg");
    });
  }

  function renderPhotos() {
    setText("photos-label", C.photos.label);
    reveal($("photos-label"), "label");
    var grid = $("photo-grid");
    C.photos.items.forEach(function (photo, i) {
      var fig = el("figure", "photo");
      var frame = el("div", "photo-frame");
      var img = document.createElement("img");
      img.src = photo.src;
      img.alt = fill(photo.alt);
      img.width = photo.width;
      img.height = photo.height;
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);
      var open = el("button", "photo-open");
      open.type = "button";
      open.setAttribute("aria-label", fill(C.photos.open) + ": " + fill(photo.caption));
      open.appendChild(frame);
      open.addEventListener("click", function () { openLightbox(i); });
      fig.appendChild(open);
      fig.style.setProperty("--tilt", TILTS[i % TILTS.length] + "deg");
      tilt(fig);
      var cap = el("figcaption");
      cap.appendChild(el("span", "photo-num", (i < 9 ? "0" : "") + (i + 1)));
      cap.appendChild(el("span", null, fill(photo.caption)));
      fig.appendChild(cap);
      grid.appendChild(fig);
      reveal(fig, "clip");
      parallax(img, PARALLAX[i % PARALLAX.length]);
    });
  }

  /* ---------- 5. Quiz ---------- */
  function countUp(node, to) {
    if (!MOTION || to === 0) { node.textContent = String(to); return; }
    var start = null, duration = 900;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / duration);
      node.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    }
    node.textContent = "0";
    requestAnimationFrame(step);
  }

  function setupQuiz() {
    var Q = C.quiz;
    setText("quiz-label", Q.label);
    reveal($("quiz-label"), "label");
    splitWords($("quiz-title"), fill(Q.title));
    reveal($("quiz-title"), "words");
    var stage = $("quiz-stage");
    reveal(stage, "rise", 200);
    var index = 0, score = 0;

    function clear() { while (stage.firstChild) stage.removeChild(stage.firstChild); }

    function showQuestion(focus) {
      clear();
      var item = Q.questions[index];
      stage.appendChild(el("p", "quiz-step", "Question " + (index + 1) + " of " + Q.questions.length));
      var heading = el("h3", "quiz-question", fill(item.question));
      heading.tabIndex = -1;
      stage.appendChild(heading);

      var list = el("ul", "quiz-options");
      var buttons = item.options.map(function (option, i) {
        var li = el("li");
        li.style.setProperty("--i", i);
        var btn = el("button", "quiz-option");
        btn.type = "button";
        btn.appendChild(el("span", null, fill(option)));
        btn.addEventListener("click", function () { answer(i, buttons); });
        li.appendChild(btn);
        list.appendChild(li);
        return btn;
      });
      stage.appendChild(list);
      if (focus) heading.focus({ preventScroll: false });
    }

    function answer(choice, buttons) {
      var item = Q.questions[index];
      if (choice === item.answer) score++;
      buttons.forEach(function (btn, i) {
        btn.disabled = true;
        if (i === item.answer) {
          btn.classList.add("is-right");
          btn.appendChild(el("span", "quiz-tag", Q.rightTag));
        } else if (i === choice) {
          btn.classList.add("is-wrong");
          btn.appendChild(el("span", "quiz-tag", Q.pickTag));
        }
      });
      var note = el("p", "quiz-reveal", fill(item.reveal));
      note.setAttribute("role", "status");
      stage.appendChild(note);

      var last = index === Q.questions.length - 1;
      var next = el("button", "btn btn-dark quiz-next", last ? Q.finish : Q.next);
      next.type = "button";
      next.addEventListener("click", function () {
        if (last) { showScore(); } else { index++; showQuestion(true); }
      });
      stage.appendChild(next);
      next.focus({ preventScroll: true });
    }

    function showScore() {
      clear();
      var total = Q.questions.length;
      var wrap = el("div", "quiz-score-wrap");
      var ring = svg("svg", { viewBox: "0 0 120 120", "class": "quiz-ring", "aria-hidden": "true", focusable: "false" });
      ring.appendChild(svg("circle", { cx: "60", cy: "60", r: "54", pathLength: "100", "class": "quiz-ring-track" }));
      var arc = svg("circle", { cx: "60", cy: "60", r: "54", pathLength: "100", "class": "quiz-ring-arc", transform: "rotate(-90 60 60)" });
      ring.appendChild(arc);
      wrap.appendChild(ring);

      var scoreEl = el("p", "quiz-score");
      scoreEl.tabIndex = -1;
      scoreEl.setAttribute("aria-label", score + " out of " + total);
      var num = el("span", "quiz-score-num", "0");
      num.setAttribute("aria-hidden", "true");
      scoreEl.appendChild(num);
      var of = el("small", null, "/" + total);
      of.setAttribute("aria-hidden", "true");
      scoreEl.appendChild(of);
      wrap.appendChild(scoreEl);
      stage.appendChild(wrap);

      var result = Q.results.filter(function (r) { return score >= r.min; }).pop();
      stage.appendChild(el("p", "quiz-result", result ? fill(result.text) : ""));
      var retry = el("button", "btn btn-outline", Q.retry);
      retry.type = "button";
      retry.addEventListener("click", function () { index = 0; score = 0; showQuestion(true); });
      stage.appendChild(retry);

      var pct = total ? score / total * 100 : 0;
      if (MOTION) later(function () { arc.style.strokeDashoffset = String(100 - pct); });
      else arc.style.strokeDashoffset = String(100 - pct);
      countUp(num, score);
      if (score === total) {
        setTimeout(function () {
          var r = wrap.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, 80);
        }, 500);
      }
      scoreEl.focus({ preventScroll: false });
    }

    showQuestion(false);
  }

  /* ---------- 6. Wish wall ---------- */
  // Saving and loading live in these two functions only, so a database
  // can replace localStorage later without touching the rest.
  var WISH_KEY = C.wishes.storageKey || "foreva-wishes";

  function loadWishes() {
    try {
      var raw = window.localStorage.getItem(WISH_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.filter(function (w) {
        return w && typeof w.name === "string" && typeof w.text === "string";
      });
    } catch (e) {
      return [];
    }
  }

  function saveWish(wish) {
    try {
      var list = loadWishes();
      list.unshift(wish);
      window.localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(0, 300)));
      return true;
    } catch (e) {
      return false;
    }
  }

  var NOTE_TILTS = [-2, 1.5, -1, 2.2, -1.6, 1];
  function noteColour(value, i) {
    var list = (C.wishes.colours || []).map(function (c) { return c.value; });
    if (list.indexOf(value) >= 0) return value;
    return list.length ? list[i % list.length] : "glass";
  }

  function wishItem(wish, isNew, i) {
    var li = el("li", "wish note-" + noteColour(wish.colour, i || 0) + (isNew ? " is-new" : ""));
    li.style.setProperty("--tilt", NOTE_TILTS[(i || 0) % NOTE_TILTS.length] + "deg");
    li.appendChild(el("p", "wish-text", wish.text));
    li.appendChild(el("p", "wish-name", wish.name));
    return li;
  }

  // A slow band of wishes running across the top of the section.
  function renderMarquee(wishes) {
    var track = $("marquee-track");
    while (track.firstChild) track.removeChild(track.firstChild);
    var items = wishes.slice(0, 8);
    for (var copy = 0; copy < 2; copy++) {
      var group = el("span", "marquee-group");
      items.forEach(function (w) {
        group.appendChild(el("span", "marquee-item", w.text));
        group.appendChild(el("span", "marquee-dot", "·"));
      });
      track.appendChild(group);
    }
    track.style.setProperty("--duration", Math.max(40, items.length * 9) + "s");
  }

  function setupWishes() {
    var W = C.wishes;
    var max = W.maxLength || 200;
    setText("wishes-label", W.label);
    reveal($("wishes-label"), "label");
    splitWords($("wishes-title"), fill(W.title));
    reveal($("wishes-title"), "words");
    setText("wish-name-label", W.nameLabel);
    setText("wish-text-label", W.wishLabel);
    setText("wish-submit", W.submit);
    setText("wish-colour-label", W.colourLabel);
    var swatchRow = $("swatch-row");
    (W.colours || []).forEach(function (c, i) {
      var label = el("label", "swatch swatch-" + c.value);
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "colour";
      input.value = c.value;
      if (i === 0) input.checked = true;
      label.appendChild(input);
      label.appendChild(el("span", "swatch-dot"));
      label.appendChild(el("span", "swatch-name", c.label));
      swatchRow.appendChild(label);
    });

    var form = $("wish-form");
    reveal(form, "rise", 150);
    var nameInput = $("wish-name");
    var textInput = $("wish-text");
    var count = $("wish-count");
    var status = $("wish-status");
    var list = $("wish-list");
    textInput.maxLength = max;

    function updateCount() { count.textContent = textInput.value.length + " / " + max; }
    textInput.addEventListener("input", function () {
      updateCount();
      textInput.removeAttribute("aria-invalid");
    });
    nameInput.addEventListener("input", function () { nameInput.removeAttribute("aria-invalid"); });
    updateCount();

    var samples = W.samples.map(function (w) { return { name: fill(w.name), text: fill(w.text) }; });
    var all = loadWishes().concat(samples);
    all.forEach(function (w, i) {
      var li = wishItem(w, false, i);
      list.appendChild(li);
      reveal(li, "rise", (i % 2) * 120);
    });
    renderMarquee(all);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput.value.trim().slice(0, 40);
      var text = textInput.value.trim().slice(0, max);
      if (!name) { nameInput.setAttribute("aria-invalid", "true"); nameInput.focus(); status.textContent = "Please add your name."; return; }
      if (!text) { textInput.setAttribute("aria-invalid", "true"); textInput.focus(); status.textContent = "Please write a wish."; return; }

      var picked = form.querySelector('input[name="colour"]:checked');
      var wish = { name: name, text: text, colour: picked ? picked.value : "", at: new Date().toISOString() };
      var saved = saveWish(wish);
      var li = wishItem(wish, true, 0);
      li.classList.add("is-in");
      list.insertBefore(li, list.firstChild);
      all.unshift(wish);
      renderMarquee(all);
      status.textContent = saved ? W.thanks : W.savedHereOnly;
      var br = $("wish-submit").getBoundingClientRect();
      burst(br.left + br.width / 2, br.top, 40);
      form.reset();
      updateCount();
    });
  }

  /* ---------- 7. Ending ---------- */
  function renderEnding() {
    splitWords($("ending-line"), fill(C.ending.line));
    reveal($("ending-line"), "words");
    setText("replay-btn", C.ending.replay);
    reveal($("replay-btn"), "rise", 500);
    $("replay-btn").addEventListener("click", replay);
    buildBadge($("badge"), fill(C.ending.badge));
    buildRows($("name-rows"), fill(C.ending.marquee || "{name}"), 3);
    reveal($("badge"), "rise", 300);
    reveal($("mandala-ending"), "draw");
    setText("footer-text", C.footer);
  }


  /* ---------- Maximal extras: blobs, strips, rows ---------- */
  function addBlobs() {
    var targets = [hero].concat(Array.prototype.slice.call(document.querySelectorAll("[data-blobs]")));
    targets.forEach(function (section) {
      var wrap = el("div", "blobs");
      wrap.setAttribute("aria-hidden", "true");
      for (var k = 0; k < 3; k++) wrap.appendChild(el("i"));
      section.insertBefore(wrap, section.firstChild);
    });
  }

  function buildStrip(track, text, repeat) {
    if (!track) return;
    for (var copy = 0; copy < 2; copy++) {
      var group = el("span", "strip-group");
      for (var k = 0; k < repeat; k++) group.appendChild(el("span", "strip-item", text));
      track.appendChild(group);
    }
  }

  function buildRows(container, text, rows) {
    if (!container) return;
    for (var r = 0; r < rows; r++) {
      var row = el("div", "name-row");
      var track = el("div", "name-track" + (r % 2 ? " is-reverse" : ""));
      buildStrip(track, text + " ✦", 6);
      row.appendChild(track);
      container.appendChild(row);
    }
  }

  // The hero pattern leans gently towards the pointer.
  function heroPointer() {
    if (!MOTION || !FINE_POINTER) return;
    hero.addEventListener("pointermove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      hero.style.setProperty("--mx", x.toFixed(3));
      hero.style.setProperty("--my", y.toFixed(3));
    });
  }

  // After the candle is out, tapping the hero throws petals.
  hero.addEventListener("click", function (e) {
    if (state !== "out" || e.target.closest("button")) return;
    burst(e.clientX, e.clientY, 45);
  });

  /* ---------- Petals ---------- */
  var petalCanvas = $("petals");
  var pctx = petalCanvas.getContext("2d");
  var petals = [];
  var petalFrame = null;

  function sizePetals() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    petalCanvas.width = Math.round(window.innerWidth * dpr);
    petalCanvas.height = Math.round(window.innerHeight * dpr);
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", function () { if (petalFrame) sizePetals(); });

  function burst(x, y, count) {
    if (!MOTION) return;
    if (!petalFrame) sizePetals();
    var cs = getComputedStyle(document.documentElement);
    var colours = ["--marigold", "--rani", "--petal", "--jasmine"].map(function (v) { return cs.getPropertyValue(v).trim(); });
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 3 + Math.random() * 7;
      petals.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        r: 5 + Math.random() * 7,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.3,
        c: colours[i % colours.length],
        life: 0,
        max: 100 + Math.random() * 70
      });
    }
    if (!petalFrame) petalFrame = requestAnimationFrame(stepPetals);
  }

  function stepPetals() {
    pctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    petals = petals.filter(function (p) { return p.life < p.max && p.y < window.innerHeight + 40; });
    petals.forEach(function (p) {
      p.life++;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.life / 11) * 0.7;
      p.y += p.vy;
      p.rot += p.vr;
      pctx.save();
      pctx.globalAlpha = Math.min(1, (p.max - p.life) / 30);
      pctx.translate(p.x, p.y);
      pctx.rotate(p.rot);
      pctx.fillStyle = p.c;
      pctx.beginPath();
      pctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
      pctx.fill();
      pctx.restore();
    });
    petalFrame = petals.length ? requestAnimationFrame(stepPetals) : null;
    if (!petalFrame) pctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  /* ---------- Music: never starts by itself ---------- */
  // A music-box "Happy Birthday" (public domain melody), played live with Web Audio.
  function musicBox() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var NOTES = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    var tune = [
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
      ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3], [null, 2]
    ];
    var beat = 0.55, timer = null, nextTime = 0, idx = 0, master = null;

    function pluck(freq, t, dur) {
      [[1, 0.2], [2, 0.05], [3, 0.02]].forEach(function (h) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq * h[0];
        var end = t + Math.max(0.7, dur * 1.5);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(h[1], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, end);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(end + 0.05);
      });
    }
    function schedule() {
      while (nextTime < ctx.currentTime + 0.35) {
        var n = tune[idx];
        var d = n[1] * beat;
        if (n[0]) pluck(NOTES[n[0]], nextTime, d);
        nextTime += d;
        idx = (idx + 1) % tune.length;
      }
    }
    return {
      start: function () {
        ctx.resume();
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        nextTime = ctx.currentTime + 0.08;
        idx = 0;
        schedule();
        timer = setInterval(schedule, 120);
      },
      stop: function () {
        clearInterval(timer);
        var old = master;
        if (old) {
          old.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
          setTimeout(function () { old.disconnect(); ctx.suspend(); }, 350);
        }
      }
    };
  }

  function setupMusic() {
    var Mu = C.music;
    if (!Mu) return;
    var player = $("player");
    var btn = $("player-btn");
    setText("player-label", Mu.label);
    setText("player-title", Mu.title);
    var audio = null, synth = null, playing = false;

    function setPlaying(on) {
      playing = on;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", fill(on ? Mu.pause : Mu.play));
      player.classList.toggle("is-playing", on);
      $("player-status").textContent = on ? fill(Mu.statusPlaying) + ": " + fill(Mu.title) : fill(Mu.statusPaused);
    }
    function startSynth() {
      if (!synth) synth = musicBox();
      if (!synth) return;
      synth.start();
      setPlaying(true);
    }
    btn.addEventListener("click", function () {
      if (playing) {
        if (audio) audio.pause();
        if (synth) synth.stop();
        setPlaying(false);
        return;
      }
      if (Mu.src) {
        if (!audio) { audio = new Audio(Mu.src); audio.loop = true; audio.preload = "none"; }
        audio.play().then(function () { setPlaying(true); }, function () { audio = null; Mu.src = ""; startSynth(); });
      } else {
        startSynth();
      }
    });
    btn.setAttribute("aria-label", fill(Mu.play));
    player.hidden = false;
  }

  /* ---------- Photo viewer ---------- */
  var lightbox = $("lightbox");
  var lbIndex = 0;
  var lbReturn = null;

  function showLightbox() {
    var items = C.photos.items;
    var item = items[lbIndex];
    var img = $("lb-img");
    img.src = item.src;
    img.alt = fill(item.alt);
    $("lb-caption").textContent = fill(item.caption);
    $("lb-count").textContent = (lbIndex + 1) + " / " + items.length;
    if (MOTION) {
      img.classList.remove("lb-in");
      void img.offsetWidth;
      img.classList.add("lb-in");
    }
  }
  function openLightbox(i) {
    lbIndex = i;
    lbReturn = document.activeElement;
    showLightbox();
    if (lightbox.showModal) lightbox.showModal(); else lightbox.setAttribute("open", "");
    document.body.classList.add("lb-open");
    $("lb-next").focus();
  }
  function stepLightbox(d) {
    var n = C.photos.items.length;
    lbIndex = (lbIndex + d + n) % n;
    showLightbox();
  }
  function setupLightbox() {
    setText("lb-prev", C.photos.prev);
    setText("lb-next", C.photos.next);
    setText("lb-close", C.photos.close);
    $("lb-prev").addEventListener("click", function () { stepLightbox(-1); });
    $("lb-next").addEventListener("click", function () { stepLightbox(1); });
    $("lb-close").addEventListener("click", function () { lightbox.close ? lightbox.close() : lightbox.removeAttribute("open"); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); stepLightbox(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); stepLightbox(1); }
    });
    lightbox.addEventListener("close", function () {
      document.body.classList.remove("lb-open");
      if (lbReturn) lbReturn.focus();
    });
  }

  /* ---------- Gift: scratch card ---------- */
  function setupGift() {
    var Gf = C.gift;
    if (!Gf) return;
    setText("gift-label", Gf.label);
    reveal($("gift-label"), "label");
    splitWords($("gift-title"), fill(Gf.title));
    reveal($("gift-title"), "words");
    setText("gift-message", Gf.message);
    setText("gift-from", Gf.from);
    setText("gift-hint", Gf.hint);
    setText("gift-reveal", Gf.reveal);

    var box = $("scratch");
    reveal(box, "rise", 150);
    var canvas = $("scratch-cover");
    var ctx = canvas.getContext("2d");
    var revealed = false, drawing = false, last = null, w = 0, h = 0;

    function paint() {
      var r = box.getBoundingClientRect();
      if (!r.width || revealed) return;
      w = r.width; h = r.height;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cs = getComputedStyle(document.documentElement);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = cs.getPropertyValue("--marigold").trim();
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = cs.getPropertyValue("--rani").trim();
      for (var y = 14; y < h; y += 30) {
        for (var x = (y / 30) % 2 ? 30 : 14; x < w; x += 32) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((x + y) % 3);
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = cs.getPropertyValue("--mulberry").trim();
      ctx.font = '400 ' + Math.min(44, w / 9) + 'px Marcellus, Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fill(Gf.cover), w / 2, h / 2);
    }
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function scratchAt(p) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 48;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(last ? last.x : p.x, last ? last.y : p.y);
      ctx.lineTo(p.x + 0.1, p.y);
      ctx.stroke();
      last = p;
    }
    function cleared() {
      try {
        var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        var clear = 0, total = 0;
        for (var i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] < 40) clear++; }
        return clear / total;
      } catch (e) { return 1; }
    }
    function revealAll() {
      if (revealed) return;
      revealed = true;
      box.classList.add("is-revealed");
      $("scratch-message").removeAttribute("aria-hidden");
      $("gift-reveal").hidden = true;
      $("gift-hint").hidden = true;
      $("gift-status").textContent = fill(Gf.revealed) + " " + fill(Gf.message);
      var r = box.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 80);
    }

    canvas.addEventListener("pointerdown", function (e) {
      if (revealed) return;
      drawing = true;
      last = null;
      canvas.setPointerCapture(e.pointerId);
      scratchAt(pos(e));
    });
    canvas.addEventListener("pointermove", function (e) { if (drawing) scratchAt(pos(e)); });
    function end() {
      if (!drawing) return;
      drawing = false;
      if (cleared() > 0.45) revealAll();
    }
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    $("gift-reveal").addEventListener("click", function () {
      revealAll();
      var m = $("scratch-message");
      m.tabIndex = -1;
      m.focus({ preventScroll: true });
    });

    if ("ResizeObserver" in window) new ResizeObserver(paint).observe(box);
    if (document.fonts) document.fonts.ready.then(paint);
    paint();
  }

  /* ---------- Start ---------- */
  applyColours();
  applyMeta();
  addBlobs();
  buildStrip($("hero-strip"), fill(C.opening.strip), 4);
  heroPointer();
  setupMusic();
  setupLightbox();
  buildMandala($("mandala-hero"));
  buildMandala($("mandala-ending"));
  renderLetter();
  renderPhotos();
  setupQuiz();
  setupGift();
  setupWishes();
  renderEnding();

  var preview = new URLSearchParams(window.location.search).get("preview") === "1";
  var target = Date.parse(C.birthday);
  if (!preview && !isNaN(target) && Date.now() < target) {
    startCountdown(target);
  } else {
    showOpening();
  }
})();
