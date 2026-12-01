# Puantix 1.8.6 — Yıllık izin / çalışma süresi çakışmasının giderilmesi

- Günlük Kayıt ekranında 1 gün yıllık izin seçildiğinde normal ve resmî tatil çalışma süreleri otomatik 0 olur; saatten hesaplama modu net süre moduna geçer.
- Sonradan kullanıcı çarktan net çalışma süresi girerse veya yeniden saat hesaplama moduna geçerse yıllık izin seçimi kaldırılır.
- Haftalık toplu girişte yıllık izin seçilen günün çalışma süreleri sıfırlanır; çalışma girilirse yıllık izin kaldırılır.
- Kayıt katmanında yıllık izin ile çalışma süresinin birlikte saklanması engellenir. Önceden kaydedilmiş veriler topluca değiştirilmez; düzenlenen kayıtlar tutarlı hâle getirilir.
- Eski yerel veri anahtarı `mesaitakip-v2`, FM kuralları, bordro ve diğer kayıtlar korunur.

# Puantix 1.8.5 — Ay sonunda orantılı haftalık FM kapanışı

- Pazartesi–Pazar çalışma haftası takvim ayı sınırında ayrı hesap dönemlerine ayrılır.
- Her parçanın normal çalışma yükümlülüğü, o parçadaki normal Pazartesi–Cuma iş günleri × 8 saat olarak belirlenir. Resmî tatil oranları düşülür.
- 1,25 katsayılı FM hakkı, parçanın normal Pazartesi–Cuma günleri başına 1 saat; üzerindeki net çalışma 1,50 katsayısıyla hesaplanır.
- Örnek: 30 Kasım 2026 Pazartesi 10 saat = 1 saat × 1,25 ve 1 saat × 1,50. 1–4 Aralık için normal yükümlülük 32 saat ve 1,25 bandı 4 saattir.
- Cumartesi, Pazar ve resmî tatil kuralları ile saatlik izin engeli korunur.
- FM Ücret/İzin tercihleri, ay sonuna bölünmüş Pazartesi–Cumartesi hesap parçaları için ayrı onaylanabilir; eski kararlar korunur.
- FM izin hakkı her ilgili hesap parçasının tamamlanmasından sonraki gün başlar; altı ay dolunca ödeme kapanış kuralına göre bordroya dönüşür.
- Özet, takvim, rapor ve bordro aynı hesaplama motorunu kullanır.

# Puantix 1.8.4 — FM İzin Süresi ve Ücrete Dönüşüm Düzeltmesi

## Yenilikler
- **Son kullanım günü** ile **ücrete dönüşüm günü** birbirinden ayrıldı. Örn. son kullanım 21 Aralık, ücret dönüşümü 22 Aralık.
- Özet'te **Bu ay süresi dolacak FM izni** ve **Bu ay süresi dolup ücrete dönüşen FM izni** ayrı gösteriliyor.
- Süresi dolmamış FM izinleri kullanılabilir toplam bakiyede kalıyor. Güncel ve gelecek ayın Özet ekranındaki bakiye bugünkü kullanılabilir FM iznini; geçmiş ayda ise o ay sonundaki bakiyeyi ifade ediyor.
- Kullanılmayan hak, altı aylık bitiş tarihinde FM izin bakiyesinden çıkar ve kazanıldığı dönemin saatlik ücret esasıyla bordro kapanışına göre ödeme kalemine aktarılır.
- Takvim FM hakları, yaklaşan son tarihler ve Yardım/SSS metni buna göre güncellendi.
- Kullanıcı kayıtları, eski FM kararları ve tüm maaş/bordro ayarları korunur (`mesaitakip-v2`).

# Puantix 1.8.3 — Ödeme kapanışı FM özeti ve Kayıtta kalma

- Özet ekranında varsayılan ve henüz onaylanmamış FM seçimi **Otomatik Ücret** olarak gösterilir; "Tüm Kararları Onayla" hem seçili Ücret hem de seçilmiş İzin tercihlerini onaylar. Önceden onaylanmış olan kararlar değişmez. Toplu işlem başlamadan önce kaç Ücret/İzin kararı onaylanacağı gösterilerek kullanıcıdan onay alınır.
- Tamamlanmamış haftalar onaylanamaz. Takvimde tek bir FM kararını onaylamak için "Kararı onayla" kullanılabilir.
- Eski FM seçimleri saklanır. Eskiden onay bayrağı bulunmayan kararlar, kullanıcı topluca veya tek tek onay verene kadar bekleyen olarak görünür. Tercihler ve FM hesaplamaları değiştirilmez.
- Takvim → Günlük kayıtları aç/kapat bölümünün açık olması sekmeler arası geçiş ve karar kaydı sonrası korunur; kullanıcı başlığa basınca kapanır.
- `mesaitakip-v2` yerel veri anahtarı değişmedi, veriler silinmez. JSON yedeği alınması önerilir.
- `app.js`, `index.html`, `sw.js`, `version.json` sürümü 1.8.3 ile eşleşir.

# Puantix 1.8.1

