// ===== Burayı kendi bilgilerine göre düzenle =====
const WHATSAPP = "905526360613"; // 0552 636 0613

// size = gramaj, price = fiyat (₺). Resim: images/urun-ID.jpg veya img / imgs alanı
const products = [
  {id:1,name:"Yayla Çiçek Balı",type:"suzme",size:"1000 g",price:1050,color:"#F0A91F",img:"images/suzme-bal.jpg",desc:"Yüksek rakımlı çayırların çok çiçekli, yumuşak içimli balı."},
  {id:2,name:"Geven Balı",type:"suzme",size:"1000 g",price:1200,color:"#E8C45A",img:"images/suzme-bal.jpg",desc:"Açık renkli, hafif aromalı; Bitlis yaylalarının en aranan balı."},
  {id:3,name:"Karakovan Süzme Bal",type:"suzme",size:"1000 g",price:1100,color:"#C97F0A",img:"images/suzme-bal.jpg",desc:"Koyu renkli, yoğun kokulu, geleneksel karakovan balı."},
  {id:4,name:"Petek Bal",type:"petek",size:"1000 g",price:1200,color:"#F5B83A",imgs:[
    {src:"images/petek-bal.jpg",pos:"center 78%"},
    {src:"images/petek-2.jpg"},
    {src:"images/petek-3.jpg"},
    {src:"images/petek-4.jpg"}
  ],desc:"Peteğiyle birlikte yenir; balın en doğal hâli."}
];

// Toplu süzme bal görselleri ve kademeli indirim oranları
const bulkImages = [
  {src:"images/toplu-suzme-1.jpg",alt:"5 kavanoz doğal Balemir süzme bal"},
  {src:"images/toplu-suzme-2.jpg",alt:"7 kavanoz doğal Balemir süzme bal"},
  {src:"images/toplu-suzme-3.jpg",alt:"9 kavanoz doğal Balemir süzme bal"},
  {src:"images/toplu-suzme-4.jpg",alt:"8 kavanoz doğal Balemir süzme bal"}
];
const bulkTiers = [
  {kg:2,discount:10},
  {kg:3,discount:12.5},
  {kg:4,discount:15},
  {kg:5,discount:17.5}
];

// ===== Kuponlar (type: pct = % indirim, tl = sabit ₺ indirim, min = en az sepet tutarı) =====
const coupons = {
  BITLIS10:{type:"pct",v:10,min:0,label:"%10 indirim"},
  HOSGELDIN:{type:"pct",v:7,min:0,label:"%7 hoş geldin indirimi"},
  BESMINARE:{type:"tl",v:150,min:1500,label:"150 ₺ indirim (1.500 ₺ üzeri)"}
};

// ===== Ödeme ayarları =====
const payInfo = {
  iban:"TR00 0000 0000 0000 0000 0000 00", // <-- kendi IBAN'ını yaz
  holder:"Ad Soyad",                        // <-- hesap sahibi
  codFee:0                                  // kapıda ödeme ek ücreti (₺), yoksa 0
};
