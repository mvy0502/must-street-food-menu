(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Menü sayfası (/menu/) bir alt klasörde: görseller kök klasörden okunur
  const ROOT = document.body.dataset.root || "";

  /* ======================================================================
     Ana sayfa sahnesi: tek parmak hareketi (kaydırma, tekerlek, ok tuşu)
     burger videosunu baştan sona oynatır. Video bitince sayfa normal kayar ve
     menüye inilir; en üstte yukarı kaydırınca başa dönülür.
     Video gerçek video olarak oynar (telefonun video çözücüsü), kare kare değil.
     ====================================================================== */
  const scene = $("scene");
  if (scene) {
    // Malzeme adları: videoda düşmeye başladığı saniye
    const STEPS = [
      { at: 0, name: "Iceberg" },
      { at: 0.85, name: "Domates" },
      { at: 1.5, name: "Smash köfte" },
      { at: 2.4, name: "Cheddar" },
      { at: 3.3, name: "Karamelize soğan, turşu" },
      { at: 4.7, name: "Brioche ekmek" }
    ];
    const BUILT = 5.6; // burgerin tamamlandığı saniye; sonrası dönüş çekimi
    const vid = $("vid");
    const ghost = $("ghost"), heroCopy = $("heroCopy"), hint = $("hint");
    const stepBox = $("step"), stepNo = $("stepNo"), stepName = $("stepName");
    const outro = $("outro"), topbar = $("topbar");

    let step = 0, playing = false, lastLabel = -1;
    function overlays() {
      const away = playing || step === 1;
      heroCopy.classList.toggle("away", away);
      ghost.classList.toggle("away", away);
      hint.classList.toggle("on", !playing && step === 0);
      outro.classList.toggle("on", !playing && step === 1);
      stepBox.classList.toggle("on", playing && vid.currentTime < BUILT - 0.25);
      let k = 0;
      for (let i = 0; i < STEPS.length; i++) if (vid.currentTime >= STEPS[i].at) k = i;
      if (k !== lastLabel) {
        lastLabel = k;
        stepNo.textContent = `${String(k + 1).padStart(2, "0")} / ${String(STEPS.length).padStart(2, "0")}`;
        stepName.textContent = STEPS[k].name;
      }
    }
    function finish() { playing = false; step = 1; overlays(); }
    function forward() {
      if (playing || step === 1) return;
      playing = true;
      lastLabel = -1;
      overlays();
      const p = vid.play();
      if (p && p.catch) p.catch(() => { // oynatılamazsa doğrudan bitmiş burgeri göster
        if (vid.duration) vid.currentTime = vid.duration;
        finish();
      });
    }
    function back() {
      if (playing || step === 0) return;
      vid.pause();
      vid.currentTime = 0;
      step = 0;
      overlays();
    }
    function go(dir) { if (dir > 0) forward(); else back(); }
    vid.addEventListener("ended", finish);
    // Burger tamamlanınca yazı çıkar ve sayfa serbest kalır; dönüş arkada sürer
    vid.addEventListener("timeupdate", () => {
      if (playing && vid.currentTime >= BUILT) finish(); else overlays();
    });

    // Sahne yalnızca sayfa en üstteyken hareketi yakalar; video bitince sayfa serbest kayar
    const atTop = () => scrollY <= 4;
    const wants = (dir) => !reduce && (playing || (atTop() && (dir > 0 ? step === 0 : step === 1)));

    let lastWheel = 0;
    addEventListener("wheel", (e) => {
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      const now = performance.now();
      const fresh = now - lastWheel > 220; // dokunmatik yüzeyin kayma devamı yeni hareket sayılmaz
      lastWheel = now;
      if (!wants(dir)) return;
      e.preventDefault();
      if (fresh) go(dir);
    }, { passive: false });

    let ty = null, fired = false;
    addEventListener("touchstart", (e) => { ty = e.touches[0].clientY; fired = false; }, { passive: true });
    addEventListener("touchmove", (e) => {
      if (ty === null) return;
      const dy = ty - e.touches[0].clientY;
      const dir = Math.sign(dy);
      if (!dir || !wants(dir)) return;
      e.preventDefault();
      if (!fired && Math.abs(dy) > 18) { fired = true; go(dir); }
    }, { passive: false });
    addEventListener("touchend", () => { ty = null; }, { passive: true });

    addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (!dir || !wants(dir)) return;
      e.preventDefault();
      go(dir);
    });
    hint.addEventListener("click", forward);

    addEventListener("scroll", () => {
      topbar.classList.toggle("solid", scrollY > innerHeight * 0.5);
    }, { passive: true });

    if (reduce) {
      document.documentElement.classList.add("reduce");
      vid.poster = "video/end.jpg";
      vid.preload = "none";
      step = 1;
    }
    overlays();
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
