(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ROOT = "../../";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Fiyat: tam sayı, yanında daha küçük ve açık "TL"
  const price = (n) => `<span class="price">${n} <span class="cur">TL</span></span>`;
  // Acı işareti: yuvarlak "A"; ekran okuyucu "Acı" duyar, anlamı başta ve sonda açıklanır
  const diet = (it) => it.spicy ? `<span class="diet" title="Acı"><span aria-hidden="true">A</span><span class="sr">Acı</span></span>` : "";
  const sig = (it) => it.badge ? `<span class="sig">${esc(it.badge)}</span>` : "";

  const chips = $("chips"), body = $("menuBody");
  let first = true;

  window.MENU.forEach((sec) => {
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${esc(sec.title)}</a>`);

    let html = `<section class="sec" id="${sec.id}" aria-labelledby="${sec.id}-t">
      <header class="sec-head"><span class="orn" aria-hidden="true"><i></i></span><h2 id="${sec.id}-t">${esc(sec.title)}</h2>
      ${sec.note ? `<p class="sec-note">${sec.note}</p>` : ""}</header>`;

    if (sec.compact || sec.grid) {
      // Ekstralar ve içecekler: noktalı çizgiyle fiyata uzanan kısa satırlar
      html += `<ul class="list ${sec.grid ? "list-4" : "list-2"}">${sec.items.map((it) => `<li class="row">
        <span class="row-name">${esc(it.name)}${it.qty ? ` <span class="qty">${esc(it.qty)}</span>` : ""}</span>
        <span class="lead" aria-hidden="true"></span>${price(it.price)}</li>`).join("")}</ul>`;
    } else {
      const cols = sec.items.length === 3 ? "c3" : "c2";
      html += `<div class="items ${cols}">${sec.items.map((it, i) => {
        const photo = it.img
          ? `<button class="oval" type="button" data-key="${sec.id}:${i}" aria-label="${esc(it.name)}, büyük fotoğraf">
              <img src="${ROOT}${it.img.replace("img/", "img/sq/")}" alt="" width="240" height="240" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></button>`
          : "";
        if (it.img) first = false;
        return `<article class="item${it.img ? " has-photo" : ""}">${photo}
          <div class="item-txt">
            <h3 class="item-name"><span>${esc(it.name)}</span>${sig(it)}${diet(it)}</h3>${price(it.price)}
            ${it.desc ? `<p class="desc">${esc(it.desc)}</p>` : ""}
          </div></article>`;
      }).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</section>");
  });

  /* Fotoğraf penceresi: X, arka plan, Esc ve telefonun geri tuşuyla kapanır */
  const sheet = $("sheet");
  const openSheet = (key) => {
    const [sid, i] = key.split(":");
    const it = window.MENU.find((s) => s.id === sid).items[Number(i)];
    const img = sheet.querySelector(".sheet-img");
    img.src = ROOT + it.img;
    img.alt = it.name;
    $("sheetTitle").textContent = it.name;
    sheet.querySelector(".sheet-price").innerHTML = price(it.price);
    sheet.querySelector(".sheet-desc").textContent = it.desc || "";
    sheet.querySelector(".sheet-tags").innerHTML = sig(it) + (it.spicy ? `<span class="hot"><span class="diet" aria-hidden="true">A</span>Acı</span>` : "");
    if (typeof sheet.showModal !== "function") return;
    sheet.showModal();
    history.pushState({ sheet: true }, "");
  };
  // Kapatmanın her yolu geçmişten bir adım geri gider; pencereyi popstate kapatır
  const closeSheet = () => { if (history.state && history.state.sheet) history.back(); else sheet.close(); };
  addEventListener("popstate", () => { if (sheet.open) sheet.close(); });
  sheet.addEventListener("cancel", (e) => { e.preventDefault(); closeSheet(); }); // Esc
  sheet.addEventListener("close", () => { if (history.state && history.state.sheet) history.back(); });
  body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-key]");
    if (b) openSheet(b.dataset.key);
  });
  sheet.querySelector(".sheet-close").addEventListener("click", closeSheet);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(); });

  /* Çalışma durumu, Türkiye saatiyle: Pazartesi–Cumartesi 11:00–21:00, pazar kapalı */
  const OPEN = 11 * 60, CLOSE = 21 * 60;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  let open = false, text;
  if (day !== 0 && now >= OPEN && now < CLOSE) { open = true; text = "<b>Açık</b> · 21:00'e kadar"; }
  else if (day !== 0 && now < OPEN) text = "<b>Kapalı</b> · 11:00'de açılır";
  else text = `<b>Kapalı</b> · ${day === 6 ? "Pazartesi" : "Yarın"} 11:00'de`;
  $("statusText").innerHTML = text;
  $("status").classList.toggle("open", open);
  const today = document.querySelector(`.hours [data-days~="${day}"]`);
  if (today) today.classList.add("today");

  /* Kaydırırken bulunulan bölüm menü çubuğunda işaretlenir */
  const chipEls = Array.from(chips.children);
  const setActive = (id) => chipEls.forEach((c) => {
    const on = c.dataset.id === id;
    c.classList.toggle("active", on);
    if (on) {
      c.setAttribute("aria-current", "true");
      chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    } else c.removeAttribute("aria-current");
  });
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
  }, { rootMargin: "-22% 0px -62% 0px" });
  document.querySelectorAll(".sec").forEach((s) => spy.observe(s));

  // Menü çubuğu yapışınca altına ince gölge
  const nav = $("nav");
  const pin = new IntersectionObserver(([en]) => nav.classList.toggle("stuck", en.intersectionRatio < 1), { threshold: [1], rootMargin: "-1px 0px 0px 0px" });
  pin.observe(nav);

  if (chipEls[0]) chipEls[0].classList.add("active"); // sayfa açılınca ilk bölüm işaretli

  /* İlk ekranın altındaki ürünler görünür alana girerken yumuşakça belirir */
  if (!reduce) {
    const show = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.remove("pre"); show.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".sec-head, .item, .row").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("pre");
      show.observe(el);
    });
  }
})();
