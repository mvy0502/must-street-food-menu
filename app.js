(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Menü sayfası (/menu/) bir alt klasörde: görseller kök klasörden okunur
  const ROOT = document.body.dataset.root || "";

  /* ======================================================================
     Ana sayfa sahnesi: her parmak hareketi (kaydırma, tekerlek, ok tuşu) bir adım.
     Adım 0 → 1: burger birleşir. Adım 1 → 2: burgerin etrafında dönülür.
     Adım 2'den sonra sayfa normal kayar ve menüye inilir.
     ====================================================================== */
  const scene = $("scene");
  if (scene) {
    const FRAMES = 157;   // frames/f_000.webp … f_156.webp
    const ASSEMBLY = 96;  // ilk 96 kare birleşme, kalanlar dönüş
    const STOPS = [0, ASSEMBLY - 1, FRAMES - 1];
    const DURATION = [2600, 2200]; // ms: 0→1 birleşme, 1→2 dönüş
    const STEPS = [
      { from: 0, name: "Iceberg" },
      { from: 12, name: "Domates" },
      { from: 25, name: "Smash köfte" },
      { from: 32, name: "Cheddar" },
      { from: 50, name: "Karamelize soğan, turşu" },
      { from: 76, name: "Brioche ekmek" }
    ];
    const HINTS = ["Kaydırın, burgeriniz hazırlansın", "Bir kez daha kaydırın", ""];
    const src = (i) => `frames/f_${String(i).padStart(3, "0")}.webp`;

    const cv = $("seq"), ctx = cv.getContext("2d");
    const ghost = $("ghost"), heroCopy = $("heroCopy"), hint = $("hint"), hintText = $("hintText");
    const stepBox = $("step"), stepNo = $("stepNo"), stepName = $("stepName");
    const reveal = $("reveal"), outro = $("outro");

    /* Kareler: önce birleşmenin başı ve sonu, sonra seyrekten sıka */
    const frames = new Array(FRAMES);
    const order = [];
    const seen = new Set();
    [0, ASSEMBLY - 1].concat(...[16, 8, 4, 2, 1].map((s) => Array.from({ length: Math.ceil(FRAMES / s) }, (_, k) => k * s)))
      .forEach((i) => { if (i < FRAMES && !seen.has(i)) { seen.add(i); order.push(i); } });
    const nearest = (i) => {
      for (let d = 0; d < FRAMES; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
      return null;
    };

    let cw = 0, ch = 0, lastIm = null, cur = 0, step = 0, playing = false;
    function draw(force) {
      const im = nearest(Math.round(cur));
      if (!im || (im === lastIm && !force)) return;
      lastIm = im;
      const iw = im.naturalWidth, ih = im.naturalHeight;
      // Telefonda ekranı en fazla %12 taşacak kadar doldur, geniş ekranda boyu sığdır
      const s = cw / ch > 0.75 ? ch / ih : Math.min(Math.max(cw / iw, ch / ih), (cw * 1.12) / iw);
      const w = iw * s, h = ih * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w) / 2, ch - h, w, h);
    }
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      cw = cv.width = Math.round(r.width * dpr);
      ch = cv.height = Math.round(r.height * dpr);
      scene.classList.toggle("wide", r.width / r.height > 0.75);
      draw(true);
    }
    async function loader() {
      for (let i; (i = order.shift()) !== undefined;) {
        const im = new Image();
        im.src = src(i);
        try { await im.decode(); frames[i] = im; } catch (e) { continue; }
        if (Math.abs(i - Math.round(cur)) < 3 || !lastIm) draw(true);
      }
    }

    /* Yazılar karenin ve adımın durumuna göre */
    let lastLabel = -1;
    function overlays() {
      const heroOut = Math.min(1, cur / 6);
      heroCopy.style.opacity = 1 - heroOut;
      heroCopy.style.transform = `translateY(${-heroOut * 30}px)`;
      ghost.style.opacity = 1 - heroOut;
      ghost.style.transform = `translate(-50%,-50%) translateY(${-heroOut * 40}px) scale(${1 - heroOut * 0.08})`;

      const inAssembly = playing && cur > 1 && cur < ASSEMBLY - 3;
      stepBox.classList.toggle("on", inAssembly);
      let k = 0;
      for (let i = 0; i < STEPS.length; i++) if (cur >= STEPS[i].from) k = i;
      if (k !== lastLabel) {
        lastLabel = k;
        stepNo.textContent = `${String(k + 1).padStart(2, "0")} / ${String(STEPS.length).padStart(2, "0")}`;
        stepName.textContent = STEPS[k].name;
      }
      reveal.classList.toggle("on", Math.abs(cur - (ASSEMBLY - 1)) < 2);
      outro.classList.toggle("on", cur > FRAMES - 4);
      hint.classList.toggle("on", !playing && HINTS[step] !== "");
      if (!playing) hintText.textContent = HINTS[step];
    }

    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    function play(to) {
      if (playing || to < 0 || to > 2 || to === step) return;
      const from = cur, target = STOPS[to];
      const dur = DURATION[Math.min(step, to)];
      const t0 = performance.now();
      playing = true;
      overlays();
      (function tick(now) {
        const t = Math.min(1, (now - t0) / dur);
        cur = from + (target - from) * ease(t);
        draw(false);
        overlays();
        if (t < 1) return requestAnimationFrame(tick);
        playing = false;
        step = to;
        overlays();
      })(t0);
    }

    // Sahne yalnızca sayfa en üstteyken hareketi yakalar; son adımdan sonra sayfa serbest kayar
    const atTop = () => scrollY <= 4;
    const wants = (dir) => !reduce && (playing || (atTop() && (dir > 0 ? step < 2 : step > 0)));

    let lastWheel = 0;
    addEventListener("wheel", (e) => {
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      const now = performance.now();
      const fresh = now - lastWheel > 220; // dokunmatik yüzeyin kayma devamı yeni hareket sayılmaz
      lastWheel = now;
      if (!wants(dir)) return;
      e.preventDefault();
      if (fresh) play(step + dir);
    }, { passive: false });

    let ty = null, fired = false;
    addEventListener("touchstart", (e) => { ty = e.touches[0].clientY; fired = false; }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (ty === null) return;
      const dy = ty - e.touches[0].clientY;
      const dir = Math.sign(dy);
      if (!dir || !wants(dir)) return;
      e.preventDefault();
      if (!fired && Math.abs(dy) > 18) { fired = true; play(step + dir); }
    }, { passive: false });
    addEventListener("touchend", () => { ty = null; }, { passive: true });

    addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (!dir || !wants(dir)) return;
      e.preventDefault();
      play(step + dir);
    });
    hint.addEventListener("click", () => play(step + 1));

    const topbar = $("topbar");
    addEventListener("scroll", () => {
      topbar.classList.toggle("solid", scrollY > innerHeight * 0.5);
    }, { passive: true });

    // Deneme için: konsolda __mustGo(1) sahneyi animasyonsuz o adıma getirir.
    window.__mustGo = (s) => { step = s; cur = STOPS[s]; playing = false; draw(true); overlays(); };

    addEventListener("resize", size);
    if (reduce) {
      document.documentElement.classList.add("reduce");
      order.length = 0;
      order.push(ASSEMBLY - 1);
      step = 1;
      cur = ASSEMBLY - 1;
      size();
      overlays();
      loader();
    } else {
      size();
      overlays();
      loader(); loader(); loader();
    }
  }

  /* ======================================================================
     Menü (ana sayfada ve /menu/ sayfasında)
     ====================================================================== */
  const flame = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const tl = (n) => `${n} TL`;
  const spicy = (it) => (it.spicy ? `<span class="tag tag-hot">${flame}Acı</span>` : "");
  const thumb = (it, cls) => (it.thumb ? `<img class="${cls}" src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async">` : "");

  const chips = $("chips"), body = $("menuBody");
  window.MENU.forEach((sec) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);
    let html = `<section class="msec" id="${sec.id}" aria-labelledby="${sec.id}-t"><h3 id="${sec.id}-t">${sec.title}</h3>`;
    if (sec.note) html += `<p class="msec-note">${sec.note}</p>`;
    if (sec.grid) {
      html += `<ul class="tiles">${sec.items.map((it) => `<li>${thumb(it, "tile-img")}<span class="tile-name">${it.name}</span><span class="tile-price">${tl(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="compact">${sec.items.map((it) => `<li>${thumb(it, "c-thumb")}<span class="c-name">${it.name}</span>${it.qty ? `<span class="c-qty">${it.qty}</span>` : ""}<span class="c-price">${tl(it.price)}</span></li>`).join("")}</ul>`;
    } else {
      html += `<div class="cards">${sec.items.map((it) => {
        if (it.img) {
          return `<article class="card">
            <div class="card-media"><img src="${ROOT}${it.img}" alt="${it.name}" loading="lazy" decoding="async">${it.badge ? `<span class="badge">${it.badge}</span>` : ""}</div>
            <div class="card-body">
              <div class="card-top"><h4>${it.name}</h4><span class="price">${tl(it.price)}</span></div>
              <p class="desc">${it.desc}</p>
              <div class="tags">${it.variants ? '<span class="tag">Smash · 2 × 60 g</span><span class="tag">Klasik · 120 g</span>' : ""}${spicy(it)}</div>
            </div></article>`;
        }
        return `<article class="row">
          ${thumb(it, "row-thumb")}
          <div class="row-text"><div class="card-top"><h4>${it.name}</h4><span class="price">${tl(it.price)}</span></div>
          <p class="desc">${it.desc}</p>${it.spicy ? `<div class="tags">${spicy(it)}</div>` : ""}</div></article>`;
      }).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</section>");
  });

  // Hangi bölümdeyiz?
  const chipEls = Array.from(chips.children);
  const setActive = (id) => chipEls.forEach((c) => {
    const on = c.dataset.id === id;
    c.classList.toggle("active", on);
    if (on) chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  });
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
  }, { rootMargin: "-22% 0px -62% 0px" });
  document.querySelectorAll(".msec").forEach((s) => io.observe(s));
})();
