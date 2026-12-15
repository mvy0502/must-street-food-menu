(() => {
  "use strict";

  const ROOT = "../../";
  const MENU = window.MENU || [];
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Yardımcılar ---------- */
  const price = (n) => `<span class="price">${n}<span class="cur">TL</span></span>`;
  const hot = (it) => (it.spicy ? `<span class="hot"><svg class="ic" aria-hidden="true"><use href="#i-flame"/></svg>Acı</span>` : "");
  const eyebrow = (t, cls = "") => `<p class="eyebrow ${cls}"><span class="orn" aria-hidden="true"></span><span class="txt">${t}</span><span class="orn" aria-hidden="true"></span></p>`;
  // Çok kelimeli başlıkta son kelime italik ("Tavuk <em>Burger</em>")
  const heading = (t) => t.replace(/ (\S+)$/, " <em>$1</em>");
  const cut = (src) => src.replace("img/", "img/cut/");
  // "2 × 60 g" gibi ölçüler satır sonunda bölünmesin
  const keep = (t) => t.replace(/ × /g, '\u00a0<span class="times">×</span>\u00a0').replace(/(\d) g\b/g, "$1\u00a0g");

  /* ---------- Menü ---------- */
  const chips = $("chips");
  const body = $("menuBody");

  MENU.forEach((sec, si) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${sec.title}</a>`);
    const tone = si % 2 ? "green" : "cream";
    let h = `<section class="sec ${tone}" id="${sec.id}" aria-labelledby="${sec.id}-t"><div class="inner">
      <header class="sec-head rv">${eyebrow(`${sec.items.length} çeşit`)}
        <h2 id="${sec.id}-t">${heading(sec.title)}</h2>
        <div class="divider" aria-hidden="true"><span></span></div>
        ${sec.note ? `<p class="note">${keep(sec.note)}</p>` : ""}
      </header>`;

    if (sec.grid) {
      h += `<ul class="cellar">${sec.items.map((it) => `<li class="bottle rv">
          <span class="niche"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
          <span class="b-name">${it.name}</span>${price(it.price)}</li>`).join("")}</ul>`;
    } else if (sec.compact) {
      h += `<ul class="extras">${sec.items.map((it) => `<li class="extra rv">
          <h3 class="x-name">${it.name}${it.qty ? `<span class="x-qty">${it.qty}</span>` : ""}</h3>${price(it.price)}</li>`).join("")}</ul>`;
    } else {
      const sig = sec.items.find((it) => it.badge);
      if (sig) {
        const i = sec.items.indexOf(sig);
        h += `<article class="signature rv" data-item="${sec.id}:${i}">
          <button class="arch" type="button" aria-label="${sig.name} fotoğrafını büyüt"><span class="arch-frame">
            <img src="${ROOT}${cut(sig.img)}" alt="${sig.name}" loading="lazy" decoding="async"></span></button>
          ${eyebrow(sig.badge)}
          <h3>${sig.name}</h3><p class="desc">${sig.desc}</p>${hot(sig)}
          <div>${price(sig.price)}</div>
        </article>`;
      }
      h += `<div class="dishes">${sec.items.filter((it) => it !== sig).map((it) => {
        const i = sec.items.indexOf(it);
        const media = it.img
          ? `<button class="pic cut" type="button" aria-label="${it.name} fotoğrafını büyüt"><img src="${ROOT}${cut(it.img)}" alt="${it.name}" loading="lazy" decoding="async"></button>`
          : `<span class="pic cut"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>`;
        return `<article class="dish rv"${it.img ? ` data-item="${sec.id}:${i}"` : ""}>${media}
          <div class="dish-text"><div class="dish-head"><h3>${it.name}</h3>${price(it.price)}</div>
          ${it.desc ? `<p class="desc">${it.desc}</p>` : ""}${hot(it)}</div></article>`;
      }).join("")}</div>`;
    }

    // Alerjen notu menünün sonunda, son bölümün içinde
    if (si === MENU.length - 1) {
      h += `<p class="allergen rv"><span class="divider" aria-hidden="true"><span></span></span>Alerjen ve içerik bilgisi için lütfen ekibimize danışın.</p>`;
    }
    body.insertAdjacentHTML("beforeend", h + "</div></section>");
  });

  /* ---------- Fotoğraf penceresi ---------- */
  const sheet = document.createElement("dialog");
  sheet.className = "sheet cream";
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  sheet.innerHTML = `<div class="sheet-in">
      <button class="sheet-close" type="button" aria-label="Kapat"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button>
      <span class="arch"><span class="arch-frame"><img class="sheet-img" alt=""></span></span>
      <div class="sheet-eyebrow"></div>
      <h2 id="sheetTitle"></h2><p class="desc"></p><div class="sheet-tags"></div><div class="sheet-price"></div>
    </div>`;
  document.body.appendChild(sheet);

  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    img.src = ROOT + cut(it.img);
    img.alt = it.name;
    sheet.querySelector(".sheet-eyebrow").innerHTML = eyebrow(it.badge || MENU.find((s) => s.id === sid).title);
    sheet.querySelector("#sheetTitle").textContent = it.name;
    sheet.querySelector(".desc").textContent = it.desc;
    sheet.querySelector(".sheet-tags").innerHTML = hot(it);
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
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
    if (el) openSheet(el.dataset.item);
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
    if (!id || id === current) return;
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

  /* ---------- Sakin belirme: ilk ekrandakiler hemen, aşağıdakiler kaydırınca ---------- */
  const rv = Array.from(document.querySelectorAll(".rv"));
  if (!reduce && "IntersectionObserver" in window) {
    const later = rv.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
    rv.forEach((el) => { if (!later.includes(el)) el.classList.add("in"); });
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    later.forEach((el) => io.observe(el));
  }
})();
