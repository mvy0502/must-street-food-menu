// Menü verisi: MUST_Street_Food_Menu_Baski_A4.pdf (Aralık 2026). Fiyat değişince yalnızca burası güncellenir.
window.MENU = [
  {
    id: "burgerler",
    title: "Burgerler",
    note: "Her burger iki şekilde hazırlanır: Smash (2 × 60 g) ya da Klasik (120 g). İki seçeneğin fiyatı aynıdır.",
    items: [
      { name: "MUST BURGER", desc: "Dana eti, MUST sos, cheddar, salatalık turşusu, karamelize soğan, domates, iceberg", price: 400, img: "img/must-burger.webp", variants: true, badge: "İmza" },
      { name: "TRUFFLE BURGER", desc: "Dana eti, relish turşusu, cheddar, trüf mayonez, karamelize soğan", price: 440, img: "img/truffle-burger.webp", variants: true },
      { name: "CHILLI BURGER", desc: "Dana eti, jalapeño turşusu, cheddar, acı sos, iceberg", price: 400, img: "img/chilli-burger.webp", variants: true, spicy: true }
    ]
  },
  {
    id: "tavuk",
    title: "Tavuk Burger",
    items: [
      { name: "MUST CHICKEN", desc: "Çıtır tavuk, salatalık turşusu, MUST sos, cheddar, coleslaw", price: 300, img: "img/must-chicken.webp" },
      { name: "MUST SEOUL", desc: "Seoul soslu çıtır tavuk, acı sos, jalapeño turşusu, cheddar, iceberg", price: 300, spicy: true, thumb: "img/thumbs/must-seoul.webp" }
    ]
  },
  {
    id: "aperatifler",
    title: "Aperatifler",
    items: [
      { name: "MUST PATATES KIZARTMASI", desc: "MUST sos, 2 adet çıtır tavuk parçası, patates kızartması, salatalık turşusu", price: 200, thumb: "img/thumbs/loaded-fries.webp" },
      { name: "TAVUK PARÇALARI", desc: "5 adet çıtır tavuk parçası", price: 200, thumb: "img/thumbs/chicken-bites.webp" },
      { name: "MOZZARELLA STICK", desc: "4 adet mozzarella stick", price: 80, thumb: "img/thumbs/mozzarella.webp" },
      { name: "SOĞAN HALKASI", desc: "6 adet soğan halkası", price: 70, thumb: "img/thumbs/onion-ring.webp" }
    ]
  },
  {
    id: "ekstralar",
    title: "Ekstralar",
    compact: true,
    items: [
      { name: "İLAVE BURGER KÖFTESİ", qty: "60 g", price: 90, thumb: "img/thumbs/patty.webp" },
      { name: "İLAVE DİLİM BURGER PEYNİRİ", qty: "15 g", price: 30, thumb: "img/thumbs/cheddar.webp" },
      { name: "MUST SOS", qty: "25 g", price: 30, thumb: "img/thumbs/must-sos.webp" },
      { name: "BBQ SOS", qty: "25 g", price: 30, thumb: "img/thumbs/bbq-sos.webp" },
      { name: "ACI SOS", qty: "25 g", price: 30, thumb: "img/thumbs/aci-sos.webp" },
      { name: "BALLI HARDAL SOS", qty: "25 g", price: 30, thumb: "img/thumbs/balli-hardal.webp" },
      { name: "TRÜF MAYONEZ", qty: "25 g", price: 30, thumb: "img/thumbs/truf-mayonez.webp" }
    ]
  },
  {
    id: "icecekler",
    title: "İçecekler",
    grid: true,
    items: [
      { name: "COCA-COLA", price: 70, thumb: "img/thumbs/cola.webp" },
      { name: "FANTA", price: 70, thumb: "img/thumbs/fanta.webp" },
      { name: "ICE TEA", price: 70, thumb: "img/thumbs/ice-tea.webp" },
      { name: "AYRAN", price: 70, thumb: "img/thumbs/ayran.webp" },
      { name: "MEYVE SUYU", price: 70, thumb: "img/thumbs/meyve-suyu.webp" },
      { name: "MEYVELİ SODA", price: 70, thumb: "img/thumbs/meyveli-soda.webp" },
      { name: "SADE SODA", price: 70, thumb: "img/thumbs/sade-soda.webp" },
      { name: "SU", price: 70, thumb: "img/thumbs/su.webp" }
    ]
  }
];
