const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString("tr-TR") + " ₺";

// Resim yoksa kavanoz çizimi
const jar = c => `<svg viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
  <rect x="30" y="4" width="60" height="20" rx="5" fill="#3B2410"/><rect x="26" y="22" width="68" height="10" rx="4" fill="#5A3818"/>
  <path d="M22 40c0-8 6-10 12-10h52c6 0 12 2 12 10v88c0 11-8 18-18 18H40c-10 0-18-7-18-18z" fill="${c}"/>
  <path d="M30 44h8v84h-8z" fill="#fff" opacity=".28"/>
  <rect x="34" y="68" width="52" height="46" rx="8" fill="#FFF1C9"/>
  <text x="60" y="98" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="15" fill="#3B2410">Balemir</text>
  <circle cx="60" cy="82" r="3" fill="#4F6B3A"/></svg>`;
window.noImg = el => { el.parentElement.innerHTML = jar(el.dataset.c); };

// Yana kaydırmalı galeri bileşeni
function renderCarousel(slides, fallbackColor = "#F0A91F"){
  return `<div class="carousel">
    <div class="car-track">
      ${slides.map((s,i) => `<div class="car-slide"><img src="${s.src}" alt="${s.alt || ""}" data-c="${fallbackColor}" style="object-position:${s.pos || "center"}" loading="lazy" onerror="noImg(this)"></div>`).join("")}
    </div>
    <button class="car-btn prev" type="button" aria-label="Önceki resim">‹</button>
    <button class="car-btn next" type="button" aria-label="Sonraki resim">›</button>
    <div class="car-dots">
      ${slides.map((_,i) => `<button class="car-dot${i===0?" on":""}" type="button" data-i="${i}" aria-label="${i+1}. resim"></button>`).join("")}
    </div>
  </div>`;
}

function bindCarousels(scope = document){
  scope.querySelectorAll(".carousel").forEach(car => {
    const track = car.querySelector(".car-track");
    const dots = [...car.querySelectorAll(".car-dot")];
    if(!track || track.dataset.bound) return;
    track.dataset.bound = "1";
    const go = idx => {
      const w = track.clientWidth || 1;
      const n = Math.max(0, Math.min(dots.length - 1, idx));
      track.scrollTo({left: n * w, behavior: "smooth"});
    };
    car.querySelector(".prev").addEventListener("click", () => {
      const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
      go(i <= 0 ? dots.length - 1 : i - 1);
    });
    car.querySelector(".next").addEventListener("click", () => {
      const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
      go(i >= dots.length - 1 ? 0 : i + 1);
    });
    dots.forEach((d,i) => d.addEventListener("click", () => go(i)));
    track.addEventListener("scroll", () => {
      const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
      dots.forEach((d,idx) => d.classList.toggle("on", idx === i));
    }, {passive:true});
  });
}

// ===== Ürünler =====
let cart = JSON.parse(localStorage.getItem("balemir-cart") || "{}");
let filter = "all";
const suzmeProducts = products.filter(p => p.type === "suzme");
let selectedBulkId = suzmeProducts[0]?.id || 1;

function renderProducts(){
  $("#grid").innerHTML = products.filter(p => filter === "all" || p.type === filter).map((p,i) => {
    const media = p.imgs
      ? renderCarousel(p.imgs.map(item => ({...item, alt: p.name})), p.color)
      : `<img src="${p.img || `images/urun-${p.id}.jpg`}" alt="${p.name}" data-c="${p.color}" style="object-position:${p.pos || "center"}" loading="lazy" onerror="noImg(this)">`;
    return `<article class="card" style="animation-delay:${i*70}ms">
      <div class="pic">${media}</div>
      <h3>${p.name}</h3><div class="tag">${p.size}</div><div class="free">Kargo dahil</div>
      <p>${p.desc}</p>
      <div class="buy"><span class="price">${fmt(p.price)}</span><button class="add" data-id="${p.id}">Sepete ekle</button></div>
    </article>`;
  }).join("");
  bindCarousels($("#grid"));
}

// ===== Toplu Satış =====
function getBulkItem(key){
  const m = /^bulk-(\d+)-(\d+)$/.exec(key);
  if(!m) return null;
  const p = products.find(x => x.id === +m[1]);
  const tier = bulkTiers.find(t => t.kg === +m[2]);
  if(!p || !tier) return null;
  const raw = p.price * tier.kg;
  const discounted = Math.round(raw * (1 - tier.discount / 100));
  const discLabel = String(tier.discount).replace(".", ",");
  return {
    id: key,
    name: `${p.name} (Toplu)`,
    size: `${tier.kg} kg · %${discLabel} indirim`,
    price: discounted
  };
}

