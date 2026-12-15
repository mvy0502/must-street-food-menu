(() => {
  "use strict";

  const MENU = window.MENU || [];
  const ROOT = "../../";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  /* ---------- Parçalar ---------- */
  const chili = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M15.6 6.1c.2-1.6 1.2-2.9 2.7-3.5l.6 1.4c-.8.4-1.4 1-1.6 1.9 1.9.7 3 2.6 2.7 4.7-.8 5.6-6.3 10.4-14.4 10.9-.9 0-1.2-1.1-.5-1.6 4.2-2.4 6.7-5.9 7.4-9.8.4-2 1.5-3.4 3.1-4z"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M15.4 7.4c.9-.2 1.8 0 2.4.6"/></svg>';
  const price = (n) => `<span class="price">${n}<span class="cur">TL</span></span>`;
  const hot = (it) => (it.spicy ? `<span class="hot">${chili}Acı</span>` : "");
  const cutSrc = (src) => ROOT + src.replace("img/", "img/cut/");
  // Sini: bakır tepsi ayrı katman (dönerek gelir), yemek üstünde ayrı katman (iner)
  const dish = (src, cls, eager) => `<span class="dish ${cls}" aria-hidden="true"><span class="plate"></span><img class="food" src="${src}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></span>`;

  /* ---------- Menü ---------- */
  const chips = $("chips"), body = $("menu");
  let eagerLeft = 2; // ilk ekrandaki iki burger görseli hemen yüklenir

  MENU.forEach((sec, si) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);

    let html = `<section class="sec" id="${sec.id}" aria-labelledby="${sec.id}-h">
      <header class="sec-head">
        <span class="sec-mark" aria-hidden="true"><span class="sec-no">${String(si + 1).padStart(2, "0")}</span></span>
        <h2 id="${sec.id}-h">${sec.title}</h2>
        <p class="sec-count">${sec.items.length} çeşit</p>
      </header>`;
    // "2 × 60 g" gibi ölçüler satır sonunda bölünmesin
    if (sec.note) html += `<p class="sec-note">${sec.note.replace(/ × /g, "\u00a0×\u00a0").replace(/(\d) g\b/g, "$1\u00a0g")}</p>`;

    if (sec.grid) {
      html += `<ul class="drinks">${sec.items.map((it) => `<li class="drink rv">
          ${dish(ROOT + it.thumb, "dish-can")}
          <span class="drink-name">${it.name}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      html += `<ul class="extras rv">${sec.items.map((it) => `<li class="ex">
          ${dish(ROOT + it.thumb, "dish-sm")}
          <span class="ex-text"><span class="ex-name">${it.name}</span>${it.qty ? `<span class="ex-qty">${it.qty}</span>` : ""}</span>
          ${price(it.price)}</li>`).join("")}</ul>`;
    } else {
      const lead = sec.items.find((it) => it.badge);
      if (lead) {
        html += `<article class="imza rv">
          <div class="rug">
            ${dish(cutSrc(lead.img), "dish-xl", eagerLeft-- > 0)}
            <span class="seal"><span>${lead.badge}</span></span>
          </div>
          <div class="imza-body">
            <h3>${lead.name}</h3>
            <p class="desc">${lead.desc}</p>
            <div class="card-foot">${hot(lead) || "<span></span>"}${price(lead.price)}</div>
          </div>
        </article>`;
      }
      html += `<div class="cards">${sec.items.filter((it) => it !== lead).map((it) => {
        const idx = sec.items.indexOf(it);
        const src = it.img ? cutSrc(it.img) : ROOT + it.thumb;
        const open = it.img ? ` data-item="${sec.id}:${idx}" tabindex="0" role="button" aria-label="${it.name}, ayrıntıları göster"` : "";
        return `<article class="card rv${it.img ? " card-photo" : ""}"${open}>
          ${dish(src, it.img ? "dish-burger" : "dish-side", it.img && eagerLeft-- > 0)}
          <div class="card-text">
            <h3>${it.name}</h3>
            <p class="desc">${it.desc}</p>
            <div class="card-foot">${hot(it) || "<span></span>"}${price(it.price)}</div>
          </div>
        </article>`;
      }).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</section>");
  });

  /* ---------- Ürün penceresi (fotoğraflı burgerler) ---------- */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<button class="sheet-x" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <div class="rug rug-sheet"><span class="dish dish-xl" aria-hidden="true"><span class="plate"></span><img class="food" alt=""></span></div>
    <div class="sheet-body"><h3 id="sheetTitle"></h3><p class="desc"></p><p class="sheet-var"></p><div class="card-foot"></div></div>`;
  document.body.appendChild(sheet);

  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const sec = MENU.find((s) => s.id === sid);
    const it = sec && sec.items[Number(i)];
    if (!it || typeof sheet.showModal !== "function") return;
    sheet.querySelector(".food").src = cutSrc(it.img);
    sheet.querySelector("h3").textContent = it.name;
    sheet.querySelector(".desc").textContent = it.desc;
    const v = sheet.querySelector(".sheet-var");
    v.innerHTML = it.variants ? "<b>Smash</b> (2 × 60 g) ya da <b>Klasik</b> (120 g) olarak hazırlanır." : "";
    v.hidden = !it.variants;
    sheet.querySelector(".card-foot").innerHTML = (hot(it) || "<span></span>") + price(it.price);
    sheet.showModal();
    history.pushState({ sheet: true }, ""); // telefonun geri tuşu pencereyi kapatsın
  };
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  sheet.querySelector(".sheet-x").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  body.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item]");
    if (el) openSheet(el.dataset.item);
  });
  body.addEventListener("keydown", (e) => {
    const el = e.target.closest("[data-item]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openSheet(el.dataset.item); }
  });

  /* ---------- Açık / kapalı (Türkiye saati) ---------- */
  const OPEN = 11 * 60, CLOSE = 21 * 60;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const workday = day !== 0;
  let open = false, text;
  if (workday && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> · 21:00'e kadar"; }
  else if (workday && now < OPEN) text = "<b>Kapalı</b> · 11:00'de açılır";
  else text = `<b>Kapalı</b> · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  $("statusText").innerHTML = text;
  $("status").classList.add(open ? "open" : "closed");
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) {
    today.classList.add("today");
    today.firstElementChild.insertAdjacentHTML("beforeend", '<em class="today-tag">Bugün</em>');
  }

  /* ---------- Kategori çubuğu: atlama ve bulunduğun bölüm ---------- */
  const nav = $("cats");
  const chipEls = Array.from(chips.children);
  const secs = Array.from(document.querySelectorAll(".sec"));
  let current = "";
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    chipEls.forEach((c) => {
      const on = c.dataset.id === id;
      c.classList.toggle("active", on);
      if (on) {
        c.setAttribute("aria-current", "true");
        if (chips.scrollWidth > chips.clientWidth) {
          chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
        }
      } else c.removeAttribute("aria-current");
    });
  };

  chips.addEventListener("click", (e) => {
    const a = e.target.closest(".chip");
    if (!a) return;
    e.preventDefault();
    const target = $(a.dataset.id);
    const y = target.getBoundingClientRect().top + scrollY - nav.offsetHeight - 10;
    setActive(a.dataset.id);
    scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
    history.replaceState(history.state, "", "#" + a.dataset.id);
  });

  const visible = new Set();
  let spy;
  const watch = () => {
    if (spy) spy.disconnect();
    visible.clear();
    spy = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      const first = secs.find((s) => visible.has(s));
      if (first) setActive(first.id);
      else if (secs[0].getBoundingClientRect().top > nav.offsetHeight) setActive(secs[0].id); // menünün üstündeyiz
    }, { rootMargin: `-${nav.offsetHeight + 40}px 0px -55% 0px` });
    secs.forEach((s) => spy.observe(s));
  };
  setActive(secs[0].id);
  watch();
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(watch, 200); });
  // Sayfanın sonunda son bölüm seçili kalsın
  addEventListener("scroll", () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) setActive(secs[secs.length - 1].id);
    nav.classList.toggle("stuck", nav.getBoundingClientRect().top <= 0);
  }, { passive: true });

  /* ---------- Görünürken beliren kartlar ---------- */
  // İlk ekranda zaten görünenler beklemeden durur; yalnızca kaydırınca gelenler belirir
  if (!reduce && "IntersectionObserver" in window) {
    const later = Array.from(document.querySelectorAll(".rv")).filter((el) => {
      if (el.getBoundingClientRect().top < innerHeight) { el.classList.add("in"); return false; }
      return true;
    });
    document.documentElement.classList.add("anim");
    const ro = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    later.forEach((el) => ro.observe(el));
  }
})();
