"""Alt sayfaları ortak şablondan üretir: 404, teşekkürler, gizlilik politikası, vaka çalışmaları.
Çalıştırma: python3 _tools/build.py   (repo kökünden)
Ortak alt bilgi (FOOTER) ana sayfa ve gayrimenkul sayfasına da aynı metinle yerleştirilir."""
import json, os, html, re

SITE = "https://norrmedya.com"
TEL, TEL_TXT, WA = "+905383132651", "0538 313 26 51", "905383132651"        # prodüksiyon, gayrimenkul
TEL2, TEL2_TXT, WA2 = "+905059719603", "0505 971 96 03", "905059719603"   # sosyal medya, reklam
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,800&family=Big+Shoulders+Display:wght@800&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet">')

FOOTER = f'''<footer class="sitefoot">
  <div class="sf-in">
    <div class="sf-brand">
      <a href="/" aria-label="Norr Medya ana sayfa"><img src="/gayrimenkul/norr-logo.png" alt="Norr Medya logosu" width="41" height="56" loading="lazy"></a>
      <p>İstanbul'da sosyal medya yönetimi, içerik prodüksiyonu, Meta reklam yönetimi ve gayrimenkul çekimi yapan ekip.</p>
      <p>Sosyal medya ve reklam: <a href="https://wa.me/{WA2}" target="_blank" rel="noopener">{TEL2_TXT}</a><br>Prodüksiyon ve gayrimenkul: <a href="tel:{TEL}">{TEL_TXT}</a><br><a href="https://instagram.com/norrmedya" target="_blank" rel="noopener">@norrmedya</a></p>
    </div>
    <nav aria-label="Hizmetler">
      <h2>Hizmetler</h2>
      <ul>
        <li><a href="/sosyal-medya-yonetimi/">Sosyal medya yönetimi</a></li>
        <li><a href="/produksiyon/">Prodüksiyon hizmeti</a></li>
        <li><a href="/reklam-yonetimi/">Reklam yönetimi</a></li>
        <li><a href="/gayrimenkul/">Gayrimenkul çekimi</a></li>
        <li><a href="/gayrimenkul/#hesapla">Çekim fiyatı hesapla</a></li>
        <li><a href="/hizmetler/">Tüm hizmetlerimiz</a></li>
      </ul>
    </nav>
    <nav aria-label="Kurumsal">
      <h2>Norr Medya</h2>
      <ul>
        <li><a href="/vaka-calismalari/">Vaka çalışmaları</a></li>
        <li><a href="/#hakkimizda">Hakkımızda</a></li>
        <li><a href="/#sss">Sık sorulan sorular</a></li>
        <li><a href="/#iletisim">İletişim</a></li>
        <li><a href="/gizlilik-politikasi/">Gizlilik politikası</a></li>
      </ul>
    </nav>
  </div>
  <div class="sf-bottom"><span class="sf-right"><span>© <span data-year>2026</span> Norr Medya · İstanbul</span><a class="sf-admin" href="/panel/">Admin girişi</a></span><span>Kuruluş: 2024</span></div>
  <script>document.querySelectorAll("[data-year]").forEach(e=>e.textContent=new Date().getFullYear())</script>
</footer>'''


def crumbs_html(crumbs):
    items = []
    for i, (name, url) in enumerate(crumbs):
        last = i == len(crumbs) - 1
        items.append(f'<li><span aria-current="page">{html.escape(name)}</span></li>' if last
                     else f'<li><a href="{url}">{html.escape(name)}</a></li>')
    return '<nav class="crumbs" aria-label="Sayfa yolu"><ol>' + "".join(items) + "</ol></nav>"


def crumbs_ld(crumbs):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u}
                                for i, (n, u) in enumerate(crumbs)]}


def page(path, title, desc, crumbs, body, noindex=False, extra_ld=(), og="/og-norrmedya.jpg", extra_head="", show_crumbs=True):
    body_cls = "" if show_crumbs else " has-hero"
    url = SITE + ("/" if path == "404.html" else "/" + os.path.dirname(path) + "/")
    lds = ([crumbs_ld(crumbs)] if crumbs else []) + list(extra_ld)
    ld = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in lds)
    robots = '<meta name="robots" content="noindex, follow">' if noindex else f'<link rel="canonical" href="{url}">'
    doc = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
{robots}
<meta name="theme-color" content="#0D1B26">
<link rel="icon" href="/gayrimenkul/favicon.png">
<link rel="apple-touch-icon" href="/gayrimenkul/favicon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Norr Medya">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{og}">
<meta name="twitter:card" content="summary_large_image">
{ld}
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v=2612281430">
{extra_head}
</head>
<body class="sub{body_cls}">
<header class="bar">
  <a href="/" aria-label="Norr Medya ana sayfa"><img src="/gayrimenkul/norr-logo.png" alt="Norr Medya" width="38" height="52"></a>
  <nav aria-label="Ana menü">
    <a href="/hizmetler/">Hizmetler</a>
    <a href="/vaka-calismalari/">Vaka çalışmaları</a>
    <a href="/gayrimenkul/">Gayrimenkul</a>
    <a class="btn go" href="#wa-sec">Teklif al</a>
  </nav>