function renderBulk(){
  $("#bulkHoneySelect").innerHTML = suzmeProducts.map(p =>
    `<button class="chip${p.id===selectedBulkId?" on":""}" type="button" data-bulk-honey="${p.id}">${p.name}</button>`
  ).join("");
  if(!$("#bulkMedia").innerHTML){
    $("#bulkMedia").innerHTML = renderCarousel(bulkImages);
    bindCarousels($("#bulkMedia"));
  }
  const base = products.find(p => p.id === selectedBulkId) || suzmeProducts[0];
  $("#bulkGrid").innerHTML = bulkTiers.map(t => {
    const raw = base.price * t.kg;
    const price = Math.round(raw * (1 - t.discount / 100));
    const perKg = Math.round(price / t.kg);
    const discLabel = String(t.discount).replace(".", ",");
    const isBest = t.kg === 5;
    return `<div class="bulk-card${isBest ? " best" : ""}">
      ${isBest ? `<div class="bulk-best-lbl">🔥 En Avantajlı Fırsat</div>` : ""}
      <div class="bulk-top">
        <span class="bulk-kg">${t.kg} kg</span>
        <span class="bulk-badge">%${discLabel} indirim</span>
      </div>
      <div class="bulk-prices">
        <span class="bulk-old">${fmt(raw)}</span>
        <strong class="bulk-new">${fmt(price)}</strong>
      </div>
      <div class="bulk-unit">${base.name} · kg başı ${fmt(perKg)} · Kargo dahil</div>
      <button class="add" type="button" data-id="bulk-${base.id}-${t.kg}">Sepete ekle</button>
    </div>`;
  }).join("");
}

