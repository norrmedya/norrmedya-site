/* Reklam kreatifi testi (sosyal medya yönetimi sayfası)
   Her şık, köşeli parantezdeki kodlara +1 puan verir; 7. soru +2. Kodlar kullanıcıya gösterilmez. */
(function () {
  var kok = document.getElementById("kreatifTest");
  if (!kok) return;
  var WA2 = "905059719603";
  var AD = {D: "Drone Çekimi", R: "Reels / Kısa Video", C: "Carousel", S: "Statik Görsel / Ürün Fotoğrafı", M: "Motion Grafik / Animasyon", U: "UGC / Müşteri-Influencer Videosu"};
  var KISA = {D: "Drone Çekimi", R: "Reels", C: "Carousel", S: "Statik Görsel", M: "Motion Grafik", U: "UGC"};
  var ACIK = {
    D: "Mekânınızı ve ölçeğinizi sinematik açılardan gösterip prestij oluşturur.",
    R: "Akışta dikkat çeker, etkileşimi ve takipçi sayısını hızla artırır.",
    C: "Çok bilgiyi sindirilebilir karelere böler; kaydedilir ve lead getirir.",
    S: "Hızlı ve ekonomiktir, kampanya ve satış odaklı reklamlarda güçlüdür.",
    M: "Soyut veya teknik hizmetleri anlaşılır ve akılda kalıcı hâle getirir.",
    U: "Gerçek kişilerin deneyimleri güven oluşturur ve satışa dönüşümü artırır."
  };
  var SIRA = "DRCSMU";
  var B = ["İşletmeniz", "Hedef ve kitle", "Ürün ve mesaj", "Platform, bütçe, süreç", "Zevk ve tercih"];
  // [bölüm, soru, [[şık, kodlar], ...]]
  var Q = [
    [0, "Sektörünüz hangisi?", [["Gayrimenkul, inşaat, turizm, otel", "D"], ["Moda, güzellik, yeme-içme", "RU"], ["Eğitim, danışmanlık, finans, B2B", "CM"], ["E-ticaret / perakende", "SU"]]],
    [0, "İşletmenizin en güçlü görsel tarafı nedir?", [["Konum, manzara, geniş alan", "D"], ["İnsanlar, ekip, atmosfer", "R"], ["Uzmanlık ve bilgi birikimi", "C"], ["Ürünün kendisi", "S"]]],
    [0, "Fiziksel bir mekânınız var mı?", [["Evet, büyük bir tesis veya açık alan", "D"], ["Evet, mağaza, salon ya da restoran", "R"], ["Sadece ofis", "C"], ["Yok, tamamen online çalışıyoruz", "MS"]]],
    [0, "Ürün veya hizmetiniz en iyi nasıl anlaşılır?", [["Görülünce anlaşılır, büyüklüğü etkileyicidir", "D"], ["Deneyimlenince anlaşılır", "RU"], ["Adım adım anlatmak gerekir", "C"], ["Teknik ya da soyuttur, görselleştirmek zordur", "M"]]],
    [0, "Markanız hangi aşamada?", [["Yeni kuruldu", "SM"], ["1–3 yıllık", "R"], ["3 yılı aşkın, bilinirliği var", "C"], ["Yeni proje veya ürün lansmanı yapıyor", "DM"]]],
    [0, "Markanızın tonu hangisine daha yakın?", [["Prestijli, lüks", "D"], ["Eğlenceli, enerjik", "R"], ["Bilgilendirici, güven veren", "C"], ["Samimi, gerçekçi", "U"]]],
    [1, "Reklamdan beklediğiniz ana sonuç nedir?", [["Prestij ve marka algısı", "D"], ["Takipçi ve etkileşim", "R"], ["Bilgilendirme ve form doldurtma", "C"], ["Doğrudan satış", "SU"]]],
    [1, "Hedef kitlenizin yaş aralığı nedir?", [["18–24", "R"], ["25–34", "RU"], ["35–50", "C"], ["50+ / üst gelir grubu", "D"]]],
    [1, "Hedef müşteriniz kim?", [["Yatırımcı veya üst segment", "D"], ["Trendleri takip eden gençler", "R"], ["Karar verici profesyoneller", "CM"], ["Fiyata dikkat eden alıcılar", "S"]]],
    [1, "Müşteriniz satın almadan önce nasıl davranır?", [["Uzun süre düşünür, büyük bir yatırım yapar", "D"], ["Anında karar verir", "RS"], ["Seçenekleri karşılaştırır", "C"], ["Başkalarının yorumlarına bakar", "U"]]],
    [1, "Müşteri sizi ilk nerede görmeli?", [["Akışta, kaydırırken durmalı", "R"], ["Profilde, detayları incelerken", "C"], ["YouTube'da veya web sitesinde", "DM"], ["Story'de, hızlıca", "S"]]],
    [1, "Reklamı gören kişi ne hissetmeli?", [["Hayranlık", "D"], ["Heyecan ve eğlence", "R"], ["Güven", "C"], ["\"Ben de istiyorum\"", "U"]]],
    [1, "Rakiplerinizin hangi içerikleri daha çok ilgi görüyor?", [["Havadan çekimler", "D"], ["Trend kısa videolar", "R"], ["Bilgi veren kaydırmalı postlar", "C"], ["Müşteri videoları", "U"]]],
    [2, "Reklamda neyi göstermek istersiniz?", [["Tek bir mekân, arazi veya büyük proje", "D"], ["Tek ürünü hareket hâlinde", "R"], ["3–10 ürün veya özellik", "C"], ["Tek ürün, tek net görsel", "S"]]],
    [2, "Ne kadar bilgi vermeniz gerekiyor?", [["Neredeyse hiç, görüntü yeterli", "DS"], ["Kısa tek bir mesaj", "R"], ["Çok, maddeler hâlinde", "C"], ["Karmaşık bir süreç anlatmalıyım", "M"]]],
    [2, "Ürünün kullanılırken gösterilmesi ne kadar önemli?", [["Önemli değil, asıl önemli olan mekân", "D"], ["Çok önemli", "RU"], ["Önce/sonra göstermek yeterli", "C"], ["Kullanımı görsel değil (yazılım, hizmet)", "M"]]],
    [2, "Fiyat veya kampanya iletişiminiz nasıl?", [["Kampanya yok, imaj odaklıyız", "D"], ["Süreli fırsatlar yapıyoruz", "RS"], ["Paketleri karşılaştırmalı sunuyoruz", "C"], ["İndirim kodu kullanıyoruz", "U"]]],
    [2, "Gerçek müşteri deneyimlerine sahip misiniz?", [["Hayır / kullanmak istemiyoruz", "DM"], ["Evet, video olarak", "U"], ["Yazılı yorumlar var", "C"], ["Kendi ekibimiz anlatsın istiyoruz", "R"]]],
    [2, "Göstermek istediğiniz şeyde nasıl bir hareket var?", [["Geniş ölçekli (arazi, yapı, rota, etkinlik)", "D"], ["İnsan hareketi (dans, yemek yapma, hizmet anı)", "R"], ["Durağan", "SC"], ["Dijital (uygulama ekranı, yazılım)", "M"]]],
    [2, "Etkinlik veya organizasyon düzenliyor musunuz?", [["Evet, büyük açık hava etkinlikleri", "D"], ["Evet, kapalı mekânda", "R"], ["Webinar veya eğitim", "C"], ["Hayır", "S"]]],
    [3, "Ağırlıklı olarak hangi platformu kullanıyorsunuz?", [["Instagram Reels / TikTok", "R"], ["Instagram veya LinkedIn akışı", "C"], ["YouTube / web sitesi", "DM"], ["Meta katalog / e-ticaret", "S"]]],
    [3, "Aylık reklam ve prodüksiyon bütçeniz ne kadar?", [["10.000 ₺ altı", "SC"], ["10–30 bin ₺", "RC"], ["30–75 bin ₺", "RU"], ["75 bin ₺ üzeri", "DM"]]],
    [3, "İçeriğe ne zaman ihtiyacınız var?", [["Birkaç gün içinde", "SC"], ["1 hafta içinde", "R"], ["2–3 hafta içinde", "UM"], ["Planlı bir lansman için, acelemiz yok", "D"]]],
    [3, "Çekim için neler hazırlayabilirsiniz?", [["Lokasyon izni ve hava koşulu sorun olmaz", "D"], ["Ekibimiz kamera önüne çıkabilir", "R"], ["Kimse görünmek istemiyor", "MC"], ["Ürün gönderebiliriz", "US"]]],
    [3, "İçerik ne kadar süre kullanılacak?", [["Yıllarca, kurumsal olarak", "DM"], ["Haftalık, trendle birlikte eskiyecek", "R"], ["Kaydedilip tekrar bakılacak", "C"], ["Kampanya süresince", "S"]]],
    [4, "Siz hangi reklamı sonuna kadar izlersiniz?", [["Sinematik havadan görüntüleri", "D"], ["15 saniyelik eğlenceli bir videoyu", "R"], ["Bilgi dolu kaydırmalı bir postu", "C"], ["Gerçek birinin anlattığı bir videoyu", "U"]]],
    [4, "Ses ve müzik nasıl olsun?", [["Epik, sinematik müzik", "D"], ["Trend bir ses", "R"], ["Sessizken de okunabilsin", "CS"], ["Seslendirme / anlatıcı", "M"]]],
    [4, "Reklamda yüz görünsün mü?", [["Hayır", "DM"], ["Kurucu veya ekip görünsün", "R"], ["Fark etmez", "CS"], ["Müşteri görünsün", "U"]]],
    [4, "İdeal format uzunluğu nedir?", [["30–60 saniye", "D"], ["7–20 saniye", "R"], ["5–10 karelik kaydırma", "C"], ["Tek kare", "S"]]],
    [4, "Reklamınızı gören kişinin aklından hangisi geçsin?", [["\"Vay, burası muhteşem!\"", "D"], ["\"Bunu hemen arkadaşıma atmalıyım\"", "R"], ["\"Bunu kaydedeyim\"", "C"], ["\"Şimdi nasıl çalıştığını anladım\"", "M"], ["\"Deneyen var, ben de alayım\"", "U"]]]
  ];
  var N = Q.length, ANA_SORU = 6;   // 7. soru (0'dan sayınca 6) ×2 puan

  /* Puanlama: cevaplar = her soru için seçilen şıkkın sırası */
  function puanla(cevap) {
    var p = {D: 0, R: 0, C: 0, S: 0, M: 0, U: 0};
    cevap.forEach(function (c, i) { if (c == null) return; Q[i][2][c][1].split("").forEach(function (k) { p[k] += i === ANA_SORU ? 2 : 1; }); });
    var oncelik = cevap[ANA_SORU] != null ? Q[ANA_SORU][2][cevap[ANA_SORU]][1] : "";
    var sirali = SIRA.split("").sort(function (a, b) {
      if (p[b] !== p[a]) return p[b] - p[a];
      var ai = oncelik.indexOf(a), bi = oncelik.indexOf(b);   // eşitlikte 7. sorunun kodu öne geçer
      if ((ai > -1) !== (bi > -1)) return ai > -1 ? -1 : 1;
      return SIRA.indexOf(a) - SIRA.indexOf(b);
    });
    return {puan: p, ana: sirali[0], destek: sirali[1], kombin: p[sirali[0]] - p[sirali[1]] < 3};
  }
  window.kreatifPuanla = puanla;   // kontrol için

  var cevap = [], i = 0, az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }

  function baslangic() {
    kok.innerHTML = '<div class="kt-kart kt-giris"><p class="kt-ust">30 soru · yaklaşık 4 dakika</p>' +
      '<p class="kt-acik">Sorular tek tek gelir; her soruda size en yakın şıkkı seçin. Sonunda markanıza en uygun reklam formatını ve onu destekleyecek ikinci formatı görürsünüz.</p>' +
      '<button type="button" class="kt-basla">Teste başla</button></div>';
    kok.querySelector(".kt-basla").addEventListener("click", function () { cevap = []; i = 0; soru(true); });
  }
  function soru(odak) {
    var q = Q[i];
    kok.innerHTML = '<div class="kt-kart">' +
      '<div class="kt-ilerleme"><div class="kt-ust"><span>' + B[q[0]] + '</span><b>' + (i + 1) + ' / ' + N + '</b></div>' +
      '<div class="kt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + i + '" aria-label="İlerleme"><i style="width:' + (i / N * 100) + '%"></i></div></div>' +
      '<fieldset class="kt-soru"><legend id="ktS">' + esc(q[1]) + '</legend><div class="kt-siklar">' +
      q[2].map(function (s, k) { return '<button type="button" class="kt-sik" data-k="' + k + '" aria-pressed="' + (cevap[i] === k) + '">' + esc(s[0]) + '</button>'; }).join("") +
      '</div></fieldset>' +
      '<div class="kt-alt"><button type="button" class="kt-geri"' + (i === 0 ? " disabled" : "") + '>← Geri</button></div></div>';
    var kart = kok.querySelector(".kt-kart");
    if (window.gsap && !az) gsap.from(kart.querySelector(".kt-soru"), {x: 24, opacity: 0, duration: .35, ease: "power2.out"});
    if (odak) { var y = kok.getBoundingClientRect().top; if (y < 60 || y > innerHeight * .5) (window.lenis ? lenis.scrollTo(kok, {offset: -90}) : kok.scrollIntoView({block: "start"})); kart.querySelector("legend").setAttribute("tabindex", "-1"); kart.querySelector("legend").focus({preventScroll: true}); }
  }
  function sonuc() {
    var r = puanla(cevap), ana = r.ana, de = r.destek;
    var baslik = r.kombin ? "Size bir kombin öneriyoruz: " + AD[ana] + " + " + AD[de]
                          : "Size en uygun format: " + AD[ana] + ". " + AD[de] + " ile desteklemenizi öneririz.";
    var msg = "Merhaba, kreatif testinde bana " + KISA[ana] + " + " + KISA[de] + " önerildi. Detaylı bilgi almak istiyorum.";
    kok.innerHTML = '<div class="kt-kart kt-sonuc" aria-live="polite">' +
      '<div class="kt-bar"><i style="width:100%"></i></div>' +
      '<h3 class="kt-bas" tabindex="-1">' + esc(baslik) + '</h3>' +
      '<div class="kt-oneri ana"><span>Ana öneri</span><b>' + AD[ana] + '</b><p>' + ACIK[ana] + '</p></div>' +
      '<div class="kt-oneri"><span>Destekleyici öneri</span><b>' + AD[de] + '</b><p>' + ACIK[de] + '</p></div>' +
      '<div class="kt-btn">' +
        '<a class="btn go" href="https://wa.me/' + WA2 + '" data-not="Kreatif testi sonucu: ' + esc(KISA[ana] + " + " + KISA[de]) + '">Teklif al</a>' +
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