Günlük Kayıt ekranına, takvimden tarih seçimini ve yatay kaydırmayı koruyan görünür önceki/sonraki gün okları eklendi. Kaydedilmemiş değişikliklerde onay istenir.

# Puantix 1.8 — Akıllı kayıt

Bu sürüm, 1.5.1 güncellemesinin üzerine eksik gün uyarısı, tatil koruması, kaydı çoğaltma ve geri alma ekler.

## Önceki sürüm: Takvimde ödeme kapanışı

- Takvim ekranındaki aylık takvimin hemen altında seçili ayın ödeme kapanış tarihi gösterilir.
- Kapanış günü takvim üzerinde çerçeve ile işaretlenmeye devam eder.
- Takvim alanı yalnızca bilgi verir; kapanış günü Ayarlar veya mevcut Özet ekranından yönetilir.
- Mevcut hesaplamalar, kayıtlar ve gizlilik seçenekleri korunur.
- Takvim kapanış özelliği 1.5.1 sürümünden korunur.

# Puantix 1.5 — Gizlilik ve güncelleme denetimi

- Her yeni açılışta para tutarları gizlidir. Üstteki göz düğmesiyle Özet, Bordro, Raporlar, Takvim ve Ayarlar ekranlarında ortak göster/gizle.
- Parasal giriş alanlarının değerleri de gizli görünümde maskelenir. Saat ve izin süreleri gizlenmez.
- Ayarlar içindeki “Güncellemeleri denetle” düğmesi ve yeni sürüm uyarısı `version.json` üzerinden çalışır.
- Service Worker ağ öncelikli çalışır; çevrimdışı durumda önbellek kullanır.
- Yerel veri anahtarı değiştirilmedi: `mesaitakip-v2`. Verileri güncelleme işlemi silmez.

# Puantix 1.5 — Haftalık toplu giriş kolaylıkları

Bu paket GitHub Pages üzerinde `https://po7uk.github.io/puantix/` adresine yayınlamak içindir.

## Bordro — doğrudan FM ödeme ayrıntısı

- **Doğrudan ödenen FM (toplam):** O bordro döneminde ücrete çevrilen, doğrudan ödenen FM toplamı.
- **Önceki dönemden devreden FM:** Önceki aylarda çalışılmış, kapanış tarihi nedeniyle bu aya ödeme olarak aktarılmış FM süresi ve tutarı.
- **Bu ayın doğrudan ödenen FM’si:** İçinde bulunulan ayda çalışılmış ve o ay bordrosuna dahil edilmiş FM süresi ve tutarı.
- İki alt satır toplamın **dökümüdür**, bordro toplamına ikinci kez eklenmez.
- **Süresi dolan FM izni ödemeleri** ayrı bir kalemdir.
- FM saatleri ham çalışma süresidir; ödenen TL tutarları ilgili günün 1,25/1,50/2,00 katsayısı ve o günün saatlik ücreti ile hesaplanır.

## Sürüm ve veri uyumluluğu

- Kullanıcıya gösterilen ürün sürümü **Puantix 1.5** olarak güncellendi.
- Yerel veri saklama anahtarı aynıdır: `mesaitakip-v2`. Uygulama sürümü 1.0, veri şeması sürümü 2 ile karıştırılmamalıdır.
- Saatlik izin hakkı Ayarlar altında her yıl için değiştirilebilir; Yardım / SSS ekranı vardır.
- iOS önbellek kontrolü için servis çalışanının önbellek adı ve `app.js` kaynak bağlantısı yenilendi.

## GitHub Pages yükleme

ZIP içindeki **10 dosyanın tamamını** `po7uk/puantix` deposunda `main` branch kök dizinine yükleyin. Alt klasör oluşturmayın. GitHub Pages ayarı `main / (root)` olmalıdır.

**Veri güvenliği:** Güncellemeden önce uygulamadan JSON yedeği alın. Safari site verilerini ya da eski ana ekran uygulamasını doğrulamadan silmeyin.

## Sürüm 1.1 — Veri sıfırlama ve yardım güncellemeleri

- Ayarlar → Veri ve yedekleme altına **Tüm verileri sil ve sıfırla** eklendi.
- Silmeden önce kullanıcıdan **SIFIRLA** kelimesi ve ardından ikinci onay istenir. Herhangi bir onay iptal edilirse veriler korunur.
- Yalnızca Puantix'in `mesaitakip-v2` ve eski göç kaynağı `mesaitakip-v1` depolama anahtarları temizlenir. Böylece eski verilerin tekrar göç etmesi önlenir.
- Sıfırlanan veriler geri alınamaz; önceden dışa aktarılmış JSON yedeğiyle geri yüklenebilir.
- Yardım/SSS: reset ve yedek, iOS güncelleme davranışı, Özet izin durumu, doğrudan FM'nin bu ay/devreden ayrımı ve süresi dolan FM izni bordrosu.
- Çalışma ve ödeme hesaplama kuralları değiştirilmemiştir.

## Sürüm 1.2 — Günlük net süre

