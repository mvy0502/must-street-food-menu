/* MUST · 11. seçenek: Crav tarzı hareket katmanı
   Kullanılan API'ler: assets-src/PLAN-hareket.md, Aşama 0 (GSAP 3.15.1, ScrollTrigger, SplitText, Lenis 1.3.30). */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // ?statik: hareketsiz son hali (ekran görüntüsü ve karşılaştırma küçük resmi için)
  const still = new URLSearchParams(location.search).has("statik");
  const ok = !reduce && !still && window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis;

  /* ---------- Açık / kapalı (Türkiye saati) ---------- */
  const status = $("#status");
  if (status) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    const now = Number(p.hour) * 60 + Number(p.minute);
    const work = day !== 0, open = work && now >= 660 && now < 1260;
    status.textContent = open ? "Açık · 21:00'e kadar" : work && now < 660 ? "Kapalı · 11:00'de açılır" : `Kapalı · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
    status.classList.toggle("open", open);
  }

  /* ---------- Sekme başlığı bölüme göre değişir ---------- */
  const base = "MUST";
  let current = document.title;
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (en.isIntersecting) { current = `${base} | ${en.target.dataset.title}`; if (!document.hidden) document.title = current; }
    });
  }, { threshold: 0.35 });
  $$("[data-title]").forEach((el) => io.observe(el));
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "Burgeriniz bekliyor… | MUST" : current;
  });

  /* ---------- Üst çubuk kaydırınca zemin alır ---------- */
  const topBar = $(".bar");
  const solid = () => topBar.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", solid, { passive: true }); solid();

  /* ---------- Video: dokununca oynar ---------- */
  const vid = $("#vid"), play = $("#play");
  if (vid && play) {
    play.addEventListener("click", () => { play.hidden = true; vid.play().catch(() => { play.hidden = false; }); });
    vid.addEventListener("ended", () => { play.lastChild.textContent = " Tekrar izleyin"; play.hidden = false; });
  }

  const loader = $("#loader");
  if (!ok) { // Hareket yok: her şey baştan görünür, bağlantılar normal çalışır
    root.classList.add("no-motion");
    if (loader) loader.remove();
    document.body.classList.remove("is-loading");
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ---------- Yumuşak kaydırma (Lenis + ScrollTrigger) ---------- */
  const lenis = new Lenis({ anchors: { offset: -80 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  /* ---------- Sayfa geçişi: perde iner, sonra sayfa değişir ---------- */
  const curtain = $("#curtain");
  $$("[data-go]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    try { sessionStorage.setItem("must-perde", "1"); } catch (_) {} // menü sayfası perdeyi yalnız bu geçişte kaldırır
    gsap.fromTo(curtain, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.55, ease: "power3.inOut", onComplete: () => { location.href = a.href; } });
  }));
  addEventListener("pageshow", () => gsap.set(curtain, { y: 0, yPercent: 100 })); // geri tuşuyla dönünce perde kalkık olsun

  /* ---------- Açılış: burger katman katman kurulur ---------- */
  const layers = [".lb-bottom", ".lb-lettuce", ".lb-tomato", ".lb-patty", ".lb-cheese", ".lb-top"].map((s) => $(s));
  const lines = ["Ekmekler kızarıyor…", "Marul, domates…", "Köfteler ızgarada…", "Köfteler ızgarada…", "Cheddar eriyor…", "Burgeriniz hazır!"];
  const text = $("#loaderText"), bar = $("#loaderBar");
  gsap.set(layers, { y: -240, opacity: 0 });
  const intro = gsap.timeline({ onComplete: start });
  intro.to(bar, { width: "100%", duration: 1.55, ease: "none" }, 0);
  layers.forEach((l, i) => {
    intro.to(l, { y: 0, opacity: 1, duration: 0.36, ease: "bounce.out" }, 0.08 + i * 0.22)
      .call(() => { text.textContent = lines[i]; }, null, 0.08 + i * 0.22);
  });
  intro.to(".lb", { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }, ">-0.05");
  intro.call(heroIn, null, ">");
  intro.to(loader, { yPercent: -100, duration: 0.65, ease: "power3.inOut" }, "<");
  loader.addEventListener("click", () => intro.timeScale(10)); // dokununca hızla biter (geri çağrılar çalışır)
  // Açılış animasyonu oturum başına bir kez uzun oynar; sonraki girişlerde hızla geçer
  let seen = false;
  try { seen = sessionStorage.getItem("must-acilis") === "1"; sessionStorage.setItem("must-acilis", "1"); } catch (_) {}
  if (seen) intro.timeScale(12);

  function start() {
    loader.remove();
    document.body.classList.remove("is-loading");
    lenis.start();
    ScrollTrigger.refresh();
  }

  /* ---------- Hero: burger düşer, sonra kaydırmayla yazının üstüne biner ---------- */
  function heroIn() {
    gsap.timeline({ delay: 0.2 })
      .from(".ht", { yPercent: 70, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power4.out" })
      .from("#heroBurger", { y: -420, rotate: -20, scale: 0.6, duration: 0.85, ease: "bounce.out" }, "-=0.45")
      .from(".sticker", { scale: 0, rotate: 60, duration: 0.5, stagger: 0.1, ease: "back.out(2)" }, "-=0.45")
      .from(".hero-sides p", { y: 40, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, "-=0.35");
  }
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })
    .to("#heroBurger", { y: () => innerHeight * 0.22, scale: 1.22, rotate: -5, ease: "none" }, 0)
    .to(".ht-1", { xPercent: -22, ease: "none" }, 0)
    .to(".ht-2", { xPercent: 22, ease: "none" }, 0)
    .to(".st-a", { rotate: -50, y: -70, ease: "none" }, 0)
    .to(".st-b", { rotate: 60, y: 90, ease: "none" }, 0);

  /* ---------- Dev yazılar harf harf belirir ---------- */
  document.fonts.ready.then(() => {
    $$(".split").forEach((el) => {
      SplitText.create(el, {
        type: "words,chars", // kelimeler bölünmez, harfler tek tek gelir
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.chars, {
            yPercent: 90, rotate: () => gsap.utils.random(-14, 14), opacity: 0,
            duration: 0.7, stagger: 0.035, ease: "back.out(1.8)",
            scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" }
          });
        }
      });
    });
    ScrollTrigger.refresh();
  });

  /* ---------- Maskotlar: içeri zıplar, sonra hafifçe sallanır ---------- */
  $$("[data-float]").forEach((m, i) => {
    gsap.from(m, { scale: 0, rotate: i % 2 ? 40 : -40, duration: 0.8, ease: "back.out(2.2)", scrollTrigger: { trigger: m, start: "top 92%" } });
    gsap.to(m, { y: -14, rotate: `+=${i % 2 ? 6 : -6}`, duration: 1.4 + i * 0.25, yoyo: true, repeat: -1, ease: "sine.inOut" });
  });

  /* ---------- Eğik kartlar: kaydırınca kayar ve düzelir ---------- */
  $$(".tcard").forEach((card, i) => {
    const r = parseFloat(getComputedStyle(card).getPropertyValue("--r")) || 0;
    gsap.fromTo(card, { y: 90, rotate: r * 2.2 }, { y: -20 - i * 12, rotate: r, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom 20%", scrub: 1 } });
  });

  /* ---------- Tavuk burger: büyüyerek gelir ---------- */
  gsap.fromTo(".chicken-img", { scale: 0.6, rotate: -14, y: 60 }, { scale: 1, rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: ".chicken", start: "top bottom", end: "center center", scrub: 1 } });
  gsap.from(".chicken-text, .video-card", { y: 60, opacity: 0, duration: 0.8, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".chicken-text", start: "top 85%" } });

  /* ---------- Dalgalar akar ---------- */
  $$(".wave svg").forEach((w, i) => gsap.to(w, { xPercent: -50, duration: 9 + i * 2, repeat: -1, ease: "none" }));

  /* ---------- Şerit: kaydırma hızına ve yönüne göre hızlanır ---------- */
  const loop = gsap.to("#mq", { xPercent: -50, duration: 24, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate(self) {
      const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 350);
      gsap.to(loop, { timeScale: boost * self.direction, duration: 0.25, overwrite: true });
      gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.25 });
    }
  });

  /* ---------- Kartlar ve bilgi kutuları sırayla girer ---------- */
  ScrollTrigger.batch(".foot-info p, .foot-act a, .ticket", {
    start: "top 92%",
    onEnter: (els) => gsap.from(els, { y: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" })
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
