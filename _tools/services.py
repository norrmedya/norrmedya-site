# Hizmet sayfaları — build.py içinden çalışır (page, HOME, WA, SITE, html, json burada tanımlı).
# Yazılar yalnızca sitede zaten yer alan bilgilere dayanır; fiyat, rakam ya da sonuç iddiası yok.

SOSYAL = {"sosyal-medya-yonetimi", "reklam-yonetimi"}   # bu sayfalar sosyal medya hattına (WA2) gider

def wa(text, no=None):
    from urllib.parse import quote
    return f"https://wa.me/{no or WA}?text=" + quote(text)

SERVICES = {
  "sosyal-medya-yonetimi": dict(
    ad="Sosyal medya yönetimi", baslik=["Sosyal medya", "yönetimi"], foto="sosyal", kart="İçerik · paylaşım",
    alt="Tarihi bir sokakta telefonuna gelen müşteri mesajlarına bakan bir kadın",
    etiket="Hizmet · Norr Medya",
    title="Sosyal Medya Yönetimi İstanbul | Norr Medya",
    desc="İstanbul'da sosyal medya yönetimi: içerik planı, çekim, Reels, paylaşım, hikayeler ve aylık rapor. Norr Medya'dan teklif alın.",
    lead="Hesaplarınızı planlı ve düzenli yönetiyoruz: içerik takvimi, çekim, paylaşımlar, hikayeler ve aylık rapor.",
    wa="Merhaba Norr Medya, sosyal medya yönetimi için teklif almak istiyorum.",
    items=[("İçerik planı", "Her ayın başında markanıza ve hedefinize göre içerik takvimini birlikte hazırlıyoruz.", "sosyal-plan"),
           ("Çekim ve Reels", "Gönderi, Reels ve hikaye içeriklerini kendi prodüksiyon ekibimizle çekip kurguluyoruz.", "produksiyon-reels"),
           ("Paylaşım ve hikayeler", "İçerikleri planlanan gün ve saatte paylaşıyor, hikayelerle hesabı canlı tutuyoruz.", "sosyal-hikaye"),
           ("Topluluk", "Yorum ve mesajları takip ediyor, takipçilerinizle iletişimi canlı tutuyoruz.", "sosyal-topluluk"),
           ("Aylık rapor", "Ay sonunda neyin işe yaradığını gösteren sade bir rapor ve bir sonraki ayın planı.", "sosyal-rapor"),
           ("Reklamla birlikte", 'İsterseniz <a href="/reklam-yonetimi/">Meta reklam yönetimini</a> de aynı ekipten alabilirsiniz.')],
    faq=[("Sosyal medya yönetimi ne kadar?", "Fiyat; hesap sayısına, aylık içerik adedine ve çekim ihtiyacına göre değişiyor. Kısa bir görüşmeden sonra size özel teklif hazırlıyoruz."),
         ("İçerikler yayınlanmadan önce onayıma gelir mi?", "Evet. Her içeriği yayından önce onayınıza sunuyoruz."),
         ("Çekimleri nerede yapıyorsunuz?", "İstanbul'un iki yakasında da çekim yapıyoruz. Ekibimiz Anadolu yakasında.")]),
  "produksiyon": dict(
    ad="Prodüksiyon hizmeti", baslik=["Prodüksiyon", "hizmeti"], foto="produksiyon", kart="Video · fotoğraf",
    alt="Işık ve kamerayla kurulmuş bir röportaj çekimi seti",
    etiket="Hizmet · Norr Medya",
    title="Video Prodüksiyon ve Tanıtım Filmi İstanbul | Norr Medya",
    desc="İstanbul'da video prodüksiyon: Reels, tanıtım filmi, ürün ve mekan çekimi, drone, kurgu, renk ve seslendirme. Norr Medya'dan teklif alın.",
    lead="Reels, tanıtım filmi, ürün ve mekan çekimleri. Çekimden kurguya, renk ve seslendirmeye kadar tek ekip.",
    wa="Merhaba Norr Medya, prodüksiyon hizmeti için teklif almak istiyorum.",
    items=[("Reels ve dikey video", "Instagram ve TikTok için kısa, dikkat çeken dikey videolar.", "produksiyon-reels"),
           ("Tanıtım filmi", "Markanızı, projenizi ya da mekanınızı anlatan yatay, sinematik tanıtım filmi.", "produksiyon-tanitim"),
           ("Ürün çekimi", "Ürünlerinizi sosyal medya, web sitesi ve reklam için fotoğraf ve videoyla çekiyoruz.", "produksiyon-urun"),
           ("Mekan ve gayrimenkul", 'Restoran, kafe, otel, daire ve villa için iç ve dış çekim. <a href="/gayrimenkul/">Gayrimenkul fiyatını hesaplayın</a>.', "produksiyon-mekan"),
           ("Drone çekimi", "Mekanı ve çevresini havadan anlatan fotoğraf ve videolar.", "produksiyon-drone"),
           ("Kurgu, renk ve seslendirme", "Çektiğimiz görüntüleri kurguluyor, renk düzenlemesini yapıyor ve gerekirse profesyonel dış ses ekliyoruz.", "produksiyon-kurgu")],
    faq=[("Fiyat nasıl belirleniyor?", "İşin kapsamına, çekim süresine ve teslim edilecek içerik sayısına göre. Kısa bir görüşmeden sonra size özel teklif hazırlıyoruz."),
         ("İçerikler ne kadar sürede teslim edilir?", "Gayrimenkul çekimlerinde standart teslim 3–5 iş günü. Diğer prodüksiyonlarda süre işin kapsamına göre planlama aşamasında belirlenir."),
         ("Drone çekimi her yerde yapılabiliyor mu?", "Hayır. Havalimanı çevresi, askeri alanlar gibi bölgelerde uçuş yasak ya da izne bağlıdır. Çekimden önce adresi kontrol ediyor, uçuş mümkün değilse önceden haber veriyoruz.")]),
  "reklam-yonetimi": dict(
    ad="Reklam yönetimi", baslik=["Reklam", "yönetimi"], foto="reklam", kart="Meta reklam",
    alt="Ekranında reklam sonuçları açık bir tablet",
    etiket="Instagram · Facebook",
    title="Meta Reklam Yönetimi İstanbul | Instagram ve Facebook Reklam | Norr Medya",
    desc="Instagram ve Facebook reklamlarınızı kuruyor, hedefliyor ve sonuçlarına göre iyileştiriyoruz. İstanbul'da Meta reklam yönetimi için Norr Medya.",
    lead="Instagram ve Facebook reklamlarınızı kuruyor, hedefliyor ve sonuçlarına göre sürekli iyileştiriyoruz.",
    wa="Merhaba Norr Medya, reklam yönetimi için teklif almak istiyorum.",
    items=[("Kampanya kurulumu", "Hedefinize göre doğru kampanya türünü seçip Instagram ve Facebook reklamlarınızı kuruyoruz.", "reklam-meta"),
           ("Hedefleme", "Reklamın, ürününüzle ya da hizmetinizle gerçekten ilgilenecek kişilere gösterilmesini sağlıyoruz.", "reklam-hedefleme"),
           ("Reklam içeriği", 'Reklam görsellerini ve videolarını kendi <a href="/produksiyon/">prodüksiyon ekibimizle</a> hazırlayabiliyoruz.', "reklam-kreatif"),
           ("Takip ve raporlama", "Sonuçları düzenli izliyor, işe yarayanı büyütüyor; bütçenin ne getirdiğini sade bir raporla gösteriyoruz.", "reklam-rapor")],
    faq=[("Reklam bütçesi ücrete dahil mi?", "Hayır. Reklam bütçesi doğrudan Meta'ya ödenir. Bizim ücretimiz reklamların kurulumu, yönetimi ve raporlanması içindir."),
         ("Reklamlar hangi platformlarda yayınlanıyor?", "Meta'nın reklam sistemiyle Instagram ve Facebook'ta."),
         ("Reklam görsellerini kim hazırlıyor?", "İsterseniz kendi prodüksiyon ekibimizle hazırlıyoruz; elinizdeki görsellerle de çalışabiliyoruz.")]),
}
GRID = [("g1-site", "Konut sitesi"), ("g2-kahvalti", "Kahvaltı"), ("g3-mutfak", "Mutfak"), ("g4-bogaz", "Boğaz"), ("g5-kozmetik", "Kozmetik"),
        ("g6-kahve", "Kahve"), ("g7-set", "Set arkası"), ("g8-yatak", "Otel odası"), ("g9-butik", "Butik")]