// ===== Sepet =====
function resolveItem(id){
  return products.find(x => String(x.id) === String(id)) || getBulkItem(String(id));
}
let coupon = localStorage.getItem("balemir-coupon") || "";
const payNames = {cod_cash:"Kapıda nakit ödeme",cod_card:"Kapıda kredi kartı",card:"Kredi kartı (online ödeme linki)",eft:"Havale / EFT"};
const getPay = () => (document.querySelector('input[name="pay"]:checked')||{}).value || "cod_cash";
function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("show"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("show"),2400); }
function subtotal(){ return Object.keys(cart).reduce((a,id)=>{const p=resolveItem(id); return p?a+p.price*cart[id]:a;},0); }
function discountOf(sub){
  const c = coupons[coupon]; if(!c || sub<c.min) return 0;
  return c.type==="pct" ? Math.round(sub*c.v/100) : Math.min(c.v, sub);
}
function applyCoupon(code){
  code = (code||"").trim().toUpperCase();
  const c = coupons[code], sub = subtotal(), m = $("#couponMsg");
  if(code && !c){ m.textContent="Geçersiz kupon kodu."; m.className="cmsg err"; return; }
  if(c && sub < c.min){ m.textContent=`Bu kupon için sepet en az ${fmt(c.min)} olmalı.`; m.className="cmsg err"; return; }
  coupon = code;
  localStorage.setItem("balemir-coupon", coupon);
  m.className="cmsg";
  renderCart();
  if(coupon) toast(`${coupon} uygulandı 🎉`);
}
function save(){ localStorage.setItem("balemir-cart", JSON.stringify(cart)); renderCart(); }
function renderCart(){
  const ids = Object.keys(cart).filter(id => resolveItem(id));
  $("#cartCount").textContent = ids.reduce((a,i)=>a+cart[i],0);
  $("#cartItems").innerHTML = ids.length ? ids.map(id => {
    const p = resolveItem(id), q = cart[id], t = p.price*q;
    return `<div class="line"><div><div class="n">${p.name}</div><div class="s">${p.size}</div>
      <div class="qty"><button data-d="-1" data-id="${id}" aria-label="Azalt">−</button><span>${q}</span><button data-d="1" data-id="${id}" aria-label="Artır">+</button></div></div>
      <div class="p">${fmt(t)}</div></div>`;
  }).join("") : `<p class="empty">Sepetin boş. Bir bal seçerek başla.</p>`;
  $("#checkoutForm").hidden = !ids.length;
  const sub = subtotal();
  if(coupon && (!coupons[coupon] || sub < coupons[coupon].min)){ coupon=""; localStorage.removeItem("balemir-coupon"); }
  const disc = discountOf(sub), pay = getPay();
  const fee = (pay==="cod_cash"||pay==="cod_card") && ids.length ? payInfo.codFee : 0;
  $("#cartSub").textContent = fmt(sub);
  $("#discRow").hidden = !disc; $("#discLbl").textContent = `Kupon (${coupon})`; $("#cartDisc").textContent = "−" + fmt(disc);
  $("#feeRow").hidden = !fee; $("#cartFee").textContent = fmt(fee);
  $("#cartTotal").textContent = fmt(Math.max(0, sub - disc + fee));
  const m = $("#couponMsg");
  if(coupon){ $("#couponInput").value = coupon; m.textContent = `✓ ${coupons[coupon].label}`; m.className="cmsg ok"; }
  else if(!m.classList.contains("err")) m.textContent="";
  const ib=$("#ibanBox"); ib.hidden = pay!=="eft";
  ib.innerHTML = `<b>IBAN:</b> ${payInfo.iban}<br><b>Hesap sahibi:</b> ${payInfo.holder}<button type="button" data-copy="${payInfo.iban}">Kopyala</button>`;
}
function checkout(){
  const ids = Object.keys(cart).filter(id => resolveItem(id));
  if(!ids.length) return toast("Sepetin boş.");
  const name=$("#fName").value.trim(), phone=$("#fPhone").value.trim(), addr=$("#fAddr").value.trim();
  const bad = el => { el.classList.add("bad"); el.focus(); toast("Lütfen işaretli alanı doldur."); };
  document.querySelectorAll(".fld").forEach(f=>f.classList.remove("bad"));
  if(name.length<3) return bad($("#fName"));
  if(phone.replace(/\D/g,"").length<10) return bad($("#fPhone"));
  if(addr.length<10) return bad($("#fAddr"));
  const sub=subtotal(), disc=discountOf(sub), pay=getPay();
  const fee=(pay==="cod_cash"||pay==="cod_card")?payInfo.codFee:0;
  const lines = ids.map(id=>{const p=resolveItem(id),q=cart[id]; return `• ${q} x ${p.name} (${p.size}) - ${fmt(p.price*q)}`;});
  const msg = ["Merhaba, Balemir’den sipariş vermek istiyorum:","",...lines,"",
    `Ara toplam: ${fmt(sub)}`, disc?`Kupon (${coupon}): -${fmt(disc)}`:null, fee?`Kapıda ödeme ücreti: ${fmt(fee)}`:null,
    `Toplam: ${fmt(sub-disc+fee)} (kargo dahil)`,"",`Ödeme yöntemi: ${payNames[pay]}`,"",
    `Ad Soyad: ${name}`,`Telefon: ${phone}`,`Adres: ${addr}`].filter(x=>x!==null).join("\n");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
  toast("Siparişiniz WhatsApp’a yönlendirildi ✓");
}

document.addEventListener("click", e => {
  const t = e.target;
  if(t.matches(".add")){ const id=t.dataset.id; cart[id]=(cart[id]||0)+1; save(); toast("Sepete eklendi ✓"); document.body.classList.add("open"); }
  if(t.matches(".qty button")){ const id=t.dataset.id; cart[id]+=+t.dataset.d; if(cart[id]<=0) delete cart[id]; save(); }
  if(t.matches("#filters .chip")){ filter=t.dataset.f; document.querySelectorAll("#filters .chip").forEach(c=>c.classList.toggle("on",c===t)); renderProducts(); }
  if(t.matches("[data-bulk-honey]")){ selectedBulkId=+t.dataset.bulkHoney; renderBulk(); }
  if(t.dataset.coupon){ if(Object.keys(cart).length){ applyCoupon(t.dataset.coupon); document.body.classList.add("open"); } else { coupon=t.dataset.coupon; localStorage.setItem("balemir-coupon",coupon); toast(`${coupon} kaydedildi, ürün ekleyince uygulanır.`); } }
  if(t.id==="applyCoupon") applyCoupon($("#couponInput").value);
  if(t.id==="checkout") checkout();
  if(t.dataset.copy){ const v=t.dataset.copy; (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast("Kopyalandı ✓")).catch(()=>toast(v)); }
  if(t.id==="openCart") document.body.classList.add("open");
  if(t.id==="closeCart"||t.id==="overlay") document.body.classList.remove("open");
  if(t.id==="burger") document.body.classList.toggle("menu");
  if(t.closest("#menu a")) document.body.classList.remove("menu");
});
document.addEventListener("change", e => { if(e.target.name==="pay") renderCart(); });
document.addEventListener("keydown", e => { if(e.key==="Escape") document.body.classList.remove("open","menu"); });

