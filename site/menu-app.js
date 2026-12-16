/* 11 · Menü sayfası: menüyü çizer, bölüm sekmeleri, ürün penceresi, hareket katmanı.
   Hareket API'leri: assets-src/PLAN-hareket.md, Aşama 0 (GSAP 3.15.1, ScrollTrigger, SplitText, Lenis 1.3.30). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const ROOT = document.body.dataset.root || "../../";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = new URLSearchParams(location.search).has("statik");
  const ok = !reduce && !still && window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const price = (n) => `<span class="m-price">${n}<small>TL</small></span>`;
  const flame = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const hot = (it) => (it.spicy ? `<span class="m-tag-hot">${flame}Acı</span>` : "");
  const cut = (src) => src.replace("img/", "img/cut/");
  const tilt = (i) => ["-1.6deg", "1.2deg", "-0.8deg", "1.6deg"][i % 4];
  const wave = (flip) => `<div class="wave wave-red" aria-hidden="true"><svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path class="wave-path" d="${flip
    ? "M0,50 C240,110 480,-10 720,50 C960,110 1200,-10 1440,50 L1440,0 L0,0 Z"
    : "M0,70 C240,10 480,130 720,70 C960,10 1200,130 1440,70 L1440,120 L0,120 Z"}" fill="#d93a2b"/></svg></div>`;

  /* ---------- Menü ---------- */
  const body = $("#menuBody"), chips = $("#chips");
  window.MENU.forEach((sec, si) => {
    const red = sec.id === "tavuk";
    chips.insertAdjacentHTML("beforeend", `<a class="m-chip" href="#${sec.id}" data-id="${sec.id}">${esc(sec.title)}</a>`);
    let h = red ? wave(false) : "";
    h += `<section class="ms${red ? " ms-red" : ""}" id="${sec.id}" data-title="${esc(sec.title)}" aria-labelledby="${sec.id}-t"><div class="ms-in">
      <header class="ms-head"><span class="ms-no" aria-hidden="true">${String(si + 1).padStart(2, "0")}</span>
        <h2 class="ms-title" id="${sec.id}-t"><span class="split">${esc(sec.title.toLocaleUpperCase("tr-TR"))}</span></h2>
        <span class="ms-count">${sec.items.length} çeşit</span>
        ${sec.note ? `<p class="ms-note">${sec.note}</p>` : ""}</header>`;
    if (sec.items.some((it) => it.img)) {
      h += `<div class="m-cards">${sec.items.map((it, i) => `
        <button class="mc pop" type="button" style="--r:${tilt(i + si)}" data-item="${sec.id}:${i}" aria-label="${esc(it.name)}, ${it.price} TL, büyük fotoğrafı aç">
          <span class="mc-stage">${it.badge ? `<span class="mc-badge">${esc(it.badge)}</span>` : ""}<img src="${ROOT}${cut(it.img)}" alt="" ${si === 0 && i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
          <span class="mc-body"><span class="mc-top"><span class="mc-name">${esc(it.name)}</span>${price(it.price)}</span>
          <span class="m-desc" style="display:block">${esc(it.desc)}</span><span class="m-tags">${hot(it)}</span></span>
        </button>`).join("")}</div>`;
    } else if (sec.grid) {
      h += `<ul class="m-tiles">${sec.items.map((it, i) => `<li class="dt pop" style="--r:${tilt(i)}"><span class="dt-pic"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span><span class="dt-name">${esc(it.name)}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      h += `<ul class="m-board">${sec.items.map((it) => `<li class="xr pop"><span class="xr-pic"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span><span class="xr-name">${esc(it.name)}${it.qty ? `<span class="xr-qty">${esc(it.qty)}</span>` : ""}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else {
      h += `<div class="m-rows">${sec.items.map((it) => `<article class="ac pop"><span class="ac-disc"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
        <div class="ac-text"><h3>${esc(it.name)}</h3><p class="m-desc">${esc(it.desc)}</p><div class="ac-foot">${price(it.price)}</div></div></article>`).join("")}</div>`;
    }
    h += `</div></section>${red ? wave(true) : ""}`;
    body.insertAdjacentHTML("beforeend", h);
  });

  /* ---------- Açık / kapalı (Türkiye saati) ---------- */
  const status = $("#status");
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  const now = Number(p.hour) * 60 + Number(p.minute);
  const open = day !== 0 && now >= 660 && now < 1260;
  status.textContent = open ? "Açık · 21:00'e kadar" : day !== 0 && now < 660 ? "Kapalı · 11:00'de açılır" : `Kapalı · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  status.classList.toggle("open", open);

  /* ---------- Ürün penceresi (geri tuşu kapatır) ---------- */
  const sheet = $("#sheet");
  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    $("#sheetImg").src = ROOT + cut(it.img); $("#sheetImg").alt = it.name;
    $("#sheetName").textContent = it.name;
    $("#sheetPrice").innerHTML = `${it.price}<small>TL</small>`;
    $("#sheetDesc").textContent = it.desc;
    $("#sheetTags").innerHTML = `${it.badge ? `<span class="m-tag-var">${esc(it.badge)}</span>` : ""}${it.variants ? '<span class="m-tag-var">Smash 2 × 60 g</span><span class="m-tag-var">Klasik 120 g</span>' : ""}${hot(it)}`;
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, "");
  };
  body.addEventListener("click", (e) => { const b = e.target.closest("[data-item]"); if (b) openSheet(b.dataset.item); });
  $(".m-sheet-x").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });

  /* ---------- Bölüm sekmesi ve sekme başlığı ---------- */
  const chipEls = $$(".m-chip");
  const setActive = (id) => chipEls.forEach((c) => {
    const on = c.dataset.id === id; c.classList.toggle("active", on);
    if (on) chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.clientWidth) / 2, behavior: "smooth" });
  });
  const spy = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); }), { rootMargin: "-30% 0px -60% 0px" });
  $$(".ms").forEach((s) => spy.observe(s));
  let current = document.title;
  const titles = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { current = `MUST | ${en.target.dataset.title}`; if (!document.hidden) document.title = current; }
  }), { threshold: 0.3 });
  $$("[data-title]").forEach((el) => titles.observe(el));
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Burgeriniz bekliyor… | MUST" : current; });

  const curtain = $("#curtain");
  if (!ok) { // hareketsiz: perde yok, bağlantılar normal
    document.documentElement.classList.add("no-motion");
    return;
  }

  /* ---------- Hareket ---------- */
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const lenis = new Lenis({ anchors: { offset: -130 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Perde kalkar; tanıtıma dönerken iner
  // Perde yalnızca tanıtımdan geçişte kalkar; QR ile doğrudan açılınca hiç görünmez
  let fromIntro = false;
  try { fromIntro = sessionStorage.getItem("must-perde") === "1"; sessionStorage.removeItem("must-perde"); } catch (_) {}
  if (fromIntro) gsap.fromTo(curtain, { y: 0, yPercent: 0 }, { y: 0, yPercent: -100, duration: 0.7, ease: "power3.inOut", delay: 0.1 });
  else gsap.set(curtain, { y: 0, yPercent: -100 });
  $$("[data-go]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    try { sessionStorage.setItem("must-perde", "1"); } catch (_) {}
    gsap.fromTo(curtain, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.55, ease: "power3.inOut", onComplete: () => { location.href = a.href; } });
  }));
  addEventListener("pageshow", (e) => { if (e.persisted) gsap.set(curtain, { y: 0, yPercent: -100 }); });

  // Başlık "MENÜ" harf harf; bölüm başlıkları ekrana gelince
  document.fonts.ready.then(() => {
    $$(".split").forEach((el, i) => SplitText.create(el, {
      type: "words,chars", autoSplit: true,
      onSplit(self) {
        return gsap.from(self.chars, {
          yPercent: 90, opacity: 0, rotate: () => gsap.utils.random(-14, 14), duration: 0.7, stagger: 0.04, ease: "back.out(1.8)",
          delay: i === 0 ? 0.08 : 0,
          scrollTrigger: i === 0 ? undefined : { trigger: el, start: "top 88%", toggleActions: "play none none reverse" }
        });
      }
    }));
    ScrollTrigger.refresh();
  });
  gsap.from(".m-eyebrow, .m-tag, .m-ticket", { y: 24, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 0.15 });

  // Kartlar sırayla zıplayarak gelir
  ScrollTrigger.batch(".pop", {
    start: "top 94%",
    onEnter: (els) => gsap.from(els, { y: 50, scale: 0.92, opacity: 0, rotate: () => gsap.utils.random(-5, 5), duration: 0.65, stagger: 0.08, ease: "back.out(1.6)", overwrite: true })
  });
  // Bölüm numaraları döner
  $$(".ms-no").forEach((n) => gsap.from(n, { scale: 0, rotate: -120, duration: 0.6, ease: "back.out(2)", scrollTrigger: { trigger: n, start: "top 90%" } }));
  // Burgerler tabaktan hafifçe yükselir
  $$(".mc-stage img").forEach((img) => gsap.fromTo(img, { y: 26 }, { y: -10, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: 1 } }));

  // Maskotlar sallanır, dalgalar akar
  $$("[data-float]").forEach((m, i) => gsap.to(m, { y: -12, rotate: `+=${i % 2 ? 6 : -6}`, duration: 1.5 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  $$(".wave svg").forEach((w, i) => gsap.to(w, { xPercent: -50, duration: 9 + i * 2, repeat: -1, ease: "none" }));

  // Şerit kaydırma hızına göre hızlanır
  const loop = gsap.to("#mq", { xPercent: -50, duration: 24, ease: "none", repeat: -1 });
  ScrollTrigger.create({ onUpdate(self) {
    const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 350);
    gsap.to(loop, { timeScale: boost * self.direction, duration: 0.25, overwrite: true });
    gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.25 });
  } });

  // Sekmeye dokununca yumuşak kaydırma
  chipEls.forEach((c) => c.addEventListener("click", (e) => { e.preventDefault(); lenis.scrollTo(c.getAttribute("href"), { offset: -130 }); }));

  addEventListener("load", () => ScrollTrigger.refresh());
})();
