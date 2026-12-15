(() => {
  "use strict";

  const ROOT = "../../";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  document.documentElement.classList.add("js");

  const CUT = {
    "must-burger": [683, 617], "truffle-burger": [755, 577], "chilli-burger": [800, 516],
    "must-chicken": [900, 559], "must-seoul": [752, 587]
  };
  const slug = (src) => src.split("/").pop().replace(".webp", "");
  // Sayı ile birimi aynı satırda tutar: "2 × 60 g", "120 g", "5 adet"
  const nb = (t) => t.replace(/(\d) × (\d)/g, "$1&nbsp;×&nbsp;$2").replace(/(\d) (g|adet)(?=[\s),.]|$)/g, "$1&nbsp;$2");
  const two = (n) => String(n).padStart(2, "0");

  const flame = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const price = (n, cls = "") => `<span class="price ${cls}"><b>${n}</b><span class="cur">TL</span></span>`;
  const hot = (it) => (it.spicy ? `<span class="hot">${flame}Acı</span>` : "");
  const hit = (key, name) => `<button class="hit" type="button" data-item="${key}" aria-label="${name}: büyük fotoğraf ve içerik"></button>`;
  const cut = (src, alt, eager) => {
    const [w, h] = CUT[slug(src)];
    return `<img src="${ROOT}img/cut/${slug(src)}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async"${eager ? "" : ' loading="lazy"'}>`;
  };
  const thumb = (src) => `<img src="${ROOT}${src}" alt="" loading="lazy" decoding="async">`;

  const track = $("navTrack"), body = $("menuBody");

  window.MENU.forEach((sec, si) => {
    track.insertAdjacentHTML("beforeend",
      `<a class="chip" href="#${sec.id}" data-id="${sec.id}"><span class="chip-no" aria-hidden="true">${two(si + 1)}</span>${sec.title}</a>`);

    let h = `<section class="sec msec" id="${sec.id}" aria-labelledby="${sec.id}-t"><div class="wrap">
      <header class="bar"><span class="bar-no" aria-hidden="true">${two(si + 1)}</span><h2 id="${sec.id}-t">${sec.title}</h2><span class="bar-count">${sec.items.length} çeşit</span></header>`;
    if (sec.note) h += `<p class="note box">${nb(sec.note)}</p>`;

    if (sec.grid) {
      h += `<ul class="tiles">${sec.items.map((it) => `<li class="tile box reveal">
          <span class="tile-ph">${thumb(it.thumb)}</span>
          <span class="tile-name">${it.name}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      h += `<ul class="table box reveal">${sec.items.map((it) => `<li class="trow">
          <span class="tthumb">${thumb(it.thumb)}</span>
          <span class="tname">${it.name}${it.qty ? `<span class="tqty">${nb(it.qty)}</span>` : ""}</span>
          ${price(it.price, "price--sm")}</li>`).join("")}</ul>`;
    } else {
      const lead = sec.items.find((it) => it.badge);
      if (lead) {
        const [w, hh] = CUT[slug(lead.img)];
        h += `<article class="feat box reveal">
          <div class="feat-ph"><img src="${ROOT}img/cut/${slug(lead.img)}.webp" alt="${lead.name}" width="${w}" height="${hh}" fetchpriority="high" decoding="async">
            <span class="stamp">${lead.badge}</span></div>
          <div class="feat-tx"><h3>${lead.name}</h3><p class="desc">${nb(lead.desc)}</p>
            <div class="item-foot">${hot(lead)}${price(lead.price, "price--lg")}</div></div>
          ${hit(`${sec.id}:${sec.items.indexOf(lead)}`, lead.name)}
        </article>`;
      }
      const cls = sec.items.length === 4 ? "grid grid--4" : "grid grid--2";
      h += `<div class="${cls}">${sec.items.filter((it) => it !== lead).map((it) => `<article class="item box reveal${it.img ? " item--photo" : ""}">
          <div class="ph">${it.img ? cut(it.img, it.name, si === 0) : thumb(it.thumb)}</div>
          <div class="tx"><h3>${it.name}</h3><p class="desc">${nb(it.desc)}</p>
            <div class="item-foot">${hot(it)}${price(it.price)}</div></div>
          ${it.img ? hit(`${sec.id}:${sec.items.indexOf(it)}`, it.name) : ""}
        </article>`).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", h + "</div></section>");
  });

  /* Ürün penceresi: büyük fotoğraf, içerik, fiyat. X, arka plan, Esc ve telefonun geri tuşu kapatır. */
  const sheet = $("sheet");
  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    img.src = ROOT + it.img;
    img.alt = it.name;
    $("sheetTitle").textContent = it.name;
    sheet.querySelector(".sheet-desc").textContent = it.desc;
    const tags = [];
    if (it.badge) tags.push(`<span class="stamp stamp--flat">${it.badge}</span>`);
    if (it.spicy) tags.push(hot(it));
    if (it.variants) tags.push('<span class="var"><b>Smash</b> 2&nbsp;×&nbsp;60&nbsp;g</span><span class="var"><b>Klasik</b> 120&nbsp;g</span>');
    sheet.querySelector(".sheet-tags").innerHTML = tags.join("");
    sheet.querySelector(".sheet-price").innerHTML = price(it.price, "price--lg");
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
  const nav = $("nav");
  const chips = Array.from(track.children);
  const sections = Array.from(document.querySelectorAll(".msec"));
  const hero = document.querySelector(".hero");
  let current = "";
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    chips.forEach((c) => {
      const on = c.dataset.id === id;
      c.classList.toggle("active", on);
      if (on) {
        c.setAttribute("aria-current", "true");
        track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      } else c.removeAttribute("aria-current");
    });
  };
  track.addEventListener("click", (e) => {
    const a = e.target.closest(".chip");
    if (!a) return;
    e.preventDefault();
    const sec = $(a.dataset.id);
    scrollTo({ top: sec.getBoundingClientRect().top + scrollY - nav.offsetHeight + 1, behavior: reduce ? "auto" : "smooth" });
    setActive(a.dataset.id);
    history.replaceState(history.state, "", `#${a.dataset.id}`);
  });

  const visible = new Set();
  let spy;
  const buildSpy = () => {
    if (spy) spy.disconnect();
    visible.clear();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      const first = sections.find((s) => visible.has(s));
      if (first) setActive(first.id);
      else if (visible.has(hero)) setActive(sections[0].id); // sayfanın başına dönülünce ilk bölüm
    }, { rootMargin: `-${nav.offsetHeight + 8}px 0px -55% 0px` });
    sections.forEach((s) => spy.observe(s));
    spy.observe(hero);
  };
  setActive(sections[0].id);
  buildSpy();
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(buildSpy, 200); });

  /* Kayan şerit: yarısı ekran genişliğini dolduracak kadar çoğaltılır, sonra iki eş yarıya bölünür */
  const fillMarquees = () => document.querySelectorAll(".marquee-track").forEach((t) => {
    const set = t.dataset.set || (t.dataset.set = t.innerHTML);
    let half = set;
    t.innerHTML = half;
    while (t.scrollWidth < innerWidth + 120) { half += set; t.innerHTML = half; }
    t.innerHTML = half + half;
    t.style.animationDuration = `${Math.round(t.scrollWidth / 2 / 48)}s`;
  });
  fillMarquees();
  let mw = innerWidth;
  addEventListener("resize", () => { if (innerWidth > mw) { mw = innerWidth; fillMarquees(); } });

  /* Kartlar ekrana girerken gölgesine "oturur" */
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
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.1 });
    items.forEach((el) => rv.observe(el));
  }
})();
