(() => {
  "use strict";

  const ROOT = "../../";
  const MENU = window.MENU || [];
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Yardımcılar ---------- */
  const FLAME = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const TILT = [-2.2, 1.8, -1.2, 2.6, -1.7, 1.1, -2.6, 1.5];
  const tilt = (i) => TILT[i % TILT.length];
  const price = (n) => `<span class="price">${n} <span class="cur">TL</span></span>`;
  const hot = (it) => (it.spicy ? `<span class="hot">${FLAME}<span>Acı</span></span>` : "");
  const line = (it, tag = "h3") =>
    `<div class="line"><${tag} class="name">${it.name}</${tag}><span class="lead" aria-hidden="true"></span>${price(it.price)}</div>${it.qty ? `<span class="qty">${it.qty}</span>` : ""}`;
  // "2 × 60 g" gibi ölçüler satır sonunda bölünmesin
  const keep = (t) => t.replace(/ × /g, "\u00a0×\u00a0").replace(/(\d) g\b/g, "$1\u00a0g");

  /* ---------- Menü ---------- */
  const chips = $("chips");
  const body = $("menuBody");
  const pad = (n) => String(n).padStart(2, "0");

  MENU.forEach((sec, si) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);

    let h = `<section class="sec" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <header class="sec-head rv"><p class="sec-meta"><span>${pad(si + 1)} / ${pad(MENU.length)}</span><span class="rule" aria-hidden="true"></span><span>${sec.items.length} çeşit</span></p>
      <h2 id="${sec.id}-t">${sec.title}</h2></header>`;
    if (sec.note) h += `<p class="slip rv"><span class="tape" aria-hidden="true"></span>${keep(sec.note)}</p>`;

    if (sec.grid) {
      h += `<ul class="tags">${sec.items.map((it, i) => `<li class="tag rv" style="--r:${tilt(i) * 0.9}deg;--twine:${i % 2 ? -16 : 14}deg"><span class="tag-body">
          <img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async">
          <span class="tag-name">${it.name}</span>${price(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      h += `<ul class="xlist">${sec.items.map((it) => `<li class="xrow rv">
          <img class="x-img" src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"><div class="x-text">${line(it, "h3")}</div></li>`).join("")}</ul>`;
    } else {
      const sig = sec.items.find((it) => it.badge);
      h += `<div class="items${sig ? " has-sig" : ""}">`;
      sec.items.forEach((it, i) => {
        const key = `${sec.id}:${i}`;
        if (it === sig) {
          h += `<article class="sig rv" data-item="${key}">
            <button class="print print-lg" type="button" style="--r:-1.8deg" aria-label="${it.name} fotoğrafını büyüt">
              <span class="tape tape-l" aria-hidden="true"></span><span class="tape tape-r" aria-hidden="true"></span>
              <img src="${ROOT}${it.img}" width="1200" height="896" alt="${it.name}" loading="lazy" decoding="async">
              <span class="stamp" aria-hidden="true">${it.badge}</span>
            </button>
            ${line(it)}<p class="desc">${it.desc}</p>${hot(it)}
            <span class="visually-hidden">${it.badge}</span>
          </article>`;
        } else if (it.img) {
          h += `<article class="row rv" data-item="${key}">
            <button class="print print-sm" type="button" style="--r:${tilt(i + si)}deg" aria-label="${it.name} fotoğrafını büyüt">
              <span class="tape" aria-hidden="true"></span>
              <img src="${ROOT}${it.img}" width="1200" height="896" alt="${it.name}" loading="lazy" decoding="async">
            </button>
            <div class="row-text">${line(it)}<p class="desc">${it.desc}</p>${hot(it)}</div>
          </article>`;
        } else {
          h += `<article class="row cut rv">
            <img class="cut-img" src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async" style="--r:${tilt(i + 3) * 1.4}deg">
            <div class="row-text">${line(it)}${it.desc ? `<p class="desc">${it.desc}</p>` : ""}${hot(it)}</div>
          </article>`;
        }
      });
      h += `</div>`;
    }
    body.insertAdjacentHTML("beforeend", h + "</section>");
  });

  /* ---------- Fotoğraf penceresi ---------- */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<div class="sheet-paper">
      <button class="sheet-close" type="button" aria-label="Kapat"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button>
      <figure class="print print-lg" style="--r:-1.2deg"><span class="tape tape-l" aria-hidden="true"></span><span class="tape tape-r" aria-hidden="true"></span>
        <img class="sheet-img" width="1200" height="896" alt=""><span class="sheet-stamp"></span></figure>
      <div class="line"><h2 class="name" id="sheetTitle"></h2><span class="lead" aria-hidden="true"></span><span class="sheet-price"></span></div>
      <p class="desc"></p><div class="sheet-tags"></div>
    </div>`;
  document.body.appendChild(sheet);

  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    img.src = ROOT + it.img;
    img.alt = it.name;
    sheet.querySelector(".sheet-stamp").innerHTML = it.badge ? `<span class="stamp">${it.badge}</span>` : "";
    sheet.querySelector(".print").classList.toggle("print-plain", !it.badge);
    sheet.querySelector("#sheetTitle").textContent = it.name;
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
    sheet.querySelector(".desc").textContent = it.desc;
    sheet.querySelector(".sheet-tags").innerHTML = hot(it);
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, ""); // telefonun geri tuşu pencereyi kapatsın
  };
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  body.addEventListener("click", (e) => {
    const el = e.target.closest("[data-item]");
    if (el && !e.target.closest("a")) openSheet(el.dataset.item);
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
  if (workday && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> <span class=\"nw\">· 21:00'e kadar</span>"; }
  else if (workday && now < OPEN) text = "<b>Kapalı</b> <span class=\"nw\">· 11:00'de açılır</span>";
  else text = `<b>Kapalı</b> <span class="nw">· ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de</span>`;
  $("statusText").innerHTML = text;
  $("status").classList.toggle("open", open);
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) today.classList.add("today");

  /* ---------- Kategori şeridi: bulunulan bölüm ---------- */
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
        chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
      } else c.removeAttribute("aria-current");
    });
  };
  const secs = Array.from(document.querySelectorAll(".sec"));
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
  }, { rootMargin: "-30% 0px -60% 0px" });
  secs.forEach((s) => spy.observe(s));
  chips.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) setActive(c.dataset.id);
  });
  setActive(secs[0] && secs[0].id);

  /* ---------- Görünür olunca belirme ---------- */
  // İlk ekranda görünenler beklemeden yerinde durur; yalnızca aşağıdakiler kaydırınca belirir
  const rv = Array.from(document.querySelectorAll(".rv"));
  if (!reduce && "IntersectionObserver" in window) {
    const later = rv.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
    rv.forEach((el) => { if (!later.includes(el)) el.classList.add("in", "now"); });
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    later.forEach((el) => io.observe(el));
  }
})();