// ===== Çiçekli çayır =====
(() => {
  let seed = 7, out = "";
  const rnd = () => (seed = (seed*9301+49297) % 233280) / 233280;
  const cols = ["#F6D34B","#FFFFFF","#E8738B","#9B6BD6","#F6D34B"];
  for(let i=0;i<90;i++){
    const x = rnd()*1440, y = 700 + rnd()*95, r = 2.5 + rnd()*3.5;
    out += `<path d="M${x} ${y}v${r*3}" stroke="#2F4A1F" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${cols[i%5]}"/>`;
  }
  $("#flowers").innerHTML = out;
})();

// ===== Uçan arılar (gidişte boş, dönüşte bal taşır) =====
const bee = `<div class="bee" style="--y:%Y;--d:%Ds;--delay:%Ls;--s:%S"><div class="flip"><div class="bob">
<svg viewBox="0 0 60 44" xmlns="http://www.w3.org/2000/svg">
<ellipse class="wing" cx="26" cy="12" rx="10" ry="13" fill="#fff" opacity=".8"/><ellipse class="wing w2" cx="36" cy="12" rx="9" ry="12" fill="#fff" opacity=".65"/>
<ellipse cx="30" cy="27" rx="19" ry="11" fill="#F0A91F"/><rect x="24" y="17" width="5" height="20" rx="2" fill="#3B2410"/><rect x="34" y="18" width="5" height="18" rx="2" fill="#3B2410"/>
<circle cx="50" cy="26" r="7" fill="#3B2410"/><circle cx="52" cy="24" r="1.6" fill="#fff"/><path d="M8 30l-6 4" stroke="#3B2410" stroke-width="3" stroke-linecap="round"/>
<circle class="drop" cx="30" cy="41" r="4" fill="#E9A100" stroke="#B8730A" stroke-width="1.5"/></svg></div></div></div>`;
// ["yükseklik", süre(sn), gecikme, boyut]
const cfg = [["52%",14,0,1],["62%",18,-6,.8],["70%",12,-3,1.15],["58%",20,-11,.65]];
$("#bees").innerHTML = cfg.map(([y,d,l,s]) => bee.replace("%Y",y).replace("%D",d).replace("%L",l).replace("%S",s)).join("");

// ===== Paralaks + görününce belirme =====
const layers = document.querySelectorAll("[data-s]");
let tick = false;
addEventListener("scroll", () => {
  if(tick) return; tick = true;
  requestAnimationFrame(() => {
    const y = scrollY;
    if(y < innerHeight*1.2) layers.forEach(l => l.style.transform = `translateY(${y*l.dataset.s}px)`);
    tick = false;
  });
}, {passive:true});
const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold:.15});
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

renderProducts();
renderBulk();
renderCart();

// ===== Kampanya sayacı (her ayın sonuna kadar, otomatik yenilenir) =====
(() => {
  const p = n => String(n).padStart(2,"0");
  const tick = () => {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth()+1, 1);
    let s = Math.max(0, Math.floor((end - now)/1000));
    const d = Math.floor(s/86400); s %= 86400;
    const h = Math.floor(s/3600); s %= 3600;
    $("#cdD").textContent = p(d); $("#cdH").textContent = p(h); $("#cdM").textContent = p(Math.floor(s/60)); $("#cdS").textContent = p(s%60);
  };
  tick(); setInterval(tick, 1000);

  // Alt kupon çubuğu + hoş geldin penceresi (oturum başına bir kez)
  $("#spClose").onclick = () => $("#stickyPromo").classList.add("gone");
  const pop = $("#popup"), shut = () => { pop.hidden = true; };
  let seen = false; try { seen = sessionStorage.getItem("balemir-popup"); } catch(e){}
  if(!seen) setTimeout(() => { pop.hidden = false; try { sessionStorage.setItem("balemir-popup","1"); } catch(e){} }, 9000);
  $("#popupClose").onclick = shut; $("#popupUse").addEventListener("click", shut);
  pop.addEventListener("click", e => { if(e.target === pop) shut(); });
})();
