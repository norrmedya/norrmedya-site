/* Reklam türü testi (reklam yönetimi sayfası)
   Her şık, köşeli parantezdeki kodlara +1 puan verir; 1. soru +2. Kodlar kullanıcıya gösterilmez. */
(function () {
  var kok = document.getElementById("reklamTest");
  if (!kok) return;
  var WA2 = "905059719603";
  var AD = {B: "Bilinirlik Reklamı", T: "Trafik Reklamı", E: "Etkileşim Reklamı", M: "Mesaj Reklamı", L: "Potansiyel Müşteri (Lead) Reklamı", S: "Satış Reklamı", A: "Uygulama Tanıtım Reklamı"};
  var KISA = {B: "Bilinirlik", T: "Trafik", E: "Etkileşim", M: "Mesaj", L: "Potansiyel Müşteri", S: "Satış", A: "Uygulama Tanıtımı"};
  var ACIK = {
    B: "Markanızı mümkün olduğunca çok kişiye gösterir ve akılda kalmanızı sağlar.",
    T: "Doğru kişileri web sitenize veya açılış sayfanıza yönlendirir.",
    E: "Gönderilerinizin beğeni, yorum, kaydetme, takip ve video izlenmesi almasını sağlar.",
    M: "Müşterilerin size doğrudan WhatsApp, Instagram DM veya Messenger'dan yazmasını sağlar.",
    L: "Form veya aramayla ilgilenen kişilerin iletişim bilgilerini toplar.",
    S: "Satın alma ihtimali en yüksek kişileri bulur. Meta Pixel kurulumu gerekir.",
    A: "Uygulamanızın indirilmesini ve uygulama içinde işlem yapılmasını sağlar. Meta SDK kurulumu gerekir."
  };
  var META = {
    B: "“Bilinirlik” hedefi.", T: "“Trafik” hedefi.", E: "“Etkileşim” hedefi.",
    M: "“Etkileşim” veya “Potansiyel Müşteri” hedefi → dönüşüm konumu “Mesajlaşma uygulamaları”.",
    L: "“Potansiyel Müşteri” hedefi (anlık form veya arama).", S: "“Satışlar” hedefi.", A: "“Uygulama Tanıtımı” hedefi."
  };
  var SIRA = "BTEMLSA";
  // [soru, [[şık, kodlar], ...]]
  var Q = [
    ["Reklamdan beklediğiniz ana sonuç nedir?", [["Daha çok kişi markamı tanısın", "B"], ["Web siteme ziyaretçi gelsin", "T"], ["Gönderilerim beğeni, yorum ve takipçi alsın", "E"], ["Müşteriler bana DM veya WhatsApp'tan yazsın", "M"], ["İletişim bilgisi toplayayım (form, arama)", "L"], ["Online satış yapayım", "S"], ["Uygulamam indirilsin", "A"]]],
    ["Satış veya anlaşma genelde nerede gerçekleşiyor?", [["Web sitesinde, sepetten ödemeyle", "S"], ["Mesajlaşarak / WhatsApp'tan", "M"], ["Telefon görüşmesi veya randevuyla", "L"], ["Mobil uygulamada", "A"], ["Fiziksel mağazada veya ofiste", "B"]]],
    ["Web siteniz ne durumda?", [["E-ticaret sitesi, ödeme altyapısı var", "S"], ["Blog / içerik sitesi var", "T"], ["Basit bir tanıtım sitesi var", "LT"], ["Web sitemiz yok, Instagram üzerinden ilerliyoruz", "ME"]]],
    ["Meta Pixel (dönüşüm takibi) sitenizde kurulu mu?", [["Kurulu, düzenli satış verisi topluyor", "S"], ["Kurulu ama henüz az veri var", "TL"], ["Kurulu değil, bilmiyorum ya da web sitemiz yok", "EM"], ["Ölçüm şu an önceliğim değil", "B"]]],
    ["Markanızın şu anki durumu nedir?", [["Yeni, henüz kimse tanımıyor", "BE"], ["Takipçimiz var ama etkileşim düşük", "E"], ["Tanınıyoruz, bunu müşteriye çevirmek istiyoruz", "LS"], ["Yeni ürün veya kampanya lansmanı yapıyoruz", "BT"]]],
    ["Ürün veya hizmetinizin fiyatı ve karar süreci nasıl?", [["Uygun fiyatlı, hemen satın alınır", "S"], ["Orta fiyatlı, birkaç soru sorulup karar verilir", "M"], ["Yüksek fiyatlı, teklif veya görüşme gerekir", "L"], ["Ücretsiz içerik veya hizmet sunuyoruz", "TE"]]],
    ["Müşteriler size en çok ne soruyor?", [["“Fiyatı ne, stokta var mı?”", "M"], ["“Detaylı bilgi veya teklif alabilir miyim?”", "L"], ["“Nereden satın alabilirim?”", "ST"], ["Pek soru gelmiyor, bizi henüz tanımıyorlar", "B"]]],
    ["Gelen müşterilerle kim ilgileniyor?", [["DM ve WhatsApp'a hızlı dönen biri var", "M"], ["Formları arayan bir satış ekibimiz var", "L"], ["Ekip yok, satış site üzerinden otomatik ilerliyor", "ST"], ["Henüz sadece içerik üretiyoruz", "EB"]]],
    ["Reklamınızı öncelikle kimlere göstermek istersiniz?", [["Bizi hiç tanımayan geniş bir kitleye", "B"], ["Web sitemizi daha önce ziyaret etmiş kişilere", "TS"], ["Instagram/Facebook hesabımızla etkileşime girmiş kişilere", "ML"], ["Belirli bir meslek veya ilgi alanındaki kişilere", "LT"]]],
    ["Reklamı gören kişi hangi butona basmalı?", [["Buton gerekmez, markamızı hatırlaması yeterli", "B"], ["“Daha Fazla Bilgi Al” (siteye gitsin)", "T"], ["Butona gerek yok, beğenip kaydetsin veya paylaşsın", "E"], ["“Mesaj Gönder”", "M"], ["“Kaydol” veya “Hemen Ara”", "L"], ["“Satın Al”", "S"], ["“Yükle”", "A"]]]
  ];
  var N = Q.length, ANA_SORU = 0;   // 1. soru ×2 puan

  /* Puanlama: cevaplar = her soru için seçilen şıkkın sırası */
  function puanla(cevap) {
    var p = {}; SIRA.split("").forEach(function (k) { p[k] = 0; });
    cevap.forEach(function (c, i) { if (c == null) return; Q[i][1][c][1].split("").forEach(function (k) { p[k] += i === ANA_SORU ? 2 : 1; }); });
    var oncelik = cevap[ANA_SORU] != null ? Q[ANA_SORU][1][cevap[ANA_SORU]][1] : "";
    var sirali = SIRA.split("").sort(function (a, b) {
      if (p[b] !== p[a]) return p[b] - p[a];
      var ai = oncelik.indexOf(a), bi = oncelik.indexOf(b);   // eşitlikte 1. sorunun kodu öne geçer
      if ((ai > -1) !== (bi > -1)) return ai > -1 ? -1 : 1;
      return SIRA.indexOf(a) - SIRA.indexOf(b);
    });
    return {puan: p, ana: sirali[0], destek: sirali[1], kombin: p[sirali[0]] - p[sirali[1]] < 2};
  }
  window.reklamPuanla = puanla;   // kontrol için

  var cevap = [], i = 0, az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }

  function baslangic() {
    kok.innerHTML = '<div class="kt-kart kt-giris"><p class="kt-ust">10 soru · yaklaşık 2 dakika</p>' +
      '<p class="kt-acik">Sorular tek tek gelir; her soruda size en yakın şıkkı seçin. Sonunda Meta\'da hangi kampanya türüyle ilerlemeniz gerektiğini ve nasıl kurulacağını görürsünüz.</p>' +
      '<button type="button" class="kt-basla">Teste başla</button></div>';
    kok.querySelector(".kt-basla").addEventListener("click", function () { cevap = []; i = 0; soru(true); });
  }
  function soru(odak) {
    var q = Q[i];
    kok.innerHTML = '<div class="kt-kart">' +
      '<div class="kt-ilerleme"><div class="kt-ust"><span>Reklam türü testi</span><b>' + (i + 1) + ' / ' + N + '</b></div>' +
      '<div class="kt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + i + '" aria-label="İlerleme"><i style="width:' + (i / N * 100) + '%"></i></div></div>' +
      '<fieldset class="kt-soru"><legend id="ktS">' + esc(q[0]) + '</legend><div class="kt-siklar">' +
      q[1].map(function (s, k) { return '<button type="button" class="kt-sik" data-k="' + k + '" aria-pressed="' + (cevap[i] === k) + '">' + esc(s[0]) + '</button>'; }).join("") +
      '</div></fieldset>' +
      '<div class="kt-alt"><button type="button" class="kt-geri"' + (i === 0 ? " disabled" : "") + '>← Geri</button></div></div>';
    var kart = kok.querySelector(".kt-kart");
    if (window.gsap && !az) gsap.from(kart.querySelector(".kt-soru"), {x: 24, opacity: 0, duration: .35, ease: "power2.out"});
    if (odak) { var y = kok.getBoundingClientRect().top; if (y < 60 || y > innerHeight * .5) (window.lenis ? lenis.scrollTo(kok, {offset: -90}) : kok.scrollIntoView({block: "start"})); kart.querySelector("legend").setAttribute("tabindex", "-1"); kart.querySelector("legend").focus({preventScroll: true}); }
  }
  function sonuc() {
    var r = puanla(cevap), ana = r.ana, de = r.destek;
    var baslik = r.kombin ? "Size iki aşamalı bir reklam kurgusu öneriyoruz: " + KISA[ana] + " + " + KISA[de]
                          : "İşletmenize en uygun reklam türü: " + KISA[ana] + ". " + KISA[de] + " reklamlarıyla desteklemenizi öneririz.";
    var msg = "Merhaba, reklam türü testinde bana " + KISA[ana] + " + " + KISA[de] + " reklamı önerildi. Reklam yönetimi için bilgi almak istiyorum.";
    kok.innerHTML = '<div class="kt-kart kt-sonuc" aria-live="polite">' +
      '<div class="kt-bar"><i style="width:100%"></i></div>' +
      '<h3 class="kt-bas" tabindex="-1">' + esc(baslik) + '</h3>' +
      '<div class="kt-oneri ana"><span>Ana öneri</span><b>' + AD[ana] + '</b><p>' + ACIK[ana] + '</p><p class="kt-meta"><span>Meta\'da nasıl kurulur:</span> ' + META[ana] + '</p></div>' +
      '<div class="kt-oneri"><span>Destekleyici öneri</span><b>' + AD[de] + '</b><p>' + ACIK[de] + '</p><p class="kt-meta"><span>Meta\'da nasıl kurulur:</span> ' + META[de] + '</p></div>' +
      '<div class="kt-btn">' +
        '<a class="btn go" href="https://wa.me/' + WA2 + '" data-not="Reklam türü testi sonucu: ' + esc(KISA[ana] + " + " + KISA[de]) + '">Reklam teklifi al</a>' +
        '<a class="btn kt-wa" href="https://wa.me/' + WA2 + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener" data-formsuz>WhatsApp\'tan yaz</a>' +
        '<button type="button" class="btn kt-tekrar">Testi tekrar çöz</button></div></div>';
    kok.querySelector(".kt-tekrar").addEventListener("click", function () { cevap = []; i = 0; soru(true); });
    var h = kok.querySelector(".kt-bas"); h.focus({preventScroll: true});
    var y = kok.getBoundingClientRect().top; if (y < 60) (window.lenis ? lenis.scrollTo(kok, {offset: -90}) : kok.scrollIntoView({block: "start"}));
  }
  kok.addEventListener("click", function (e) {
    var s = e.target.closest(".kt-sik");
    if (s) {
      cevap[i] = +s.dataset.k;
      kok.querySelectorAll(".kt-sik").forEach(function (b) { b.setAttribute("aria-pressed", b === s); });
      setTimeout(function () { if (i < N - 1) { i++; soru(true); } else sonuc(); }, az ? 0 : 220);
      return;
    }
    if (e.target.closest(".kt-geri") && i > 0) { i--; soru(true); }
  });
  baslangic();
})();