- Günlük Kayıt ekranında yeni bir gün için net normal çalışma varsayılanı **8 saat 00 dakika** oldu.
- Kullanıcı saat ve dakika seçicisiyle varsayılanı değiştirebilir.
- Daha önce kayıt yapılmış günler açıldığında kaydedilmiş çalışma süresi korunur; 8 saate sıfırlanmaz.
- Giriş/çıkış saatlerinden hesaplama ve haftalık toplu giriş varsayılanları değiştirilmedi.
- Kullanıcı verileri ve yerel saklama anahtarı değiştirilmedi.

## Sürüm 1.3 — Süre seçimleri

- Saat ve dakika alanına dokunulduğunda açılan iki sütunlu dokunmatik çark, kaydırarak seçim yapmaya devam eder.
- Dakika çarkında **00’ın hemen önünde 59**, **59’un hemen sonrasında 00** bulunur. Saat çarkı 00–24 aralığında benzer döngü uygular.
- Saat ve dakika birbirinden bağımsızdır; **24 saat 00 dakika** üst sınırına uyulur.
- Başlangıç ve bitiş için tarayıcının yerel `time` kontrolü değiştirilmedi.
- Mevcut kayıtlar ve `mesaitakip-v2` yerel depolama anahtarı aynen korundu.

## Sürüm 1.4 — Haftalık toplu giriş
- Haftalık toplu giriş açılırken güncel haftanın pazartesi günü varsayılan seçilir. Önceki hafta seçimi otomatik taşınmaz.
- “Pzt–Cum boş günleri 8 saat doldur” ile kayıt olmayan beş iş günü için net çalışma süresi 08:00 yazılır. Önceden kayıtlı günler korunur. Bu işlem sadece formu doldurur; değişiklikler “Haftayı kaydet” ile kaydedilir.
- Yardım/SSS güncellendi.


## 1.5 — Açılış ve önbellek düzeltmesi

- HTML içindeki JS sürüm numarası 1.4.1 olarak güncellendi (1.4 paketinde yanlışlıkla 1.3 kalmıştı).
- Service Worker sürümü ve önbellek anahtarı yenilendi.
- Başlangıç hatalarında boş ekran yerine verileri korumayı hatırlatan uyarı gösterilir.
- Haftalık giriş, Pzt–Cum 8 saat doldurma ve diğer kayıtlar korunur.


## Puantix 1.8 — Akıllı kayıt
- Yeni Günlük Kayıt için normal hafta içi günlerinde 8 sa, Cumartesi/Pazar ve tam gün resmî tatilde 0 sa; yarım gün resmî tatilde 4 sa önerilir. Kullanıcı istediği gibi değiştirebilir. Mevcut kayıtları etkilemez.
- Özet'te son 28 gündeki kaydı olmayan normal iş günleri uyarısı vardır (izinli/çalışılmayan günler için kayıt zorunlu değildir).
- Haftalık toplu 8 saat doldurma kayıtlı günlere, elle doldurulmuş süreye ve tanınan resmî tatillere dokunmaz. Kaydetmeden önce doldurmayı geri almak mümkündür.
- Günlük veya haftalık kayıttan sonra son kayıt işlemi tek adımla geri alınabilir; kayıtlar ve FM izni kullanımları birlikte eski hale döner.
- Türkiye'nin sabit resmî tatilleri bütün yıllarda, dinî bayramlar 2026–2027 için tanımlanmıştır. Diğer yılların hareketli tatilleri ve idari izinler otomatik algılanmaz; kullanıcı kontrol etmelidir.
- Yerel veri anahtarı `mesaitakip-v2` korunur.


## Puantix 1.8
- Günlük Kayıt: Tarih alanındaki yerel takvim korunur, kartta yatay kaydırma ile önceki/sonraki güne geçilir. Kaydedilmemiş değişiklikte onay alınır.
- Özet: Tamamlanmış haftalardaki seçimi bekleyen FM hakları ve önümüzdeki 30 günde sona erecek FM izinleri gösterilir.
- Bordro: Tahmini / gerçekleşen ödeme ve aradaki fark.
- Raporlar / Bordro: Aylık CSV dışa aktarma ve tarayıcı yazdırma/PDF kaydetme seçeneği.
- Tutar gizliliği, yedekleme ve FM/izin hesaplama altyapısı korunur.

## Puantix 1.8.3 değişiklikleri

- Özet ekranında **Kapanışa kadar yapılan FM**, seçili ayın 1. gününden o aya ait ödeme kapanış gününe kadar hesaplanır. Hem koyu özet kartı hem ayrıntılı FM kartı aynı kesim tarihini kullanır. Kapanış sonrasındaki FM ayrı **Sonraki aya devreden FM** kartında kalır.
- Günlük Kayıt > Kaydet, otomatik olarak Takvim sekmesine geçmez; kaydedilen günün düzenlenebilir formunu açık bırakır. Oklar, tarih seçici ve yatay kaydırmayla sonraki güne geçilebilir. Kaydedilen kayıt üzerine gidildiğinde asıl süre korunur.
- İşlem sonrası geri al düğmesi, veri depolama anahtarı ve önceki ayarlar korunur.
