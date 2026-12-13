# Hizmet sayfaları — build.py içinden çalışır (page, HOME, WA, SITE, html, json burada tanımlı).
# Yazılar yalnızca sitede zaten yer alan bilgilere dayanır; fiyat, rakam ya da sonuç iddiası yok.

def wa(text):
    from urllib.parse import quote
    return f"https://wa.me/{WA}?text=" + quote(text)

SERVICES = {
  "sosyal-medya-yonetimi": dict(
    ad="Sosyal medya yönetimi", baslik=["Sosyal medya", "yönetimi"], foto="sosyal", kart="İçerik · paylaşım",
    alt="Haydarpaşa ve Kadıköy'ün havadan görünümü, Norr Medya drone çekimi",
    etiket="Hizmet · Norr Medya",
    title="Sosyal Medya Yönetimi İstanbul | Norr Medya",
    desc="İstanbul'da sosyal medya yönetimi: içerik planı, çekim, Reels, paylaşım, hikayeler ve aylık rapor. Norr Medya'dan teklif alın.",
    lead="Hesaplarınızı planlı ve düzenli yönetiyoruz: içerik takvimi, çekim, paylaşımlar, hikayeler ve aylık rapor.",
    wa="Merhaba Norr Medya, sosyal medya yönetimi için teklif almak istiyorum.",
    items=[("İçerik planı", "Her ayın başında markanıza ve hedefinize göre içerik takvimini birlikte hazırlıyoruz."),
           ("Çekim ve tasarım", "Gönderi, Reels ve hikaye içeriklerini kendi prodüksiyon ekibimizle çekip hazırlıyoruz."),
           ("Reels", "Kısa dikey videolar: çekim, kurgu, müzik ve altyazı bir arada."),
           ("Paylaşım ve hikayeler", "İçerikleri planlanan gün ve saatte paylaşıyor, hikayelerle hesabı canlı tutuyoruz."),
           ("Aylık rapor", "Ay sonunda neyin işe yaradığını gösteren sade bir rapor ve bir sonraki ayın planı."),
           ("Reklamla birlikte", 'İsterseniz <a href="/reklam-yonetimi/">Meta reklam yönetimini</a> de aynı ekipten alabilirsiniz.')],
    faq=[("Sosyal medya yönetimi ne kadar?", "Fiyat; hesap sayısına, aylık içerik adedine ve çekim ihtiyacına göre değişiyor. Kısa bir görüşmeden sonra size özel teklif hazırlıyoruz."),
         ("İçerikler yayınlanmadan önce onayıma gelir mi?", "Evet. Her içeriği yayından önce onayınıza sunuyoruz."),
         ("Çekimleri nerede yapıyorsunuz?", "İstanbul'un iki yakasında da çekim yapıyoruz. Ekibimiz Anadolu yakasında.")]),
  "produksiyon": dict(
    ad="Prodüksiyon hizmeti", baslik=["Prodüksiyon", "hizmeti"], foto="tanitim", kart="Video · fotoğraf",
    alt="Yeşil çatılı yeni bir konut projesinin havadan görünümü, Norr Medya çekimi",
    etiket="Hizmet · Norr Medya",
    title="Video Prodüksiyon ve Tanıtım Filmi İstanbul | Norr Medya",
    desc="İstanbul'da video prodüksiyon: Reels, tanıtım filmi, ürün ve mekan çekimi, drone, kurgu, renk ve seslendirme. Norr Medya'dan teklif alın.",
    lead="Reels, tanıtım filmi, ürün ve mekan çekimleri. Çekimden kurguya, renk ve seslendirmeye kadar tek ekip.",
    wa="Merhaba Norr Medya, prodüksiyon hizmeti için teklif almak istiyorum.",
    items=[("Reels ve dikey video", "Instagram ve TikTok için kısa, dikkat çeken dikey videolar."),
           ("Tanıtım filmi", "Markanızı, projenizi ya da mekanınızı anlatan yatay, sinematik tanıtım filmi."),
           ("Ürün çekimi", "Ürünlerinizi sosyal medya, web sitesi ve reklam için fotoğraf ve videoyla çekiyoruz."),
           ("Mekan ve gayrimenkul", 'Daire, villa, ofis ve konut projeleri için iç ve dış çekim. <a href="/gayrimenkul/">Fiyatını hesaplayın</a>.'),
           ("Drone çekimi", "Mekanı ve çevresini havadan anlatan fotoğraf ve videolar."),
           ("Kurgu, renk ve seslendirme", "Çektiğimiz görüntüleri kurguluyor, renk düzenlemesini yapıyor ve gerekirse profesyonel dış ses ekliyoruz.")],
    faq=[("Fiyat nasıl belirleniyor?", "İşin kapsamına, çekim süresine ve teslim edilecek içerik sayısına göre. Kısa bir görüşmeden sonra size özel teklif hazırlıyoruz."),
         ("İçerikler ne kadar sürede teslim edilir?", "Gayrimenkul çekimlerinde standart teslim 3–5 iş günü. Diğer prodüksiyonlarda süre işin kapsamına göre planlama aşamasında belirlenir."),
         ("Drone çekimi her yerde yapılabiliyor mu?", "Hayır. Havalimanı çevresi, askeri alanlar gibi bölgelerde uçuş yasak ya da izne bağlıdır. Çekimden önce adresi kontrol ediyor, uçuş mümkün değilse önceden haber veriyoruz.")]),
  "reklam-yonetimi": dict(
    ad="Reklam yönetimi", baslik=["Reklam", "yönetimi"], foto="istanbul", kart="Meta reklam",
    alt="Kadıköy sahili ve İstanbul'un havadan görünümü, Norr Medya drone çekimi",
    etiket="Instagram · Facebook",
    title="Meta Reklam Yönetimi İstanbul | Instagram ve Facebook Reklam | Norr Medya",
    desc="Instagram ve Facebook reklamlarınızı kuruyor, hedefliyor ve sonuçlarına göre iyileştiriyoruz. İstanbul'da Meta reklam yönetimi için Norr Medya.",
    lead="Instagram ve Facebook reklamlarınızı kuruyor, hedefliyor ve sonuçlarına göre sürekli iyileştiriyoruz.",
    wa="Merhaba Norr Medya, reklam yönetimi için teklif almak istiyorum.",
    items=[("Kampanya kurulumu", "Hedefinize göre doğru kampanya türünü seçip reklamlarınızı kuruyoruz."),
           ("Hedefleme", "Reklamın, ürününüzle ya da hizmetinizle gerçekten ilgilenecek kişilere gösterilmesini sağlıyoruz."),
           ("Reklam içeriği", 'Reklam görsellerini ve videolarını kendi <a href="/produksiyon/">prodüksiyon ekibimizle</a> hazırlayabiliyoruz.'),
           ("Takip ve iyileştirme", "Sonuçları düzenli izliyor, işe yaramayanı durdurup işe yarayanı büyütüyoruz."),
           ("Raporlama", "Bütçenin nereye gittiğini ve ne getirdiğini sade bir raporla gösteriyoruz.")],
    faq=[("Reklam bütçesi ücrete dahil mi?", "Hayır. Reklam bütçesi doğrudan Meta'ya ödenir. Bizim ücretimiz reklamların kurulumu, yönetimi ve raporlanması içindir."),
         ("Reklamlar hangi platformlarda yayınlanıyor?", "Meta'nın reklam sistemiyle Instagram ve Facebook'ta."),
         ("Reklam görsellerini kim hazırlıyor?", "İsterseniz kendi prodüksiyon ekibimizle hazırlıyoruz; elinizdeki görsellerle de çalışabiliyoruz.")]),
}
GM = dict(ad="Gayrimenkul çekimi", baslik=["Gayrimenkul", "çekimi"], foto="gayrimenkul", kart="Fotoğraf · drone", url="/gayrimenkul/")

