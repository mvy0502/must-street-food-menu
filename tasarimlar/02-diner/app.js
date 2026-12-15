(() => {
  "use strict";

  const ROOT = "../../";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  document.documentElement.classList.add("js");

  // Kesilmiş burger görsellerinin gerçek ölçüleri (yer ayırmak için)
  const CUT = {
    "must-burger": [683, 617], "truffle-burger": [755, 577], "chilli-burger": [800, 516],
    "must-chicken": [900, 559], "must-seoul": [752, 587]
  };
  const slug = (src) => src.split("/").pop().replace(".webp", "");
  const cutImg = (src, alt, eager) => {
    const [w, h] = CUT[slug(src)] || [800, 600];
    return `<img src="${ROOT}img/cut/${slug(src)}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  };
  // Sayı ile birimi aynı satırda tutar: "2 × 60 g", "120 g", "5 adet"
  const nb = (t) => t.replace(/(\d) × (\d)/g, "$1&nbsp;×&nbsp;$2").replace(/(\d) (g|adet)(?=[\s),.]|$)/g, "$1&nbsp;$2");
  const thumbImg = (src) => `<img src="${ROOT}${src}" alt="" loading="lazy" decoding="async">`;

  const flame = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const star = '<svg viewBox="0 0 40 40" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M20 0l4.6 15.4L40 20l-15.4 4.6L20 40l-4.6-15.4L0 20l15.4-4.6z"/></svg>';
  const cur = '<span class="cur">TL</span>';
  const sticker = (n) => `<span class="sticker"><span class="sticker-in"><b>${n}</b>${cur}</span></span>`;
  const pill = (n) => `<span class="price-pill"><b>${n}</b>${cur}</span>`;
  const hot = (it) => (it.spicy ? `<span class="hot">${flame}Acı</span>` : "");
  const hit = (key, name) => `<button class="hit" type="button" data-item="${key}" aria-label="${name}: büyük görsel ve içerik"></button>`;

  const PLATES = ["p-mint", "p-mustard", "p-rose"];
  const track = $("pillsTrack"), body = $("menuBody");

  window.MENU.forEach((sec, si) => {
    track.insertAdjacentHTML("beforeend",
      `<a class="pill" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);

    let h = `<section class="zone ${si % 2 ? "zone--cream" : "zone--mint"} msec" id="${sec.id}" aria-labelledby="${sec.id}-t"><div class="wrap">
      <header class="sec-head"><span class="sec-no" aria-hidden="true">${si + 1}</span><h2 id="${sec.id}-t">${sec.title}</h2><span class="sec-count">${sec.items.length} çeşit</span></header>`;
    if (sec.note) h += `<p class="sec-note">${nb(sec.note)}</p>`;

    if (sec.grid) {
      h += `<ul class="sodas">${sec.items.map((it) => `<li class="soda reveal">
        <span class="soda-plate">${thumbImg(it.thumb)}</span>
        <span class="soda-name">${it.name}</span>${pill(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      h += `<div class="check reveal"><div class="check-head" aria-hidden="true"><span>Ürün</span><span>Fiyat</span></div>
        <ul class="check-list">${sec.items.map((it) => `<li class="xrow">
          <span class="xthumb">${thumbImg(it.thumb)}</span>
          <span class="xname">${it.name}${it.qty ? `<span class="xqty">${nb(it.qty)}</span>` : ""}</span>
          <span class="xprice"><b>${it.price}</b>${cur}</span></li>`).join("")}</ul></div>`;
    } else if (sec.items.some((it) => it.img)) {
      const lead = sec.items.find((it) => it.badge);
      if (lead) {
        const k = `${sec.id}:${sec.items.indexOf(lead)}`;
        h += `<article class="feat reveal">
          <div class="feat-plate">
            <span class="gingham">${cutImg(lead.img, lead.name, true)}</span>
            <span class="ribbon">${star}${lead.badge}</span>
            ${sticker(lead.price)}
          </div>
          <div class="feat-text"><h3>${lead.name}</h3><p class="desc">${nb(lead.desc)}</p>${hot(lead) ? `<div class="tags">${hot(lead)}</div>` : ""}</div>
          ${hit(k, lead.name)}
        </article>`;
      }
      h += `<div class="dishes">${sec.items.filter((it) => it !== lead).map((it, i) => {
        const k = `${sec.id}:${sec.items.indexOf(it)}`;
        return `<article class="dish reveal">
          <div class="plate ${PLATES[(i + si) % PLATES.length]}">${cutImg(it.img, it.name, si === 0)}${sticker(it.price)}</div>
          <div class="dish-text"><h3>${it.name}</h3><p class="desc">${nb(it.desc)}</p>${hot(it) ? `<div class="tags">${hot(it)}</div>` : ""}</div>
          ${hit(k, it.name)}
        </article>`;
      }).join("")}</div>`;
    } else {
      h += `<div class="snacks">${sec.items.map((it) => `<article class="snack reveal">
          <span class="snack-plate">${thumbImg(it.thumb)}</span>
          <div class="snack-text"><h3>${it.name}</h3><p class="desc">${nb(it.desc)}</p>${pill(it.price)}</div>
        </article>`).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", h + "</div></section>" +
      (si < window.MENU.length - 1 ? '<div class="checker" aria-hidden="true"></div>' : ""));
  });

  /* Ürün penceresi: büyük görsel, içerik, fiyat. X, arka plan, Esc ve telefonun geri tuşu kapatır. */
  const sheet = $("sheet");
  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    const [w, h] = CUT[slug(it.img)] || [800, 600];
    img.src = `${ROOT}img/cut/${slug(it.img)}.webp`;
    img.width = w; img.height = h; img.alt = it.name;
    sheet.querySelector(".sheet-sticker").innerHTML = `<span class="sticker-in"><b>${it.price}</b>${cur}</span>`;
    $("sheetTitle").textContent = it.name;
    sheet.querySelector(".sheet-desc").textContent = it.desc;
    const tags = [];
    if (it.badge) tags.push(`<span class="ribbon ribbon--flat">${star}${it.badge}</span>`);
    if (it.spicy) tags.push(hot(it));
    if (it.variants) tags.push('<span class="var"><b>Smash</b> 2 × 60 g</span><span class="var"><b>Klasik</b> 120 g</span>');
    sheet.querySelector(".sheet-tags").innerHTML = tags.join("");
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, "");
  };
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  body.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item]");
    if (el) openSheet(el.dataset.item);
  });

  /* Açık/kapalı durumu: Pazartesi–Cumartesi 11:00–21:00, pazar kapalı (Türkiye saati) */
  const OPEN = 11 * 60, CLOSE = 21 * 60;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  let open = false, text;
  if (day !== 0 && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> · 21:00'e kadar"; }
  else if (day !== 0 && now < OPEN) text = "<b>Kapalı</b> · 11:00'de açılır";
  else text = `<b>Kapalı</b> · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  const status = $("status");
  status.querySelector(".status-text").innerHTML = text;
  status.classList.add(open ? "is-open" : "is-closed");
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) today.classList.add("today");

  /* Kategori çubuğu: dokununca bölüme yapışkan çubuğun altından kayar; kaydırırken geçerli bölüm yanar */
  const nav = $("pills");
  const pills = Array.from(track.children);
  const sections = Array.from(document.querySelectorAll(".msec"));
  let current = "";
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    pills.forEach((p) => {
      const on = p.dataset.id === id;
      p.classList.toggle("active", on);
      if (on) {
        p.setAttribute("aria-current", "true");
        track.scrollTo({ left: p.offsetLeft - (track.clientWidth - p.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      } else p.removeAttribute("aria-current");
    });
  };
  track.addEventListener("click", (e) => {
    const a = e.target.closest(".pill");
    if (!a) return;
    e.preventDefault();
    const sec = $(a.dataset.id);
    const top = sec.getBoundingClientRect().top + scrollY - nav.offsetHeight + 1;
    scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    setActive(a.dataset.id);
    history.replaceState(history.state, "", `#${a.dataset.id}`);
  });

  const topZone = document.querySelector(".top-zone");
  const visible = new Set();
  let spy;
  const buildSpy = () => {
    if (spy) spy.disconnect();
    visible.clear();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      const first = sections.find((s) => visible.has(s));
      if (first) setActive(first.id);
      else if (visible.has(topZone)) setActive(sections[0].id); // sayfanın başına dönülünce ilk bölüm
    }, { rootMargin: `-${nav.offsetHeight + 8}px 0px -55% 0px` });
    sections.forEach((s) => spy.observe(s));
    spy.observe(topZone);
  };
  setActive(sections[0].id);
  buildSpy();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(buildSpy, 200); });

  /* Kartlar ekrana girerken yukarı kayar, fiyat etiketi sallanarak yapışır */
  const items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
  } else {
    const rv = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        rv.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach((el) => rv.observe(el));
  }
})();
