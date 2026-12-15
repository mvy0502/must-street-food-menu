(() => {
  "use strict";

  const ROOT = "../../";
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* ---------- Simgeler ---------- */
  const flame = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  /* ---------- Parçalar ---------- */
  const price = (n) => `<span class="price"><span class="num">${n}</span><span class="cur">TL</span></span>`;
  const tags = (it) => `<div class="tags">${it.spicy ? `<span class="tag">${flame}Acı</span>` : ""}</div>`;
  const cut = (src) => src.replace("img/", "img/cut/");
  // "2 × 60 g" gibi ölçüler satır sonunda bölünmesin
  const keep = (html) => html.replace(/ × /g, "&nbsp;×&nbsp;").replace(/(\d) g\b/g, "$1&nbsp;g");

  const chips = $("chips"), body = $("menuBody");
  const total = window.MENU.reduce((n, s) => n + s.items.length, 0);
  $("summary").textContent = `${window.MENU.length} bölüm · ${total} çeşit`;

  window.MENU.forEach((sec, si) => {
    const lazy = si === 0 ? "" : ' loading="lazy"';
    chips.insertAdjacentHTML("beforeend", `<a class="tab" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);

    let html = `<section class="sec" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <header class="sec-head"><h2 class="sec-title" id="${sec.id}-t">${sec.title}</h2><span class="sec-count">${sec.items.length} çeşit</span></header>`;
    if (sec.note) html += `<p class="sec-note">${keep(sec.note)}</p>`;

    if (sec.grid) {
      html += `<ul class="drinks">${sec.items.map((it) => `<li class="drink rv">
          <span class="tile"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <span class="drink-body"><span class="name">${it.name}</span><br>${price(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="extras">${sec.items.map((it) => `<li class="ex rv">
          <span class="tile"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <span><span class="ex-name">${it.name}</span>${it.qty ? `<span class="ex-qty">${it.qty}</span>` : ""}</span>
          ${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.items.some((it) => it.img)) {
      html += `<div class="dishes${sec.items.length === 2 ? " two" : ""}">${sec.items.map((it, i) => `<article class="dish rv" data-item="${sec.id}:${i}">
          <button class="tile" type="button" aria-label="${it.name}: büyük görsel"><img src="${ROOT}${cut(it.img)}" alt=""${lazy} decoding="async"><span class="zoom" aria-hidden="true">${plus}</span></button>
          ${it.badge ? `<span class="badge">${it.badge}</span>` : ""}
          <div class="dish-body"><div class="dish-top"><h3 class="name">${it.name}</h3>${price(it.price)}</div>
          <p class="desc">${it.desc}</p>${tags(it)}</div></article>`).join("")}</div>`;
    } else {
      html += `<div class="list">${sec.items.map((it) => `<article class="li rv">
          <span class="tile"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <div><div class="li-top"><h3 class="name">${it.name}</h3>${price(it.price)}</div>
          <p class="desc">${it.desc}</p>${tags(it)}</div></article>`).join("")}</div>`;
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

  /* ---------- Sekmeler: hangi bölümdeyiz ---------- */
  const tabEls = Array.from(chips.children);
  let current = "";
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    tabEls.forEach((t) => {
      const on = t.dataset.id === id;
      t.classList.toggle("active", on);
      if (on) {
        t.setAttribute("aria-current", "true");
        chips.scrollTo({ left: t.offsetLeft - (chips.clientWidth - t.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      } else t.removeAttribute("aria-current");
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
    const t = e.target.closest(".tab");
    if (t) setActive(t.dataset.id);
  });

  /* ---------- Görünce belirme ---------- */
  const rvEls = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rvEls.forEach((el) => el.classList.add("in"));
  } else {
    const rv = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rvEls.forEach((el) => rv.observe(el));
  }

  /* ---------- Ürün penceresi ---------- */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<button class="sheet-close" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <div class="tile"><img alt=""></div>
    <div class="sheet-body"><div class="dish-top"><h2 class="name" id="sheetTitle"></h2><span class="sheet-price"></span></div>
    <p class="desc"></p><p class="sheet-note"></p><div class="sheet-tags"></div></div>`;
  document.body.appendChild(sheet);

  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".tile img");
    img.src = ROOT + cut(it.img);
    img.alt = it.name;
    sheet.querySelector(".name").textContent = it.name;
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
    sheet.querySelector(".desc").textContent = it.desc;
    sheet.querySelector(".sheet-note").textContent = it.variants ? "Smash (2 × 60 g) ya da Klasik (120 g) olarak hazırlanır; fiyat aynıdır." : "";
    sheet.querySelector(".sheet-tags").innerHTML = (it.badge ? `<span class="tag">${it.badge}</span>` : "") + (it.spicy ? `<span class="tag">${flame}Acı</span>` : "");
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