STEPS = [("Tanışma", "Markanızı, hedefinizi ve ihtiyacınızı dinliyoruz."),
         ("Plan", "İçerik takvimini, çekim listesini ve bütçeyi birlikte netleştiriyoruz."),
         ("Çekim ve üretim", "Çekiyor, kurguluyor, tasarlıyor ve onayınıza sunuyoruz."),
         ("Yayın ve rapor", "Yayınlıyor, sonuçları ölçüyor ve bir sonraki adımı buna göre planlıyoruz.")]

def pic(foto, alt, eager=False):
    return (f'<picture><source type="image/webp" srcset="/assets/slider/{foto}.webp">'
            f'<img src="/assets/slider/{foto}.jpg" alt="{html.escape(alt)}" {"fetchpriority=\"high\"" if eager else "loading=\"lazy\""}></picture>')

def card(slug, d):
    url = d.get("url", f"/{slug}/")
    return (f'<a href="{url}"><img src="/assets/slider/{d["foto"]}-k.webp" alt="" loading="lazy">'
            f'<span><small>{d["kart"]}</small><b>{"<br>".join(d["baslik"])}</b></span></a>')

def hero(crumbs, etiket, baslik, lead, foto, alt, ctas, back="/#giris"):
    return f'''<section class="svh">
  {pic(foto, alt, True)}
  <div class="svh-in">
    <a class="backhome" href="{back}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>Ana sayfaya dön</a>
    {crumbs_html(crumbs)}
    <p class="svh-label">{etiket}</p>
    <h1>{"<br>".join(baslik)}</h1>
    <p class="lead">{lead}</p>
    <div class="ctas">{ctas}</div>
  </div>
</section>'''

def steps_html():
    return '<ol class="steps">' + "".join(f"<li><h3>{a}</h3><p>{b}</p></li>" for a, b in STEPS) + "</ol>"

