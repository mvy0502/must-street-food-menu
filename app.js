(() => {
  "use strict";

  /* ---------- Kare dizisi (frames/f_000.webp …) ----------
     İlk ASSEMBLY kare burgerin birleşmesi, kalanlar etrafında dönüş. */
  const FRAMES = 157;
  const ASSEMBLY = 96;
  const src = (i) => `frames/f_${String(i).padStart(3, "0")}.webp`;

  // Hangi karede hangi malzeme düşmeye başlıyor
  const STEPS = [
    { from: 0, name: "Iceberg" },
    { from: 12, name: "Domates" },
    { from: 25, name: "Smash köfte" },
    { from: 32, name: "Cheddar" },
    { from: 50, name: "Karamelize soğan, turşu" },
    { from: 76, name: "Brioche ekmek" }
  ];

  /* ---------- Kaydırma çizelgesi (sahne ilerlemesi 0–1) ---------- */
  const T = {
    asmFrom: 0.05, asmTo: 0.6,   // birleşme
    holdTo: 0.68,                // bitmiş burger, isim ve fiyat
    orbitTo: 0.92                // dönüş, ardından kapanış
  };

  const $ = (id) => document.getElementById(id);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = $("scene"), sticky = $("sticky"), cv = $("seq"), ctx = cv.getContext("2d");
  const ghost = $("ghost"), heroCopy = $("heroCopy"), hint = $("hint");
  const step = $("step"), stepNo = $("stepNo"), stepName = $("stepName");
  const reveal = $("reveal"), outro = $("outro"), topbar = $("topbar");

  /* ---------- Kareleri yükle: önce ilk kare, sonra seyrekten sıka ---------- */
  const frames = new Array(FRAMES);
  const order = [];
  const seen = new Set();
  [ASSEMBLY - 1, 0].concat(...[16, 8, 4, 2, 1].map((s) => Array.from({ length: Math.ceil(FRAMES / s) }, (_, k) => k * s)))
    .forEach((i) => { if (i < FRAMES && !seen.has(i)) { seen.add(i); order.push(i); } });
  let lastDrawn = -1;
  async function loader() {
    for (let i; (i = order.shift()) !== undefined;) {
      const im = new Image();
      im.src = src(i);
      try { await im.decode(); frames[i] = im; } catch (e) { continue; }
      if (Math.abs(i - Math.round(cur)) < 3 || lastDrawn < 0) draw(true);
    }
  }
  const nearest = (i) => {
    for (let d = 0; d < FRAMES; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  };

  /* ---------- Tuval ---------- */
  let cw = 0, ch = 0, lastIm = null;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    cw = cv.width = Math.round(r.width * dpr);
    ch = cv.height = Math.round(r.height * dpr);
    sticky.classList.toggle("wide", r.width / r.height > 0.75);
    draw(true);
  }
  function draw(force) {
    const im = nearest(Math.round(cur));
    if (!im || (im === lastIm && !force)) return;
    lastIm = im;
    lastDrawn = Math.round(cur);
    const iw = im.naturalWidth, ih = im.naturalHeight;
    // Telefonda ekranı en fazla %12 taşacak kadar doldur (burger kenara yapışmasın), geniş ekranda boyu sığdır
    const s = cw / ch > 0.75 ? ch / ih : Math.min(Math.max(cw / iw, ch / ih), (cw * 1.12) / iw);
    const w = iw * s, h = ih * s;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(im, (cw - w) / 2, ch - h, w, h);
  }

  /* ---------- İlerlemeden kareye ---------- */
  function frameAt(p) {
    if (p <= T.asmFrom) return 0;
    if (p < T.asmTo) return ((p - T.asmFrom) / (T.asmTo - T.asmFrom)) * (ASSEMBLY - 1);
    if (p < T.holdTo) return ASSEMBLY - 1;
    if (p < T.orbitTo) return ASSEMBLY - 1 + ((p - T.holdTo) / (T.orbitTo - T.holdTo)) * (FRAMES - ASSEMBLY);
    return FRAMES - 1;
  }

  let p = 0, cur = 0, tgt = 0, raf = 0, lastStep = -1;
  function overlays(pp, f) {
    const heroOut = smooth(0.005, 0.05, pp);
    heroCopy.style.opacity = 1 - heroOut;
    heroCopy.style.transform = `translateY(${-heroOut * 30}px)`;
    ghost.style.opacity = 1 - heroOut;
    ghost.style.transform = `translate(-50%,-50%) translateY(${-heroOut * 40}px) scale(${1 - heroOut * 0.08})`;
    hint.style.opacity = 1 - smooth(0, 0.03, pp);

    const so = smooth(0.05, 0.08, pp) * (1 - smooth(T.asmTo - 0.02, T.asmTo + 0.01, pp));
    step.style.opacity = so;
    let k = 0;
    for (let i = 0; i < STEPS.length; i++) if (f >= STEPS[i].from) k = i;
    if (k !== lastStep) {
      lastStep = k;
      stepNo.textContent = `${String(k + 1).padStart(2, "0")} / ${String(STEPS.length).padStart(2, "0")}`;
      stepName.textContent = STEPS[k].name;
    }

    const rv = smooth(T.asmTo - 0.01, T.asmTo + 0.03, pp) * (1 - smooth(T.orbitTo - 0.04, T.orbitTo, pp));
    reveal.style.opacity = rv;
    reveal.style.transform = `translate(-50%, ${(1 - rv) * 16}px)`;
    const o = smooth(T.orbitTo - 0.01, 0.98, pp);
    outro.style.opacity = o;
    outro.style.transform = `translate(-50%, ${(1 - o) * 20}px)`;
    outro.style.pointerEvents = o > 0.5 ? "auto" : "none";
  }

  const progress = () => {
    const r = scene.getBoundingClientRect();
    const total = r.height - sticky.clientHeight;
    return total > 0 ? clamp01(-r.top / total) : 0;
  };
  function tick() {
    cur += (tgt - cur) * 0.22;
    if (Math.abs(tgt - cur) < 0.05) cur = tgt;
    draw(false);
    raf = cur !== tgt ? requestAnimationFrame(tick) : 0;
  }
  function onScroll() {
    p = progress();
    tgt = frameAt(p);
    overlays(p, tgt);
    topbar.classList.toggle("solid", scene.getBoundingClientRect().bottom < innerHeight * 0.5);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  // Deneme için: konsolda __mustAt(0.4) sahneyi o ana götürür.
  window.__mustAt = (pp) => { p = pp; cur = tgt = frameAt(pp); overlays(pp, tgt); draw(true); };

  addEventListener("resize", size);
  if (reduce) {
    document.documentElement.classList.add("reduce");
    order.length = 0;
    order.push(ASSEMBLY - 1);
    cur = tgt = ASSEMBLY - 1;
    size();
    overlays(T.asmTo + 0.04, cur);
    ghost.style.opacity = heroCopy.style.opacity = 0;
    loader();
  } else {
    size();
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    loader(); loader(); loader();
  }

  /* ---------- Menü ---------- */
  const flame = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const tl = (n) => `${n} TL`;
  const spicy = (it) => (it.spicy ? `<span class="tag tag-hot">${flame}Acı</span>` : "");

  const chips = $("chips"), body = $("menuBody");
  window.MENU.forEach((sec) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);
    let html = `<section class="msec" id="${sec.id}" aria-labelledby="${sec.id}-t"><h3 id="${sec.id}-t">${sec.title}</h3>`;
    if (sec.note) html += `<p class="msec-note">${sec.note}</p>`;
    const thumb = (it, cls) => (it.thumb ? `<img class="${cls}" src="${it.thumb}" alt="" loading="lazy" decoding="async">` : "");
    if (sec.grid) {
      html += `<ul class="tiles">${sec.items.map((it) => `<li>${thumb(it, "tile-img")}<span class="tile-name">${it.name}</span><span class="tile-price">${tl(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="compact">${sec.items.map((it) => `<li>${thumb(it, "c-thumb")}<span class="c-name">${it.name}</span>${it.qty ? `<span class="c-qty">${it.qty}</span>` : ""}<span class="c-price">${tl(it.price)}</span></li>`).join("")}</ul>`;
    } else {
      html += `<div class="cards">${sec.items.map((it) => {
        if (it.img) {
          return `<article class="card">
            <div class="card-media"><img src="${it.img}" alt="${it.name}" loading="lazy" decoding="async">${it.badge ? `<span class="badge">${it.badge}</span>` : ""}</div>
            <div class="card-body">
              <div class="card-top"><h4>${it.name}</h4><span class="price">${tl(it.price)}</span></div>
              <p class="desc">${it.desc}</p>
              <div class="tags">${it.variants ? '<span class="tag">Smash · 2 × 60 g</span><span class="tag">Klasik · 120 g</span>' : ""}${spicy(it)}</div>
            </div></article>`;
        }
        return `<article class="row">
          ${it.thumb ? `<img class="row-thumb" src="${it.thumb}" alt="" loading="lazy" decoding="async">` : ""}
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