SERVICES["sosyal-medya-yonetimi"]["extra"] = """
<section class="sec" id="kreatif-testi">
  <h2>İhtiyacınız olan reklam kreatifini belirleyelim</h2>
  <p class="lead">30 kısa soruyu cevaplayın; markanız için en uygun reklam formatını ve onu destekleyecek ikinci formatı önerelim.</p>
  <div class="kt" id="kreatifTest"><noscript><p>Testi çözmek için tarayıcınızda JavaScript açık olmalı.</p></noscript></div>
  <script src="/assets/kreatif-test.js?v=2612141913" defer></script>
</section>
<section class="sec">
  <h2>Her sektörden markaya</h2>
  <p class="lead">Kurstan kliniğe, spor salonundan inşaat firmasına: doğru içerik, müşterinin size Instagram'dan, WhatsApp'tan ya da formdan ulaşmasını sağlar.</p>
  <figure class="wide"><img src="/assets/img/sosyal/sektorler.webp" alt="Sanat akademisi, diş kliniği, spor salonu ve inşaat firmasına sosyal medyadan gelen müşteri mesajları" loading="lazy" width="1920" height="1080"></figure>
</section>
<section class="sec">
  <h2>Hangi içerikleri üretiyoruz</h2>
  <p class="lead">Mekan, yemek, ürün, gayrimenkul ve set arkası: markanızın akışına uygun içerik türleri.</p>
  <div class="feed">""" + "".join(f'<figure><img src="/assets/img/sosyal/k/{f}.webp" alt="{t} içeriği örneği" loading="lazy" width="480" height="480"><figcaption>{t}</figcaption></figure>' for f, t in GRID) + """</div>
  <p class="note">Görseller içerik türlerini anlatmak için kullanılan örneklerdir.</p>
</section>"""

