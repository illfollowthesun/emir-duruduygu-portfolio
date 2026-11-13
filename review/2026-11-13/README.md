# SIS-269 — Yayın hazırlığı / 13 Kasım 2026

Yerel önizleme: http://localhost:3101 (izole kopyanın standalone sunucusu).
Canlı yayın veya main birleştirmesi yapılmadı. Vercel kontrolü Emir'in isteğiyle ertelendi.

## Somut değişiklikler

- `add-photos`: dry-run eksik klasörü oluşturmuyor; eksik `--inbox` argümanı anlaşılır hatayla reddediliyor; ilk koleksiyon klasörleri gerektiğinde oluşturuluyor. Gerçek PNG ile CLI entegrasyon testleri eklendi.
- Formlar: Resend bağlantı/DNS/zaman aşımı hatası 10 saniyede kontrollü 502 durumuna dönüyor. Düz metin, reply-to ve tekrar gönderim anahtarı test edildi. Gerçek e-posta gönderilmedi ve abonelik oluşturulmadı.
- Quiet Lab: kod içindeki giriş yer tutucusu mevcut Lab açıklamasıyla değiştirildi; uzun durum etiketi yıl sütununa taşmıyor.
- Görseller: 390 px cihaz seçeneği eklendi; fotoğraf oranı ve sıkıştırma kalitesi değişmedi.
- ESLint proje kökü açıkça tanımlandı. TypeScript, git-ignored `_to_delete` ve `review-shots` çalışma çıktılarını taramıyor.

## Kontroller

- İzole kopyada `npm run build`: başarılı; lint ve tip kontrolü başarılı; standalone çıktı üretildi ve çalıştırıldı.
- Ana depoda da son `npm run build` başarılı (112 sayfa). Eski webpack önbelleğindeki font URL hatası, yalnız üretilmiş önbellek silinmeden kenara alınarak giderildi. Build sırasında mevcut `metadataBase` uyarıları sürüyor; hata/engelleyici lint veya tip sorunu yok.
- `npm test`: 28/28; `npm run check:content`: başarılı (repo kökünde de doğrulandı).
- 12 sayfa/durum × 4 mevcut stil × 2 genişlik × taze/önbellekli yükleme: 192 gezinme, **0 görünüm hatası**. `layout-audit.json` boş hata listesi içerir.
- Ana sayfa, galeri, About, Lab ve SLAB için 40 ekran görüntüsü: `../../review-shots/release-2026-11-13/`.
- Stil seçimi/kalıcılığı, vurgu, geçiş perdesi, saat, Soft Club seçicisi, iletişim başarı/hata durumları ve lazy olmayan LCP: başarılı; hydration/konsol hatası yok.
- Galeri sekmesi, sonraki fotoğraf ve Escape: 4 stil × 390/1440 başarılı. Newsletter başarı durumu tarayıcıda intercept edilerek doğrulandı. API geçersiz girdi/honeypot, feed/sitemap/robots ve portfolio yönlendirmesi başarılı.

## Performans

Yerel Chrome, DPR 1, soğuk tarayıcı önbelleği; saha verisi veya mobil ağ simülasyonu değildir. Sunucu/ilk derleme farklarından dolayı LCP sürelerinden hız artışı sonucu çıkarılmadı.

| Ana sayfa / 390 px | Görsel aktarımı önce | Sonra | Azalma |
|---|---:|---:|---:|
| Modernist | 42.974 B | 30.220 B | %29,7 |
| Original | 61.196 B | 48.442 B | %20,8 |

Quiet ve Soft Club görsel aktarımı değişmedi. Font aktarımı da aynı kaldı: Quiet 134.212 B / 7 istek, Soft Club 132.196 B / 6, Modernist 67.612 B / 2, Original 123.604 B / 4. Var olan font altkümeleme ve tembel yükleme iyileştirmeleri tekrar yapılmadı. Son yerel LCP 148–1208 ms; CLS en fazla 0,0451. Ham ölçümler bu klasördedir.

## İçerik ve yayın engelleri

- Notion'daki dört görev okundu: hepsi Not started ve açıklama gövdeleri boş. Emir görevlerinin durumuna dokunulmadı.
- Mevcut commit edilmemiş About, milestones ve üç Lab taslağı korundu; yeniden yazılmadı, commitlere alınmadı. Başlangıçtaki 5 dosya / 91 ekleme / 77 silme aynı kaldı.
- SLAB kaydındaki iki katman kararı, ortak beyin K-032/K-033'e göre 10 Kasım notuyla önizleme kopyasında güncellendi. Ana çalışma alanındaki kullanıcı dosyasına dokunmamak için **yalnız bu düzeltmeyi** içeren `slab-update.patch` hazırlandı (`git apply --check` başarılı). Önizleme ile ana içerik arasındaki tek ek fark budur.
- İçerik dosyalarında hâlâ 31 dosyada 244 yer tutucu/eksik alan var: 9 fotoğrafın yalnız 2'sinde görsel; 12 moodboard kaydı ve 8 journal taslağı var. `check:content` yapısal kontrol yapar, yayın onayı değildir. Bileşen içindeki seri/journal/fotoğraf açıklaması yer tutucuları da içerik gerektiriyor.
- Emir'den: 12–15 fotoğraf seçimi, doğru başlık/yer/tarih/kamera; iki journal yazısının konusu ve ilk paragrafı; mevcut About/Lab taslaklarına son içerik onayı; CHARM/denim için kullanılacak gerçek görsel veya görselsiz yayın kararı.
- Vercel ortam değişkenleri/DNS/Resend teslimi doğrulanmadı: takım erişimi 403 verdi, Emir kontrolü sonraya bıraktı. Yerel anahtarların yalnız varlığı kontrol edildi, değerleri raporlanmadı. Canlı mail/abonelik testi henüz yapılmadı.
- DJ mixes ve kapsamlı blog üretimi bilerek yapılmadı. İçerik uydurulmadı; eski Metal prototipine dönülmedi.

## Güvenli devam

Teknik commitler: `1b0a341` (foto akışı), `8246bf0` (formlar), `17d67e7` (Lab/görsel/inceleme araçları). Üçü de yalnız açık dosya yollarıyla oluşturuldu ve `git log --stat -1` ile kontrol edildi.

Önce temiz `redesign-2026` kopyası `_to_delete/release-2026-11-13` altında kuruldu; kullanıcı taslakları önizleme için kopyalandı. Test edilen teknik dosyalar, ana çalışma alanında o yollarda mevcut değişiklik olmadığı doğrulandıktan sonra aktarıldı. Commitler yalnız açık dosya yollarıyla yapılır. Kullanıcı taslakları ve başlangıçtaki origin'den ileride 3 commit korundu; reset/stash/push yapılmadı.

Önizlemeyi tekrar açmak için izole kopyada `PORT=3101`, `HOSTNAME=0.0.0.0` ile `node .next/standalone/server.js` çalıştırılır; adres **http://localhost:3101** olmalıdır. Bu yerel Next sürümünde `HOSTNAME=127.0.0.1` kullanımı rewrite/redirect döngüsü oluşturdu; o turun sonuçları kullanılmadı. Dockerfile zaten `0.0.0.0` kullanıyor. Docker imajı bu oturumda çalıştırılmadı.