</header>
<main>
{crumbs_html(crumbs) if crumbs and show_crumbs else ""}
{body}
</main>
{FOOTER}
<script src="/assets/site.js?v=2612141934" defer></script>
</body>
</html>
'''
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    open(path, "w").write(doc)


HOME = ("Ana sayfa", "/")

# ---------------- 404 ----------------
page("404.html", "Sayfa bulunamadı | Norr Medya",
     "Aradığınız sayfa taşınmış ya da hiç olmamış olabilir. Norr Medya ana sayfasına veya hizmetlerimize buradan ulaşın.",
     None, f'''<style>
  .nf{{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(32px,6vw,80px);align-items:center;min-height:56vh}}
  .vf{{position:relative;aspect-ratio:16/10;border-radius:6px;background:linear-gradient(rgba(9,19,27,.55),rgba(9,19,27,.55)),url(/assets/img/sosyal/vizor-arka.webp) center/cover;overflow:hidden}}
  .vf i{{position:absolute;width:28px;height:28px;border:2px solid var(--pencere)}}
  .vf i:nth-child(1){{left:16px;top:16px;border-right:0;border-bottom:0}}.vf i:nth-child(2){{right:16px;top:16px;border-left:0;border-bottom:0}}
  .vf i:nth-child(3){{left:16px;bottom:16px;border-right:0;border-top:0}}.vf i:nth-child(4){{right:16px;bottom:16px;border-left:0;border-top:0}}
  .vf .rec{{position:absolute;left:56px;top:22px;font:600 13px/1 "JetBrains Mono",ui-monospace,monospace;color:var(--sis);display:flex;gap:8px;align-items:center}}
  .vf .rec::before{{content:"";width:9px;height:9px;border-radius:50%;background:#FF4D4D;animation:b 1s steps(2) infinite}}
  .vf b{{position:absolute;inset:0;display:grid;place-items:center;font:800 clamp(64px,12vw,150px)/1 "Archivo",sans-serif;font-stretch:125%;color:var(--kirec);filter:blur(1.5px);animation:f 4s ease-in-out infinite}}
  .vf small{{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:500 13px/1 "JetBrains Mono",ui-monospace,monospace;color:var(--sis)}}
  @keyframes b{{50%{{opacity:0}}}} @keyframes f{{50%{{filter:blur(0)}}}}
  .nf ul{{list-style:none;padding:0;margin-top:22px;display:grid;gap:8px}} .nf ul a{{color:var(--pencere)}}
  @media (max-width:800px){{.nf{{grid-template-columns:1fr}}}}
  @media (prefers-reduced-motion:reduce){{.vf *{{animation:none!important}}}}
</style>
<div class="nf">
  <div>
    <h1>Bu kare boş çıktı</h1>
    <p class="lead">Aradığınız sayfa taşınmış ya da adresi yanlış yazılmış olabilir. Şunlardan biri işinize yarayabilir:</p>
    <ul>
      <li><a href="/">Ana sayfa</a></li>
      <li><a href="/gayrimenkul/">Gayrimenkul çekimi fiyat hesaplama</a></li>
      <li><a href="/vaka-calismalari/">Vaka çalışmaları</a></li>
      <li><a href="/#iletisim">İletişim</a></li>
    </ul>
    <div class="ctas"><a class="btn go" href="/">Ana sayfaya dön</a></div>
  </div>
  <div class="vf" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="rec">REC</span><b>404</b><small>SİNYAL YOK</small></div>
</div>''', noindex=True)

# ---------------- Teşekkürler ----------------
page("tesekkurler/index.html", "Teşekkürler | Norr Medya",
     "Mesajınız için teşekkürler. Norr Medya ekibi en kısa sürede size dönüş yapacak.",
     [HOME, ("Teşekkürler", "/tesekkurler/")], f'''<div class="narrow">
  <h1>Teşekkürler</h1>
  <p class="lead">WhatsApp yeni sekmede açıldı. Mesajınızı gönderdiyseniz en kısa sürede size dönüş yapacağız.</p>
  <p class="prose" id="tyNot">WhatsApp açılmadıysa aşağıdaki düğmeyle tekrar deneyebilir ya da bizi doğrudan arayabilirsiniz.</p>
  <div class="ctas">
    <a class="btn go" href="#wa-sec">WhatsApp'ı tekrar aç</a>
    <a class="btn" href="tel:{TEL}">{TEL_TXT}</a>
  </div>
  <h2>Bu arada</h2>
  <ul class="prose">
    <li id="tyGm" hidden><a href="/gayrimenkul/#hesapla">Fiyat hesaplayıcıya geri dönün</a> ve başka bir mülk için de fiyat görün.</li>
    <li><a href="/vaka-calismalari/">Vaka çalışmalarımıza</a> göz atın.</li>
    <li>Son işlerimizi <a href="https://instagram.com/norrmedya" target="_blank" rel="noopener">Instagram'da @norrmedya</a> hesabında paylaşıyoruz.</li>
  </ul>
</div>
<script>if(new URLSearchParams(location.search).get("k")==="gayrimenkul")document.getElementById("tyGm").hidden=false</script>''',
     noindex=True)

# ---------------- Gizlilik politikası ----------------
page("gizlilik-politikasi/index.html", "Gizlilik Politikası ve KVKK Aydınlatma Metni | Norr Medya",
     "Norr Medya web sitesinde kişisel verilerin nasıl işlendiği, hangi hizmet sağlayıcıların kullanıldığı ve KVKK kapsamındaki haklarınız.",
     [HOME, ("Gizlilik politikası", "/gizlilik-politikasi/")], f'''<div class="narrow prose">
  <h1>Gizlilik politikası</h1>
  <p class="updated">Son güncelleme: 13 Aralık 2026</p>
  <p class="lead">Bu metin, norrmedya.com sitesini kullandığınızda ve bizimle iletişime geçtiğinizde kişisel verilerinizin nasıl işlendiğini, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında açıklar.</p>

  <h2>Veri sorumlusu</h2>
  <p>Norr Medya, İstanbul. İletişim: <a href="tel:{TEL}">{TEL_TXT}</a>, <a href="tel:{TEL2}">{TEL2_TXT}</a>, <a href="mailto:info@norrmedya.com">info@norrmedya.com</a>.</p>

  <h2>Sitede form ve hesap yok</h2>
  <p>Bu sitede üyelik, form ya da ödeme alanı bulunmuyor. Sitede gezinirken adınızı, telefonunuzu veya e-postanızı bizden habersiz toplayan bir sistem kullanmıyoruz.</p>

  <h2>Hangi verileri işliyoruz?</h2>
  <ul>
    <li><strong>WhatsApp, telefon ve e-posta ile ilettikleriniz:</strong> adınız, telefon numaranız, mesajınız ve teklif için paylaştığınız bilgiler (örneğin mülkün ilçesi, tipi, metrekaresi, çekim tarihi ve saati).</li>
    <li><strong>Teknik kayıtlar:</strong> siteyi barındıran hizmet sağlayıcının güvenlik ve işletim amacıyla tuttuğu IP adresi, tarayıcı bilgisi ve ziyaret zamanı gibi kayıtlar.</li>
  </ul>

  <h2>Hangi amaçla işliyoruz?</h2>
  <ul>
    <li>Talebinize yanıt vermek, fiyat teklifi hazırlamak ve çekim planlamak,</li>
    <li>Anlaştığımız hizmeti yerine getirmek ve faturalandırmak,</li>
    <li>Sitenin güvenli ve çalışır durumda kalmasını sağlamak,</li>
    <li>Yasal yükümlülüklerimizi yerine getirmek.</li>
  </ul>
  <p>Hukuki sebeplerimiz: bir sözleşmenin kurulması veya ifası için gerekli olması, hukuki yükümlülük ve meşru menfaatimiz (KVKK m. 5/2-c, ç, f).</p>

  <h2>Kullandığımız hizmet sağlayıcılar ve yurt dışına aktarım</h2>
  <p>Aşağıdaki hizmetleri kullandığımız için bazı veriler yurt dışındaki sunuculara aktarılabilir:</p>
  <ul>
    <li><strong>GitHub Pages</strong> (GitHub Inc., ABD): sitenin barındırılması. Ziyaretinize ait teknik kayıtları işler.</li>
    <li><strong>Google Fonts</strong> (Google, ABD): sitedeki yazı tiplerinin yüklenmesi. Tarayıcınız yazı tiplerini indirirken IP adresiniz Google'a iletilir.</li>
    <li><strong>WhatsApp</strong> (Meta, ABD/İrlanda): WhatsApp düğmesine bastığınızda yazışma WhatsApp üzerinden yürür ve WhatsApp'ın kendi gizlilik koşullarına tabidir.</li>
  </ul>

  <h2>Çerezler ve tarayıcı depolaması</h2>
  <p>Reklam veya ziyaretçi takibi amacıyla çerez kullanmıyoruz. Sayfanın üstündeki duyuru şeridini kapattığınızda, bu tercihi yalnızca o tarayıcı oturumu boyunca hatırlamak için tarayıcınızın oturum deposuna küçük bir kayıt yazılır; sekmeyi kapatınca silinir. İleride ölçüm veya reklam araçları eklersek bu metni güncelleyip sitede duyuracağız.</p>

  <h2>Verileri ne kadar saklıyoruz?</h2>
  <p>Teklif yazışmalarını, talebiniz sonuçlanana kadar ve sonrasında makul bir süre saklarız. Hizmet aldıysanız fatura ve sözleşme kayıtları, vergi mevzuatının öngördüğü süre boyunca saklanır.</p>

  <h2>Fotoğraf ve videolarda görünen kişiler ve mülkler</h2>
  <p>Çektiğimiz işleri örnek çalışma olarak sitede ve sosyal medyada yalnızca mülk sahibinin veya müşterimizin onayıyla paylaşırız. Görünmek istemediğiniz bir içerik varsa bize yazın; kaldıralım.</p>

  <h2>Haklarınız</h2>
  <p>KVKK'nın 11. maddesi uyarınca; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını öğrenme, aktarıldığı kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, şartları oluştuğunda silinmesini isteme, itiraz etme ve zarara uğradıysanız tazminat talep etme haklarına sahipsiniz. Başvurularınızı <a href="mailto:info@norrmedya.com">info@norrmedya.com</a> adresine iletebilirsiniz; en geç 30 gün içinde yanıtlarız.</p>
</div>''')

# ---------------- Vaka çalışmaları ----------------
CASES = [
  dict(id="bagdat-caddesi-reels", baslik="Bağdat Caddesi'nde satılık daire için drone'lu Reels",
       hizmetler=["Reels", "Drone çekimi", "Seslendirme"], yer="Kadıköy, İstanbul",
       video="/gayrimenkul/img/reels-bagdat.mp4", poster="/gayrimenkul/img/reels-bagdat.jpg",
       alt="Bağdat Caddesi'ndeki satılık daire için çekilen dikey Reels videosundan bir kare",
       is_="Satılık bir dairenin ilanlarda ve Instagram'da öne çıkması için kısa, dikey bir satış videosu.",
       yaptik=["Binanın çevresini ve konumunu drone ile havadan çektik.",
               "Daireyi içeriden dikey formatta, akıcı geçişlerle çektik.",
               "Profesyonel dış ses ile mülkün öne çıkan özelliklerini anlattık.",
               "Instagram ve TikTok'a uygun dikey Reels olarak kurgulayıp teslim ettik."]),
  dict(id="arnavutkoy-arsa", baslik="Arnavutköy'de 14.322 m² arsa için yapay zeka destekli tanıtım",
       hizmetler=["Reels", "Drone çekimi", "Yapay zeka destekli görselleştirme"], yer="Arnavutköy, İstanbul",
       video="/gayrimenkul/img/reels-arnavutkoy.mp4", poster="/gayrimenkul/img/reels-arnavutkoy.jpg",
       alt="Arnavutköy'deki 14.322 metrekare arsanın tanıtım videosundan, üç boyutlu bina modeli içeren bir kare",
       is_="Üzerinde henüz yapı olmayan büyük bir arsanın potansiyelini ve konumunu alıcıya anlaşılır biçimde göstermek.",
       yaptik=["Arsayı ve çevresini drone ile çektik.",
               "Arsanın üzerine yapay zeka destekli 3D bina modeli yerleştirerek olası yapılaşmayı görselleştirdik.",
               "Ulaşım ve konum avantajlarını video üzerinde anlattık.",
               "Dikey Reels formatında teslim ettik."]),
  dict(id="kadikoy-drone-fotograf", baslik="Kadıköy ve Moda'da drone fotoğraf serisi",
       hizmetler=["Drone çekimi", "Fotoğraf düzenleme"], yer="Kadıköy, İstanbul",
       fotolar=[("/gayrimenkul/img/g-moda-burun.jpg", "Moda burnunun ve Kadıköy sahilinin havadan fotoğrafı"),
                ("/gayrimenkul/img/g-kadikoy.jpg", "Kadıköy'den tarihi yarımadaya uzanan havadan şehir manzarası")],
       is_="Bölgedeki mülkler için konumu, denize yakınlığı ve çevreyi tek karede anlatan havadan fotoğraflar.",
       yaptik=["Moda burnu ve Kadıköy sahilini farklı yükseklik ve açılardan çektik.",
               "Renk ve ışık düzenlemesini yapıp ilan ve sosyal medya için ayrı boyutlarda teslim ettik."]),
]

def case_html(c):
    if c.get("video"):
        media = (f'<video controls preload="none" playsinline poster="{c["poster"]}" aria-label="{html.escape(c["alt"])}">'
                 f'<source src="{c["video"]}" type="video/mp4"></video>')
        cls = "vc-media tall"
    else:
        media = "".join(f'<img src="{s}" alt="{html.escape(a)}" loading="lazy" width="1400" height="1050">' for s, a in c["fotolar"])
        cls = "vc-media pics"
    tags = "".join(f"<li>{t}</li>" for t in c["hizmetler"])
    steps = "".join(f"<li>{s}</li>" for s in c["yaptik"])
    return f'''<article class="vc" id="{c["id"]}">
    <div class="{cls}">{media}</div>
    <div class="vc-text">
      <p class="vc-yer">{c["yer"]}</p>
      <h2>{c["baslik"]}</h2>
      <ul class="vc-tags" aria-label="Hizmetler">{tags}</ul>
      <h3>İhtiyaç</h3><p class="prose">{c["is_"]}</p>
      <h3>Ne yaptık</h3><ul class="prose">{steps}</ul>
    </div>
  </article>'''

case_ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Norr Medya vaka çalışmaları",
           "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": c["baslik"],
                                "url": f"{SITE}/vaka-calismalari/#{c['id']}"} for i, c in enumerate(CASES)]}

page("vaka-calismalari/index.html", "Vaka Çalışmaları: Gayrimenkul Reels, Drone ve Prodüksiyon | Norr Medya",
     "Norr Medya'nın İstanbul'da yaptığı gayrimenkul Reels, drone çekimi ve yapay zeka destekli tanıtım işleri: ihtiyaç ve neler yaptığımız.",
     [HOME, ("Vaka çalışmaları", "/vaka-calismalari/")], f'''<style>
  .vc{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(28px,5vw,64px);align-items:start;padding:56px 0;border-top:1px solid var(--ufuk);margin-top:56px}}
  .vc:nth-of-type(even){{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}}
  .vc:nth-of-type(even) .vc-media{{order:2}}
  .vc-media video{{display:block;width:100%;max-width:380px;aspect-ratio:9/16;object-fit:cover;border-radius:18px;background:#000;margin:0 auto}}
  .vc-media.pics{{display:grid;gap:12px}} .vc-media.pics img{{border-radius:12px;aspect-ratio:16/10;object-fit:cover;width:100%}}
  .vc-yer{{color:var(--pencere);font-weight:600;margin:0}}
  .vc h2{{margin-top:10px;text-transform:none}}
  .vc-tags{{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px}}
  .vc-tags li{{border:1px solid var(--ufuk);border-radius:999px;padding:5px 12px;font-size:14px;color:var(--sis)}}
  .vc-end{{border-top:1px solid var(--ufuk);margin-top:56px;padding-top:48px}}
  @media (max-width:820px){{.vc,.vc:nth-of-type(even){{grid-template-columns:1fr}}.vc:nth-of-type(even) .vc-media{{order:0}}}}
</style>
<h1>Vaka çalışmaları</h1>
<p class="lead">İstanbul'da yaptığımız işlerden seçtiklerimiz: ne gerekiyordu, biz ne yaptık. Fiyatını merak ettiğiniz bir gayrimenkul çekimi varsa <a href="/gayrimenkul/" style="color:var(--pencere)">fiyat hesaplayıcımızı</a> kullanabilirsiniz.</p>
{"".join(case_html(c) for c in CASES)}
<div class="vc-end">
  <h2 style="margin-top:0">Sıradaki iş sizinki olabilir</h2>
  <p class="lead">Sosyal medya, reklam ya da çekim; ne yapmak istediğinizi kısaca yazın, size dönelim.</p>
  <div class="ctas">
    <a class="btn go" href="#wa-sec">WhatsApp'tan teklif al</a>
    <a class="btn" href="/gayrimenkul/">Gayrimenkul fiyatı hesapla</a>
  </div>
</div>''', extra_ld=[case_ld], og="/gayrimenkul/og-gayrimenkul.jpg")

exec(open("_tools/services.py").read())
open("_tools/footer.html", "w").write(FOOTER)
print("ok")