SERVICES["reklam-yonetimi"]["extra"] = SERVICES["reklam-yonetimi"].get("extra", "") + """
<section class="sec" id="reklam-testi">
  <h2>İşletmenize hangi reklam türü uygun?</h2>
  <p class="lead">10 soruyu cevaplayın, Meta (Instagram &amp; Facebook) reklamlarında hangi kampanya türüyle ilerlemeniz gerektiğini öğrenin.</p>
  <div class="kt" id="reklamTest"><noscript><p>Testi çözmek için tarayıcınızda JavaScript açık olmalı.</p></noscript></div>
  <script src="/assets/reklam-test.js?v=2612141918" defer></script>
</section>"""
GM = dict(ad="Gayrimenkul çekimi", baslik=["Gayrimenkul", "çekimi"], foto="gayrimenkul", kart="Fotoğraf · drone", url="/gayrimenkul/")

STEPS = [("Tanışma", "Markanızı, hedefinizi ve ihtiyacınızı dinliyoruz."),
         ("Plan", "İçerik takvimini, çekim listesini ve bütçeyi birlikte netleştiriyoruz."),
         ("Çekim ve üretim", "Çekiyor, kurguluyor, tasarlıyor ve onayınıza sunuyoruz."),
         ("Yayın ve rapor", "Yayınlıyor, sonuçları ölçüyor ve bir sonraki adımı buna göre planlıyoruz.")]

G = "/assets/img/giris/"
def pic(foto, alt, eager=False):
    return (f'<picture><source media="(max-width: 760px)" srcset="{G}{foto}-arka-mobil.webp">'
            f'<img src="{G}{foto}-arka.webp" srcset="{G}{foto}-arka-1280.webp 1280w, {G}{foto}-arka.webp 2560w" sizes="100vw" '
            f'alt="{html.escape(alt)}" {"fetchpriority=\"high\"" if eager else "loading=\"lazy\""}></picture>')

