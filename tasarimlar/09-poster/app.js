(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ROOT = "../../";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const flame = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2c1 3.5-1.5 5-1.5 7.5 0 1.2.8 2 1.8 2 1.4 0 2.2-1.3 1.7-3.2C16.5 10 18 12.4 18 15a6 6 0 0 1-12 0c0-3.6 2.6-5.6 4-7.4C11.2 6 12 4.3 12 2z"/></svg>';
  const star = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 1.5l2.4 6.3 6.6-1.9-3.9 5.6 3.9 5.6-6.6-1.9L12 21.5l-2.4-6.3-6.6 1.9 3.9-5.6L3 5.9l6.6 1.9z"/></svg>';

  // Fiyat: tam sayı, yanında daha küçük "TL"
  const price = (n, cls = "price") => `<span class="${cls}"><span class="n">${n}</span> <span class="cur">TL</span></span>`;
  // Yuvarlak çıkartmalar: "İmza" ve yazılı "Acı" (yalnız simge değil)
  const stickers = (it) =>
    (it.badge ? `<span class="sticker st-sig" style="--r:-12deg">${esc(it.badge)}</span>` : "") +
    (it.spicy ? `<span class="sticker st-hot" style="--r:9deg">${flame}<span>Acı</span></span>` : "");
  // Arkadaki dev yazı: ürünü ayıran kelime (MUST ve BURGER dışındaki), yoksa ilk kelime
  const ghostWord = (name) => name.split(" ").find((w) => w !== "MUST" && w !== "BURGER") || name.split(" ")[0];
  // Kesik burger görsellerinin gerçek ölçüleri: yer önceden ayrılır, sayfa zıplamaz
  const DIM = { "must-burger": [683, 617], "truffle-burger": [755, 577], "chilli-burger": [800, 516], "must-chicken": [900, 559], "must-seoul": [752, 587] };
  const tilt = (i) => ["-1.6deg", "1.3deg", "-0.7deg", "1.8deg"][i % 4];

  /* Kayan şerit */
  const words = ["Smash burger", "Tavuk burger", "Good food", "Good mood", "Şehitkamil · Gaziantep", "Afiyet olsun"];
  const run = words.map((w) => `<span>${w}</span>${star}`).join("");
  $("mq").innerHTML = `<div class="mq-run">${run}</div><div class="mq-run">${run}</div>`;

  const chips = $("chips"), body = $("menuBody");
  let eager = true;

  window.MENU.forEach((sec, si) => {
    const theme = si % 2 ? "red" : "cream";
    chips.insertAdjacentHTML("beforeend", `<a class="chip" href="#${sec.id}" data-id="${sec.id}">${esc(sec.title)}</a>`);

    let html = `<section class="sec ${theme}" id="${sec.id}" aria-labelledby="${sec.id}-t"><div class="sec-in">
      <header class="sec-head">
        <span class="sec-no" aria-hidden="true">${String(si + 1).padStart(2, "0")}</span>
        <h2 class="title stk" id="${sec.id}-t">${esc(sec.title)}</h2>
        ${sec.note ? `<p class="note">${sec.note}</p>` : ""}
      </header>`;

    if (sec.items.some((it) => it.img)) {
      // Burgerler: büyük, arka planı olmayan burger dev yazının üstüne biner
      html += `<div class="pcards">${sec.items.map((it, i) => {
        const img = it.img.replace("img/", "img/cut/");
        const [w, h] = DIM[img.split("/").pop().replace(".webp", "")] || [800, 600];
        // İlk burger hemen, diğerleri ekrana yaklaşınca yüklenir (aşağıdaki gözlemci)
        const src = eager ? `src="${ROOT}${img}" fetchpriority="high"` : `data-src="${ROOT}${img}"`;
        eager = false;
        return `<article class="pcard pop" style="--t:${tilt(i + si)}">
          <div class="stage">
            <span class="ghost" aria-hidden="true" style="--gl:${ghostWord(it.name).length}">${esc(ghostWord(it.name))}</span>
            <img class="cut" ${src} alt="" width="${w}" height="${h}" decoding="async">
            <div class="stickers">${stickers(it)}</div>
          </div>
          <div class="cap">
            <h3 class="pname">${esc(it.name)}</h3>
            <p class="desc">${esc(it.desc)}</p>
          </div>
          ${price(it.price, "pprice")}
        </article>`;
      }).join("")}</div>`;
    } else if (sec.grid) {
      // İçecekler: kutu kutu çıkartma kartlar
      html += `<ul class="tiles">${sec.items.map((it, i) => `<li class="tile pop ${i % 2 ? "t-red" : "t-mus"}" style="--t:${tilt(i + 1)}">
        <span class="tile-pic"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
        <span class="tile-txt"><span class="tile-name">${esc(it.name)}</span>${price(it.price)}</span></li>`).join("")}</ul>`;
    } else if (sec.compact) {
      // Ekstralar: tek panoda kısa satırlar
      html += `<div class="board pop" style="--t:-0.6deg"><ul class="xrows">${sec.items.map((it) => `<li class="xrow">
        <span class="x-pic"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
        <span class="x-name">${esc(it.name)}${it.qty ? ` <span class="qty">${esc(it.qty)}</span>` : ""}</span>
        ${price(it.price)}</li>`).join("")}</ul></div>`;
    } else {
      // Aperatifler: yuvarlak tabakta görsel, yanında ad, içerik ve fiyat
      html += `<div class="hcards">${sec.items.map((it, i) => `<article class="hcard pop" style="--t:${tilt(i + 2)}">
        <span class="disc"><img src="${ROOT}${it.thumb}" alt="" loading="lazy" decoding="async"></span>
        <div class="htxt"><h3 class="hname">${esc(it.name)}</h3><p class="desc">${esc(it.desc)}</p>${price(it.price, "price hprice")}</div>
      </article>`).join("")}</div>`;
    }
    body.insertAdjacentHTML("beforeend", html + "</div></section>");
  });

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

  /* Kaydırırken bulunulan bölüm çubukta işaretlenir */
  const chipEls = Array.from(chips.children);
  const setActive = (id) => chipEls.forEach((c) => {
    const on = c.dataset.id === id;
    c.classList.toggle("active", on);
    if (on) {
      c.setAttribute("aria-current", "true");
      chips.scrollTo({ left: c.offsetLeft - (chips.clientWidth - c.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    } else c.removeAttribute("aria-current");
  });
  if (chipEls[0]) chipEls[0].classList.add("active");
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
  }, { rootMargin: "-22% 0px -62% 0px" });
  document.querySelectorAll(".sec").forEach((s) => spy.observe(s));

  /* Büyük burger görselleri ekrana 900 px kala yüklenir */
  const lazy = Array.from(document.querySelectorAll("img[data-src]"));
  const fetchImg = (img) => { img.src = img.dataset.src; img.removeAttribute("data-src"); };
  if ("IntersectionObserver" in window) {
    const lio = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { fetchImg(en.target); lio.unobserve(en.target); }
    }), { rootMargin: "900px 0px" });
    lazy.forEach((img) => lio.observe(img));
  } else lazy.forEach(fetchImg);

  /* İlk ekranın altındaki kartlar görünür alana girince yerine oturur, çıkartmalar sallanır.
     İlk ekrandakiler olduğu gibi kalır. */
  if (!reduce) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.remove("pre");
        en.target.classList.add("wob");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".pop, .sec-head").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("pre");
      io.observe(el);
    });
  }
})();
