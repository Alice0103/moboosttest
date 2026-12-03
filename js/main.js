/* MOBOOST — shared interactions v2 */

(function () {
  "use strict";

  /* Mobile nav */
  var burger = document.getElementById("navBurger");
  var links = document.getElementById("navLinks");
  if (burger && links) {
    burger.addEventListener("click", function () {
      links.classList.toggle("open");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  /* Role pills (Advertiser / Publisher / Agency) */
  var pills = document.querySelectorAll(".role-pill");
  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      pills.forEach(function (p) { p.classList.remove("selected"); });
      pill.classList.add("selected");
    });
  });

  /* Lead form → inline success (demo, no backend) */
  var form = document.getElementById("leadForm");
  var success = document.getElementById("formSuccess");
  if (form && success) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.style.display = "none";
      success.classList.add("visible");
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }
  /* safety net: never leave content stuck invisible */
  setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }, 2600);

  /* Slot-machine rolling stats */
  var slots = document.querySelectorAll("[data-value]");
  slots.forEach(function (el) {
    var value = el.getAttribute("data-value") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var digits = value.split("").map(function (d) { return parseInt(d, 10); });
    el.classList.add("slot");
    el.innerHTML = "";
    digits.forEach(function (target) {
      var reel = document.createElement("span");
      reel.className = "reel";
      var strip = document.createElement("span");
      strip.className = "reel-strip";
      var seq = "012345678901234567890123456789";
      seq.split("").forEach(function (d) {
        var sp = document.createElement("span");
        sp.className = "d";
        sp.textContent = d;
        strip.appendChild(sp);
      });
      reel.appendChild(strip);
      reel._target = target;
      reel._strip = strip;
      el.appendChild(reel);
    });
    if (suffix) {
      var su = document.createElement("span");
      su.className = "slot-suffix";
      su.textContent = suffix;
      el.appendChild(su);
    }
  });

  function spinSlot(el) {
    if (el._spun) return;
    el._spun = true;
    var reels = el.querySelectorAll(".reel");
    if (!reels.length) return;
    var h = reels[0].querySelector(".d").getBoundingClientRect().height;
    if (!h) return;
    var maxEnd = 0;
    reels.forEach(function (reel, i) {
      /* transform-driven roll: two full loops, then land.
         Digits are solid color now, so transforms are safe. */
      var travel = (20 + reel._target) * h;
      var strip = reel._strip;
      var dur = 1500 + i * 120;
      var delay = i * 130;
      strip.style.transitionDuration = dur + "ms";
      strip.style.transitionDelay = delay + "ms";
      strip.style.transform = "translateY(0)";
      void strip.offsetHeight; /* force reflow so the transition runs */
      strip.style.transform = "translateY(-" + travel + "px)";
      maxEnd = Math.max(maxEnd, delay + dur);
    });
    /* guarantee the landing even if transitions misbehave */
    setTimeout(function () {
      reels.forEach(function (reel, i) {
        var h2 = reels[0].querySelector(".d").getBoundingClientRect().height;
        var strip = reel._strip;
        strip.style.transition = "none";
        strip.style.transform = "translateY(-" + ((20 + reel._target) * h2) + "px)";
      });
    }, maxEnd + 400);
  }

  if (slots.length) {
    if ("IntersectionObserver" in window) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            sio.unobserve(entry.target);
            spinSlot(entry.target);
          }
        });
      }, { threshold: 0.5 });
      slots.forEach(function (el) { sio.observe(el); });
      /* safety net: if the observer never fires, spin anyway */
      setTimeout(function () {
        slots.forEach(spinSlot);
      }, 2600);
    } else {
      setTimeout(function () { slots.forEach(spinSlot); }, 300);
    }
  }


  /* ---- Motion & interaction extras ---- */
  var mReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* cursor-follow glow */
  if (!mReduce && !document.querySelector(".cursor-glow")) {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
    var gx = -999, gy = -999, tx = -999, ty = -999;
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (gx < 0) { gx = tx; gy = ty; }
    });
    (function glowLoop() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.left = gx + "px";
      glow.style.top = gy + "px";
      if (!mReduce) requestAnimationFrame(glowLoop);
    })();
  }

  /* hero parallax */
  var heroInner = document.querySelector(".hero-inner");
  if (heroInner && !mReduce) {
    heroInner.style.transition = "transform 0.4s ease-out";
    window.addEventListener("mousemove", function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      heroInner.style.transform = "translate(" + nx * 10 + "px, " + ny * 8 + "px)";
    });
  }

  /* 3D tilt on product & case cards */
  if (!mReduce) {
    document.querySelectorAll(".product-card, .case-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(700px) rotateX(" + (-py * 5).toFixed(2) + "deg) rotateY(" + (px * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* KPI numbers count up when scrolled into view */
  var kpiNums = document.querySelectorAll(".kpi-num");
  if (kpiNums.length) {
    var kio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        kio.unobserve(entry.target);
        var el = entry.target;
        var txt = el.textContent.trim();
        var m = txt.match(/^([\d.]+)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[1]);
        var suffix = m[2];
        var decimals = (m[1].split(".")[1] || "").length;
        var dur = 1100, start = null;
        function frame(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = target * eased;
          el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
          if (p < 1) requestAnimationFrame(frame);
          else el.textContent = txt; /* exact original string */
        }
        if (mReduce) { el.textContent = txt; return; }
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.4 });
    kpiNums.forEach(function (el) { kio.observe(el); });
  }

  /* Foldable quotes: click toggle (touch fallback) */
  document.querySelectorAll(".case-quote.fold").forEach(function (q) {
    q.addEventListener("click", function () { q.classList.toggle("open"); });
  });

  /* Case study filter */
  var chips = document.querySelectorAll(".filter-chip");
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("selected"); });
        chip.classList.add("selected");
        var group = chip.getAttribute("data-filter");
        document.querySelectorAll("[data-case-group]").forEach(function (card) {
          var show = group === "all" || card.getAttribute("data-case-group") === group;
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }
})();
