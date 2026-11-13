# SIS-274 — 14 Kasım içerik ve SLAB devamı

Güncel ana kaynaktan production/standalone önizleme: **http://localhost:3102**.
3101 önceki önizlemeye aittir; kapatılmadı. Yeni sunucunun HTML çıktısının
`.next/BUILD_ID` ile eşleştiği doğrulandı. Push, main merge veya yayın yok.
Vercel ve gerçek Resend/e-posta/abonelik denetimleri ertelenmiş kalır.

## Tamamlanan değişiklik ve sahiplik

- `review/2026-11-13/slab-update.patch`, mevcut kullanıcı taslağıyla karşılaştırıldı;
  fark tam olarak patch'in iki hunk'ından ibaretti. `git apply --check` geçti.
- Yalnız bu patch, `content/projects/slab-100.md` üzerine uygulandı: K-032'ye göre
  BEYİN dört katman, diğer kartlar iki katman; K-033'e göre I²S portu ve korumalı
  eklenti rayı. 24 Eylül notu silinmedi, tarihsel karar olduğu açıklığa kavuşturuldu.
- Patch sonrası ters yöndeki `git apply --reverse --check` de geçti. SLAB ana
  kaynak ve önceki önizleme içeriği artık birebir eşleşiyor (satır sonları hariç).
- About/milestones/CHARM/denim kullanıcı taslakları değiştirilmedi; uygulama
  öncesi/sonrası hash'leri aynı. Başlangıçtaki değişiklikler özel, git-ignored
  `review-shots/continuation-2026-11-14/user-before.patch` içinde korunur.
- SLAB dosyası kullanıcı taslağını da içerdiği için **topluca commit edilmedi**;
  onaylı küçük düzeltme çalışma alanında uygulanmış durumdadır. Bu teslimin
  commiti yalnız bu raporu ve kişisel içerik taşımayan iki sonuç JSON'unu kapsar.

## Gerçek içerik eşlemesi

Envanter `lib/content/files` adaptörü üzerinden okundu. Dosya adı, oluşturulma
tarihi veya tasarım şablonundaki metinlerden kişisel bilgi türetilmedi.

| Kayıt | Gerçekte mevcut | Eksik / karar bekleyen |
| --- | --- | --- |
| Galeri `p01` | `/content/photos/p01/IMG_3849.webp`, 960×640, 3:2 | Başlık, yer, tarih, kamera |
| Galeri `p02` | `/content/photos/p02/harbor.jpg`, 1440×960, 3:2 | Başlık, yer, tarih, kamera |
| Galeri `p03`–`p09` | Yalnız YAML ve oran şablonları | Görsel dosyası ve açıklayıcı alanlar |
| About | `content/about.yaml`, gerçek portre, özet ve iki gövde bloğu; `milestones.yaml` içinde 5 kayıt | Emir'in taslak onayı |
| SLAB | Kullanıcı gövdesi/durum/aşamalar, PCB görseli ve SVG çizim; karar düzeltmesiyle 5 günlük kaydı | İçerik onayı; yeni fotoğraf uydurulmadı |
| CHARM | Kullanıcı gövdesi/durum/aşamalar ve 2 günlük kaydı | Gerçek görsel veya görselsiz yayın tercihi |
| Denim | Kullanıcı gövdesi/durum/aşamalar | Gerçek görsel veya görselsiz yayın tercihi; günlük boş |
| Journal | 8 dosya: `video-essay-1`, `video-2`, `long-title`, `entry-2`–`entry-6` | Tamamı şablon başlık/özet; tarih yok; iki video kaydında gerçek URL yok |
| Moodboard | `m01`–`m12`, yalnız oran/başlık/kaynak şablonları | 12 görsel ve gerçek kaynaklar veya yayında gösterilmeme tercihi |

İki gerçek galeri dosyasında da EXIF yok: tarih/kamera dosyadan kurtarılamıyor.
`public/emir-profile.jpg`, `public/lab/` ve ikonlar ek galeri seçkisi sayılmadı;
mevcut portre/teknik görsel varlıklarını temsil ediyorlar. `public/lab/` dosyaları,
yayında kullanılan `public/content/projects/` dosyalarının yerine geçirilmedi.

`npm run placeholders -- --count`: 31 içerik dosyasında 244 alan/varlık bulgusu.
Bu, 244 ayrı iş değildir. Soft Club About'taki Latest satırı da journal şablonunu
gösteriyor. Original About'taki sabit 500+/15 şehir gibi eski referans sayıları
ayrıca onaylanmalı; yeni kişisel sayı veya metin uydurulmadı.

## Bu turdaki doğrulama

- `npm test`: **28/28** başarılı.
- `npm run check:content`: **başarılı** — 9 foto (2 görselli), 12 moodboard,
  8 post, 3 proje, 5 milestone. Yapısal doğrulama içerik/yayın onayı değildir.
- `npm run build`: **başarılı**, 112 sayfa; mevcut metadataBase uyarıları sürüyor.
  Uygulama kodunda veya bağımlılıklarda değişiklik yapılmadı.
- Yalnız etkilenen Lab ve SLAB sayfası: 4 mevcut stil × 390/1440 ×
  taze/önbellekli = **32 yükleme, 0 görünüm sorunu** (`layout-audit.json`).
- **8/8 Lab → SLAB → Lab akışı** başarılı (`slab-flow.json`). Doğru stil,
  onaylı güncel karar, tarihsel açıklama, görsel yüklenmesi ve doğal oran kontrol edildi.
- Önceki 192 görünüm/performans sonuçları bu turda tekrar üretilmedi veya yeni
  kanıt diye sunulmadı. Eski 3101 sunucusuna giden ilk kontrol sonuçları kullanılmadı;
  teslimdeki JSON'lar yeni 3102 sunucusundan yeniden alındı.
- Kanıtlarda sayfa gövdesi, kişisel metin, portre/fotoğraf veya gizli anahtar yok;
  yalnız koşul sonuçları kaydedildi. Gerçek form gönderimi yapılmadı.

## Kalan en kısa yayın listesi

1. Emir'in 12–15 foto seçimi; bildiği başlık/yer/tarih/kamera bilgileri.
2. İki journal yazısının konusu ve ilk paragrafı.
3. About/Lab taslak onayı; CHARM/denim, boş moodboard/journal kayıtları ve
   doğrulanmamış referans sayıları için içerik veya yayında görünürlük kararı.

Mevcut gerçek içerikle tamamlanabilen bu kapsamdaki teknik iş bitti; kırık medya
veya boş Lab/SLAB gezinmesi bulunmadı. Yeni içerik/tercih gelmeden başka uygulama
kodu değişikliği gerekmiyor. Daha sonraki Vercel/Resend teyidi ayrı ve ertelenmiştir.

Yeniden başlatma: kök build sonrası Dockerfile'daki gibi `public/` ve
`.next/static/` standalone dizinine kopyalanır; `PORT=3102`, `HOSTNAME=0.0.0.0`
ile `node .next/standalone/server.js` çalıştırılır. Sunucu inceleme için açık bırakıldı.
