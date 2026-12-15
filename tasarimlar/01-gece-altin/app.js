(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Menü sayfası (/menu/) bir alt klasörde: görseller kök klasörden okunur
  const ROOT = document.body.dataset.root || "";

  /* ======================================================================
     Ana sayfa sahnesi: sahneye dokunmak (bilgisayarda tekerlek ya da ok tuşu da)
     burger videosunu baştan sona oynatır. Telefonda kaydırma yakalanmaz, sayfa
     doğal kayar; bilgisayarda en üstte yukarı kaydırınca başa dönülür.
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
      scene.classList.toggle("tap", !reduce && !playing && step === 0);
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

    addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (!dir || !wants(dir)) return;
      e.preventDefault();
      go(dir);
    });
    // Sahnenin herhangi bir yerine dokunmak burgeri hazırlar (yazıdaki bağlantılar hariç)
    scene.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      forward();
    });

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
  const flame = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const price = (n) => `<span class="price">${n}<span class="cur">TL</span></span>`;
  // Smash/Klasik seçeneği bölüm notunda düz yazıyla durur; etiket yalnızca "Acı" için
  const tags = (it) => `<div class="tags">${it.spicy ? `<span class="tag tag-hot">${flame}Acı</span>` : ""}</div>`;
  // Arka planı olmayan görseller tabağa oturur; ilk ekrandaki fotoğraflar hemen yüklenir
  const plate = (src, cls = "") => `<span class="plate ${cls}"><img src="${ROOT}${src}" alt="" loading="lazy" decoding="async"></span>`;
  // Satırlarda 240 px kare kopya (≈9 KB) kullanılır; büyük fotoğraf imza kartında ve ürün penceresinde
  const photo = (src, alt) => `<img src="${ROOT}${src}" alt="${alt}" fetchpriority="high" decoding="async">`;
  const small = (src, alt) => `<img src="${ROOT}${src.replace("img/", "img/sq/")}" alt="${alt}" width="104" height="104" decoding="async">`;

  const chips = $("chips"), body = $("menuBody");
  window.MENU.forEach((sec, si) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);
    let html = `<section class="msec" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <header class="msec-head"><span class="msec-no">${String(si + 1).padStart(2, "0")}</span><h3 id="${sec.id}-t">${sec.title}</h3><span class="msec-count">${sec.items.length} çeşit</span></header>`;
    if (sec.note) html += `<p class="msec-note">${sec.note}</p>`;
    if (sec.grid) {
      html += `<ul class="tiles">${sec.items.map((it) => `<li class="tile">${plate(it.thumb)}<span class="tile-text"><span class="tile-name">${it.name}</span>${price(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="xlist">${sec.items.map((it) => `<li class="xrow">${plate(it.thumb, "sm")}<span class="x-name">${it.name}</span><span class="x-lead" aria-hidden="true"></span>${it.qty ? `<span class="x-qty">${it.qty}</span>` : ""}${price(it.price)}</li>`).join("")}</ul>`;
    } else {
      const lead = sec.items.find((it) => it.badge);
      if (lead) {
        html += `<article class="feature">
          <div class="feature-media">${photo(lead.img, lead.name)}<span class="stamp">${lead.badge}</span>
            <div class="feature-cap item-top"><h4>${lead.name}</h4>${price(lead.price)}</div></div>
          <div class="feature-body"><p class="desc">${lead.desc}</p>${tags(lead)}</div>
        </article>`;
      }
      // Satırda ad tam genişlikte; fiyat ve acı etiketi en altta (Smash/Klasik bölüm notunda yazıyor)
      html += `<div class="items">${sec.items.filter((it) => it !== lead).map((it) => `<article class="item"${it.img ? ` data-item="${sec.id}:${sec.items.indexOf(it)}" tabindex="0" role="button" aria-label="${it.name}, büyük fotoğrafı aç"` : ""}>
          ${it.img ? `<div class="item-media">${small(it.img, it.name)}</div>` : plate(it.thumb)}
          <div class="item-text"><h4>${it.name}</h4><p class="desc">${it.desc}</p>
          <div class="item-foot">${it.spicy ? `<span class="tag tag-hot">${flame}Acı</span>` : "<span></span>"}${price(it.price)}</div></div></article>`).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</section>");
  });

  /* Fotoğraflı ürüne dokununca alttan açılan pencere: büyük fotoğraf, içerik, fiyat */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<button class="sheet-close" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <img class="sheet-img" alt=""><div class="sheet-body"><div class="item-top"><h4 id="sheetTitle"></h4><span class="sheet-price"></span></div><p class="desc"></p><div class="sheet-tags"></div></div>`;
  document.body.appendChild(sheet);
  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    sheet.querySelector(".sheet-img").src = ROOT + it.img;
    sheet.querySelector(".sheet-img").alt = it.name;
    sheet.querySelector("h4").textContent = it.name;
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
    sheet.querySelector(".desc").textContent = it.desc;
    sheet.querySelector(".sheet-tags").innerHTML = tags(it);
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, ""); // telefonun geri tuşu pencereyi kapatsın
  };
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  body.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item]");
    if (el) openSheet(el.dataset.item);
  });
  body.addEventListener("keydown", (e) => {
    const el = e.target.closest("[data-item]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openSheet(el.dataset.item); }
  });
  sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // arka plana dokununca kapanır

  /* Çalışma saatleri (Google Haritalar kaydı): Pazartesi–Cumartesi 11:00–21:00, pazar kapalı.
     Saat Türkiye saatine göre hesaplanır. */
  const OPEN = 11 * 60, CLOSE = 21 * 60;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const workday = (d) => d !== 0;
  let open = false, text;
  if (workday(day) && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> · 21:00'e kadar"; }
  else if (workday(day) && now < OPEN) text = "<b>Kapalı</b> · 11:00'de açılır";
  else text = `<b>Kapalı</b> · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  const status = $("status");
  if (status) { status.innerHTML = text; status.classList.toggle("open", open); }
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) today.classList.add("today");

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