def card(slug, d):
    url = d.get("url", f"/{slug}/")
    return (f'<a href="{url}"><img src="{G}{d["foto"]}-kart-k.webp" alt="" loading="lazy">'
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

def item(a, b, img=None):
    im = f'<img src="/assets/img/hizmet/{img}.webp" alt="" loading="lazy" width="960" height="720">' if img else ""
    return f"<article>{im}<h3>{a}</h3><p>{b}</p></article>"

def steps_html():
    return '<ol class="steps">' + "".join(f"<li><h3>{a}</h3><p>{b}</p></li>" for a, b in STEPS) + "</ol>"

for slug, d in SERVICES.items():
    crumbs = [HOME, ("Hizmetler", "/hizmetler/"), (d["ad"], f"/{slug}/")]
    others = "".join(card(k, v) for k, v in SERVICES.items() if k != slug) + card("gayrimenkul", GM)
    no, tel, tel_txt = (WA2, TEL2, TEL2_TXT) if slug in SOSYAL else (WA, TEL, TEL_TXT)
    ctas = (f'<a class="btn go" href="{wa(d["wa"], no)}" target="_blank" rel="noopener">WhatsApp\'tan teklif al</a>'
            f'<a class="btn" href="tel:{tel}">{tel_txt}</a>')
    body = hero(crumbs, d["etiket"], d["baslik"], d["lead"], d["foto"], d["alt"], ctas, back=f"/?hizmet={slug}#giris") + f'''
<section class="sec">
  <h2>Neler yapıyoruz</h2>
  <div class="items">{"".join(item(*it) for it in d["items"])}</div>
</section>{d.get("extra", "")}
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
  <div class="ctas"><a class="btn go" href="{wa(d["wa"], no)}" target="_blank" rel="noopener">WhatsApp'tan teklif al</a><a class="btn" href="/vaka-calismalari/">Vaka çalışmaları</a></div>
</div>'''
    service_ld = {"@context": "https://schema.org", "@type": "Service", "name": d["ad"], "serviceType": d["ad"],
                  "url": f"{SITE}/{slug}/", "description": d["lead"], "areaServed": {"@type": "City", "name": "İstanbul"},
                  "provider": {"@type": "ProfessionalService", "name": "Norr Medya", "url": SITE + "/", "telephone": "+90 538 313 26 51"}}
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in d["faq"]]}
    page(f"{slug}/index.html", d["title"], d["desc"], crumbs, body, extra_ld=[service_ld, faq_ld],
         extra_head=f'<link rel="preload" as="image" href="{G}{d["foto"]}-arka-1280.webp" imagesrcset="{G}{d["foto"]}-arka-1280.webp 1280w, {G}{d["foto"]}-arka.webp 2560w" imagesizes="100vw" media="(min-width: 761px)">', show_crumbs=False)

# ---------------- Tüm hizmetler ----------------
crumbs = [HOME, ("Hizmetler", "/hizmetler/")]
allcards = "".join(card(k, v) for k, v in SERVICES.items()) + card("gayrimenkul", GM)
body = hero(crumbs, "Tek ekip, dört hizmet", ["Tüm", "hizmetlerimiz"],
            "Sosyal medya yönetimi, prodüksiyon, Meta reklam ve gayrimenkul çekimi. Markanızın ihtiyacına göre tek bir hizmet ya da hepsi birlikte.",
            "islerimiz", "Drone, kamera ve dizüstü bilgisayarın durduğu bir stüdyo masası",
            f'<a class="btn go" href="#wa-sec">WhatsApp\'tan teklif al</a><a class="btn" href="tel:{TEL}">{TEL_TXT}</a>', back="/?hizmet=hizmetler#giris") + f'''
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
  <div class="ctas"><a class="btn go" href="#wa-sec">WhatsApp'tan yazın</a><a class="btn" href="/vaka-calismalari/">Vaka çalışmaları</a></div>
</div>'''
list_ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Norr Medya hizmetleri",
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "url": SITE + u} for i, (n, u) in enumerate(
               [(v["ad"], f"/{k}/") for k, v in SERVICES.items()] + [(GM["ad"], GM["url"])])]}
page("hizmetler/index.html", "Hizmetlerimiz: Sosyal Medya, Prodüksiyon, Reklam, Gayrimenkul Çekimi | Norr Medya",
     "Norr Medya hizmetleri: sosyal medya yönetimi, video prodüksiyon, Meta reklam yönetimi ve gayrimenkul çekimi. İstanbul'da tek ekip.",
     crumbs, body, extra_ld=[list_ld],
     show_crumbs=False)