for slug, d in SERVICES.items():
    crumbs = [HOME, ("Hizmetler", "/hizmetler/"), (d["ad"], f"/{slug}/")]
    others = "".join(card(k, v) for k, v in SERVICES.items() if k != slug) + card("gayrimenkul", GM)
    ctas = (f'<a class="btn go" href="{wa(d["wa"])}" target="_blank" rel="noopener">WhatsApp\'tan teklif al</a>'
            f'<a class="btn" href="tel:{TEL}">{TEL_TXT}</a>')
    body = hero(crumbs, d["etiket"], d["baslik"], d["lead"], d["foto"], d["alt"], ctas, back=f"/?hizmet={slug}#giris") + f'''
<section class="sec">
  <h2>Neler yapıyoruz</h2>
  <div class="items">{"".join(f"<article><h3>{a}</h3><p>{b}</p></article>" for a, b in d["items"])}</div>
</section>
<section class="sec">
  <h2>Nasıl çalışıyoruz</h2>
  {steps_html()}
</section>
<section class="sec">
  <h2>Sık sorulan sorular</h2>
  <div class="faq">{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in d["faq"])}</div>
</section>
<section class="sec">
  <h2>Diğer hizmetlerimiz</h2>
  <div class="others">{others}</div>
</section>
<div class="cta-band">
  <h2>{d["ad"]} için teklif alın</h2>
  <p class="lead">Ne yapmak istediğinizi kısaca yazın, size dönelim.</p>
  <div class="ctas"><a class="btn go" href="{wa(d["wa"])}" target="_blank" rel="noopener">WhatsApp'tan teklif al</a><a class="btn" href="/vaka-calismalari/">Vaka çalışmaları</a></div>
</div>'''
    service_ld = {"@context": "https://schema.org", "@type": "Service", "name": d["ad"], "serviceType": d["ad"],
                  "url": f"{SITE}/{slug}/", "description": d["lead"], "areaServed": {"@type": "City", "name": "İstanbul"},
                  "provider": {"@type": "ProfessionalService", "name": "Norr Medya", "url": SITE + "/", "telephone": "+90 538 313 26 51"}}
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in d["faq"]]}
    page(f"{slug}/index.html", d["title"], d["desc"], crumbs, body, extra_ld=[service_ld, faq_ld],
         extra_head=f'<link rel="preload" as="image" href="/assets/slider/{d["foto"]}.webp" type="image/webp">', show_crumbs=False)

# ---------------- Tüm hizmetler ----------------
crumbs = [HOME, ("Hizmetler", "/hizmetler/")]
allcards = "".join(card(k, v) for k, v in SERVICES.items()) + card("gayrimenkul", GM)
body = hero(crumbs, "Tek ekip, dört hizmet", ["Tüm", "hizmetlerimiz"],
            "Sosyal medya yönetimi, prodüksiyon, Meta reklam ve gayrimenkul çekimi. Markanızın ihtiyacına göre tek bir hizmet ya da hepsi birlikte.",
            "drone", "Tarlalar arasında bahçeli iki villanın havadan fotoğrafı, Norr Medya drone çekimi",
            f'<a class="btn go" href="{wa("Merhaba Norr Medya, teklif almak istiyorum.")}" target="_blank" rel="noopener">WhatsApp\'tan teklif al</a><a class="btn" href="tel:{TEL}">{TEL_TXT}</a>', back="/?hizmet=hizmetler#giris") + f'''
<section class="sec">
  <h2>Hizmetler</h2>
  <p class="lead">Detayları görmek için bir hizmete tıklayın.</p>
  <div class="others big">{allcards}</div>
</section>
<section class="sec">
  <h2>Nasıl çalışıyoruz</h2>
  {steps_html()}
</section>
<div class="cta-band">
  <h2>Hangisi size uygun, birlikte bakalım</h2>
  <p class="lead">Ne yapmak istediğinizi kısaca yazın, size en uygun hizmeti önerelim.</p>
  <div class="ctas"><a class="btn go" href="{wa("Merhaba Norr Medya, hangi hizmetin bana uygun olduğunu konuşmak istiyorum.")}" target="_blank" rel="noopener">WhatsApp'tan yazın</a><a class="btn" href="/vaka-calismalari/">Vaka çalışmaları</a></div>
</div>'''
list_ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Norr Medya hizmetleri",
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "url": SITE + u} for i, (n, u) in enumerate(
               [(v["ad"], f"/{k}/") for k, v in SERVICES.items()] + [(GM["ad"], GM["url"])])]}
page("hizmetler/index.html", "Hizmetlerimiz: Sosyal Medya, Prodüksiyon, Reklam, Gayrimenkul Çekimi | Norr Medya",
     "Norr Medya hizmetleri: sosyal medya yönetimi, video prodüksiyon, Meta reklam yönetimi ve gayrimenkul çekimi. İstanbul'da tek ekip.",
     crumbs, body, extra_ld=[list_ld],
     extra_head='<link rel="preload" as="image" href="/assets/slider/drone.webp" type="image/webp">', show_crumbs=False)
