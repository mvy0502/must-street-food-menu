(() => {
  "use strict";

  const ROOT = "../../";
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ---------- Simgeler ---------- */
  const flame = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const zoom = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';

  /* ---------- Parçalar ---------- */
  const price = (n) => `<span class="price"><span class="num">${n}</span><span class="cur">TL</span></span>`;
  const hot = (it) => (it.spicy ? `<span class="tag tag-hot">${flame}Acı</span>` : "");
  const sq = (src) => src.replace("img/", "img/sq/");
  // Bölüm başlıkları sırayla pembe ve camgöbeği yanar
  const tones = ["pink", "cyan", "amber", "cyan", "pink"];
  const glowCls = { pink: "", cyan: "g-cyan", amber: "g-amber" };

  const chips = $("chips"), body = $("menuBody");

  window.MENU.forEach((sec, si) => {
    const tone = tones[si % tones.length];
    const titleTone = tone === "amber" ? "pink" : tone;
    const g = glowCls[tone];
    const eager = si === 0;

    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);

    let html = `<section class="sec" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <header class="sec-head"><span class="sec-no" aria-hidden="true">${String(si + 1).padStart(2, "0")}</span>
      <h2 class="sec-title tube tube-${titleTone}" id="${sec.id}-t">${sec.title}</h2>
      <span class="sec-count">${sec.items.length} çeşit</span></header>`;
    // "2 × 60 g" gibi ölçüler satır sonunda bölünmesin
    if (sec.note) html += `<p class="sec-note">${sec.note.replace(/ × /g, "&nbsp;×&nbsp;").replace(/(\d) g\b/g, "$1&nbsp;g")}</p>`;

    if (sec.grid) {
      html += `<ul class="tiles">${sec.items.map((it) => `<li class="card tile rv ${g}">
          <span class="tile-stage"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <span class="name">${it.name}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="board rv">${sec.items.map((it) => `<li class="bx">
          <img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async">
          <span><span class="bx-name">${it.name}</span>${it.qty ? `<span class="bx-qty">${it.qty}</span>` : ""}</span>
          ${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.items.some((it) => it.img)) {
      html += `<div class="photos${sec.items.length === 2 ? " two" : ""}">${sec.items.map((it, i) => {
        const lead = !!it.badge;
        const img = lead
          ? `<img src="${ROOT}${it.img}" alt="" width="1200" height="896" fetchpriority="high" decoding="async">`
          : `<picture><source media="(min-width: 900px)" srcset="${ROOT}${it.img}" width="1200" height="896"><img src="${ROOT}${sq(it.img)}" alt="" width="240" height="240" ${eager ? "" : 'loading="lazy" '}decoding="async"></picture>`;
        return `<article class="card photo-card rv ${g}${lead ? " lead" : ""}" data-item="${sec.id}:${i}">
          <button class="media" type="button" aria-label="${it.name}: büyük fotoğraf">${img}<span class="media-zoom" aria-hidden="true">${zoom}</span></button>
          ${lead ? `<span class="stamp">${it.badge}</span>` : ""}
          <div class="photo-body"><h3 class="name">${it.name}</h3><p class="desc">${it.desc}</p>
          <div class="foot"><span class="foot-tags">${hot(it)}</span>${price(it.price)}</div></div></article>`;
      }).join("")}</div>`;
    } else {
      html += `<div class="rows">${sec.items.map((it) => `<article class="card row rv ${g}">
          <span class="spot"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <div class="row-body"><h3 class="name">${it.name}</h3><p class="desc">${it.desc}</p>
          <div class="foot"><span class="foot-tags">${hot(it)}</span>${price(it.price)}</div></div></article>`).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</section>");
  });

  /* ---------- Açık / kapalı (Türkiye saati) ---------- */
  const OPEN = 11 * 60, CLOSE = 21 * 60;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const workday = day !== 0;
  let open = false, text;
  if (workday && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> · 21:00'e kadar"; }
  else if (workday && now < OPEN) text = "<b>Kapalı</b> · 11:00'de açılır";
  else text = `<b>Kapalı</b> · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  const status = $("status");
  status.querySelector(".status-text").innerHTML = text;
  status.classList.toggle("open", open);
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) today.classList.add("today");

  /* ---------- Kategori çubuğu: hangi bölümdeyiz ---------- */
  const chipEls = Array.from(chips.children);
  let current = "";
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    chipEls.forEach((c) => {
      const on = c.dataset.id === id;
      c.classList.toggle("active", on);
      if (on) {
        c.setAttribute("aria-current", "true");
        const left = c.offsetLeft - (chips.clientWidth - c.offsetWidth) / 2;
        chips.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
      } else c.removeAttribute("aria-current");
    });
  };
  const sections = Array.from(document.querySelectorAll(".sec"));
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
  }, { rootMargin: "-25% 0px -60% 0px" });
  sections.forEach((s) => spy.observe(s));
  // Sayfanın başında (ilk bölüme gelmeden) ilk sekme seçili kalsın
  const topCheck = () => { if (sections[0].getBoundingClientRect().top > innerHeight * 0.25) setActive(sections[0].id); };
  addEventListener("scroll", topCheck, { passive: true });
  topCheck();
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) setActive(c.dataset.id);
  });

  /* ---------- Neon başlık yanması, kartların belirmesi ve ortadaki kartın ışığı ---------- */
  if (reduce || !("IntersectionObserver" in window)) {
    sections.forEach((s) => s.classList.add("on"));
    document.querySelectorAll(".rv").forEach((el) => el.classList.add("in"));
  } else {
    const power = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("on"); power.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    sections.forEach((s) => power.observe(s));
    const rv = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".rv").forEach((el) => rv.observe(el));
  }
  // Telefonda kaydırırken ekranın ortasından geçen kartın neon çerçevesi yanar
  if ("IntersectionObserver" in window && matchMedia("(hover: none)").matches) {
    const lit = new IntersectionObserver((ents) => {
      ents.forEach((en) => en.target.classList.toggle("lit", en.isIntersecting));
    }, { rootMargin: "-46% 0px -46% 0px" });
    document.querySelectorAll(".card").forEach((c) => lit.observe(c));
  }

  /* ---------- Ürün penceresi ---------- */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<button class="sheet-close" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <img class="sheet-img" alt="" width="1200" height="896">
    <div class="sheet-body"><div class="sheet-top"><h2 class="name" id="sheetTitle"></h2><span class="sheet-price"></span></div>
    <p class="desc"></p><p class="sheet-note"></p><div class="sheet-tags"></div></div>`;
  document.body.appendChild(sheet);

  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const sec = window.MENU.find((s) => s.id === sid);
    const it = sec.items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    img.src = ROOT + it.img;
    img.alt = it.name;
    sheet.querySelector(".name").textContent = it.name;
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
    sheet.querySelector(".desc").textContent = it.desc;
    sheet.querySelector(".sheet-note").textContent = it.variants ? "Smash (2 × 60 g) ya da Klasik (120 g) olarak hazırlanır; fiyat aynıdır." : "";
    sheet.querySelector(".sheet-tags").innerHTML = (it.badge ? `<span class="tag tag-sig">${it.badge}</span>` : "") + hot(it);
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, ""); // telefonun geri tuşu pencereyi kapatsın
  };
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // arka plana dokununca kapanır
  body.addEventListener("click", (e) => {
    const card = e.target.closest("[data-item]");
    if (card) openSheet(card.dataset.item);
  });
})();
