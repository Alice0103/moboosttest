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


  /* 3D pillar scene (RTB Max) — Three.js */
  var isoCanvas = document.getElementById("isoCanvas");
  if (isoCanvas && window.THREE) {
    (function () {
      var container = document.getElementById("isoScene");
      var renderer = new THREE.WebGLRenderer({ canvas: isoCanvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(
        38, container.clientWidth / container.clientHeight, 1, 4000
      );
      camera.position.set(-520, 420, 1080);
      camera.lookAt(0, 170, 0);

      var group = new THREE.Group();
      scene.add(group);

      var buildings = [];
      var hoverLift = {};
      var pillarDefs = [
        { cap: "01", color: 0x2bae9c, h: 220, x: -195 },
        { cap: "02", color: 0xff3b91, h: 340, x: -65 },
        { cap: "03", color: 0x6e5cff, h: 160, x: 65 },
        { cap: "04", color: 0x4c9fe8, h: 280, x: 195 }
      ];
      pillarDefs.forEach(function (d) {
        var mat = new THREE.MeshStandardMaterial({
          color: d.color, roughness: 0.4, metalness: 0.12
        });
        var mesh = new THREE.Mesh(new THREE.BoxGeometry(90, d.h, 90), mat);
        mesh.position.set(d.x, d.h / 2, 0);
        mesh.userData = { cap: d.cap };
        group.add(mesh);
        buildings.push(mesh);
        hoverLift[d.cap] = { mesh: mesh, mat: mat, lift: 0, baseY: d.h / 2, liftV: 0 };
      });

      /* base slab */
      var base = new THREE.Mesh(
        new THREE.BoxGeometry(620, 16, 180),
        new THREE.MeshStandardMaterial({ color: 0x131643, roughness: 0.55, metalness: 0.18 })
      );
      base.position.set(0, -8, 0);
      group.add(base);

      scene.add(new THREE.AmbientLight(0xffffff, 0.55));
      scene.add(new THREE.HemisphereLight(0xffffff, 0x131643, 0.9));
      var key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(300, 500, 900);
      scene.add(key);
      var rim = new THREE.DirectionalLight(0x8ff0dd, 0.8);
      rim.position.set(-500, 200, -400);
      scene.add(rim);

      /* hover picking */
      var ray = new THREE.Raycaster();
      var mouse = new THREE.Vector2(-9, -9);
      var activeCap = null;
      var targetRotY = 0, targetRotX = 0;

      function setPointActive(cap, on) {
        document.querySelectorAll(".iso-point").forEach(function (el) {
          if (el.getAttribute("data-cap") === cap) el.classList.toggle("active", on);
        });
      }

      container.addEventListener("pointermove", function (e) {
        var r = isoCanvas.getBoundingClientRect();
        mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        targetRotY = (e.clientX / window.innerWidth - 0.5) * 0.22;
        targetRotX = (0.5 - e.clientY / window.innerHeight) * 0.1;
        ray.setFromCamera(mouse, camera);
        var hits = ray.intersectObjects(buildings, false);
        var cap = hits.length ? hits[0].object.userData.cap : null;
        if (cap !== activeCap) {
          if (activeCap) setPointActive(activeCap, false);
          activeCap = cap;
          if (activeCap) setPointActive(activeCap, true);
        }
      });
      container.addEventListener("pointerleave", function () {
        if (activeCap) setPointActive(activeCap, false);
        activeCap = null;
      });

      /* point cards also light up their building */
      document.querySelectorAll(".iso-point").forEach(function (pt) {
        pt.addEventListener("mouseenter", function () {
          var cap = pt.getAttribute("data-cap");
          if (hoverLift[cap]) hoverLift[cap].lift = 1;
          setPointActive(cap, true);
        });
        pt.addEventListener("mouseleave", function () {
          var cap = pt.getAttribute("data-cap");
          if (hoverLift[cap]) hoverLift[cap].lift = 0;
          setPointActive(cap, false);
        });
      });

      function tick() {
        var t = performance.now() * 0.001;
        group.rotation.y += (targetRotY + Math.sin(t * 0.25) * 0.02 - group.rotation.y) * 0.05;
        group.rotation.x += (targetRotX - group.rotation.x) * 0.05;
        Object.keys(hoverLift).forEach(function (cap) {
          var h = hoverLift[cap];
          var target = (cap === activeCap || h.lift > 0) ? 1 : 0;
          h.liftV += (target * 22 - h.liftV) * 0.14;
          h.mesh.position.y = h.baseY + h.liftV;
          h.mat.emissive = new THREE.Color(h.mesh.material.color).multiplyScalar(target * 0.22);
        });
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      }
      tick();

      window.addEventListener("resize", function () {
        renderer.setSize(container.clientWidth, container.clientHeight);
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
      });
    })();
  }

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
